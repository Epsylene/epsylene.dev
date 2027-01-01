// Draw a flow past a cylinder at Re = 140, shown by streaklines (ink released
// continuously from fixed points upstream).
//
// The flow is solved with a D2Q9 lattice Boltzmann method (BGK collision,
// halfway bounce-back on the cylinder). Units are lattice cells and time steps.
//
//   g++ -O3 -march=native -ffast-math -fopenmp scripts/vortex-street.cpp -o
//   /tmp/vortex-street /tmp/vortex-street >
//   public/assets/home/vortex-street.svg

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>

struct Point { double x, y; };
using Line = std::vector<Point>;

// Flow
constexpr int D = 26;                          // cylinder diameter
constexpr int NX = 34 * D, NY = 14 * D + 1;
constexpr double U = 0.1, RE = 140;
constexpr double OMEGA = 1 / (3 * U * D / RE + 0.5);
constexpr double CX = 6 * D, CY = (NY - 1) / 2;
constexpr int STEPS = 36000;

// Ink
constexpr int INK_STEPS = 9500;                // released during the last steps
constexpr int INK_DT = 5;
constexpr int LINES = 30;
constexpr double SPACING = 0.27 * D;
constexpr double MAX_GAP = 1.0, MIN_GAP = 0.2; // between two points of a line

// Frame, centered on the axis of the cylinder
constexpr double LEFT = CX - 3.2 * D, WIDTH = 27 * D, HEIGHT = 8.5 * D;
constexpr double TOLERANCE = 0.2;              // of the simplified paths
constexpr int SCALE = 10;                      // SVG units per cell, for integer coordinates

constexpr int EX[9] = {0, 1, 0, -1, 0, 1, -1, -1, 1};
constexpr int EY[9] = {0, 0, 1, 0, -1, 1, 1, -1, -1};
constexpr int OPPOSITE[9] = {0, 3, 4, 1, 2, 7, 8, 5, 6};
constexpr double W[9] = {4/9., 1/9., 1/9., 1/9., 1/9., 1/36., 1/36., 1/36., 1/36.};

std::vector<double> f(9 * NX * NY), fNext(9 * NX * NY), ux(NX * NY), uy(NX * NY);
std::vector<char> solid(NX * NY);

double equilibrium(int q, double rho, double u, double v) {
  double e = EX[q] * u + EY[q] * v;
  return W[q] * rho * (1 + 3 * e + 4.5 * e * e - 1.5 * (u * u + v * v));
}

void initialize() {
  for (int j = 0; j < NY; j++) for (int i = 0; i < NX; i++) {
    int k = j * NX + i;
    solid[k] = std::hypot(i - CX, j - CY) < D / 2.;
    // Push so the flow is non-symmetric
    double dx = i - CX - 2 * D, dy = j - CY;
    ux[k] = solid[k] ? 0 : U;
    uy[k] = solid[k] ? 0 : 0.03 * std::exp(-(dx * dx + dy * dy) / (D * D));
    for (int q = 0; q < 9; q++) f[9 * k + q] = equilibrium(q, 1, ux[k], uy[k]);
  }
}

void step() {
  #pragma omp parallel for schedule(static)
  for (int j = 0; j < NY; j++) for (int i = 0; i < NX; i++) {
    int k = j * NX + i;
    double* out = &fNext[9 * k];
    if (solid[k]) continue;
    if (i == 0 || j == 0 || j == NY - 1) { // undisturbed flow
      for (int q = 0; q < 9; q++) out[q] = equilibrium(q, 1, U, 0);
      continue;
    }
    if (i == NX - 1) { // outlet
      for (int q = 0; q < 9; q++) out[q] = f[9 * (k - 1) + q];
      continue;
    }
    double in[9], rho = 0, u = 0, v = 0;
    for (int q = 0; q < 9; q++) {
      int from = (j - EY[q]) * NX + i - EX[q];
      in[q] = solid[from] ? f[9 * k + OPPOSITE[q]] : f[9 * from + q];
      rho += in[q]; u += EX[q] * in[q]; v += EY[q] * in[q];
    }
    ux[k] = u /= rho;
    uy[k] = v /= rho;
    for (int q = 0; q < 9; q++) out[q] = in[q] - OMEGA * (in[q] - equilibrium(q, rho, u, v));
  }
  std::swap(f, fNext);
}

Point velocity(Point p) {
  double x = std::clamp(p.x, 0., NX - 1.001), y = std::clamp(p.y, 0., NY - 1.001);
  int i = x, j = y, k = j * NX + i;
  double a = x - i, b = y - j;
  auto at = [&](const std::vector<double>& s) {
    return (1 - b) * ((1 - a) * s[k] + a * s[k + 1]) + b * ((1 - a) * s[k + NX] + a * s[k + NX + 1]);
  };
  return {at(ux), at(uy)};
}

void advect(Point& p) {
  Point a = velocity(p), b = velocity({p.x + a.x * INK_DT / 2, p.y + a.y * INK_DT / 2});
  p.x += b.x * INK_DT;
  p.y += b.y * INK_DT;
  // Avoid trapped fluid at cylinder boundary
  double dx = p.x - CX, dy = p.y - CY, r = std::hypot(dx, dy), rMin = D / 2. + 0.5;
  if (r < rMin) { p.x = CX + dx * rMin / r; p.y = CY + dy * rMin / r; }
}

// Keep points of a flow line evenly spaced and drop those out of frame
void resample(Line& line) {
  const double right = LEFT + WIDTH + D;
  Line out;
  for (size_t i = 0; i < line.size(); i++) {
    bool last = i + 1 == line.size();
    if (!last && line[i].x > right && line[i + 1].x > right) continue;
    if (!out.empty()) {
      Point a = out.back(), b = line[i];
      double gap = std::hypot(b.x - a.x, b.y - a.y);
      if (gap < MIN_GAP && !last) continue;
      int parts = std::ceil(gap / MAX_GAP);
      for (int s = 1; s < parts; s++)
        out.push_back({a.x + (b.x - a.x) * s / parts, a.y + (b.y - a.y) * s / parts});
    }
    out.push_back(line[i]);
  }
  line = std::move(out);
}

// Ramer-Douglas-Peucker
void simplify(const Line& line, size_t a, size_t b, std::vector<char>& keep) {
  double dx = line[b].x - line[a].x, dy = line[b].y - line[a].y, l2 = dx * dx + dy * dy, max = 0;
  size_t far = a;
  for (size_t i = a + 1; i < b; i++) {
    double px = line[i].x - line[a].x, py = line[i].y - line[a].y;
    double t = l2 > 0 ? std::clamp((px * dx + py * dy) / l2, 0., 1.) : 0;
    double d = std::hypot(px - t * dx, py - t * dy);
    if (d > max) { max = d; far = i; }
  }
  if (max <= TOLERANCE) return;
  keep[far] = 1;
  simplify(line, a, far, keep);
  simplify(line, far, b, keep);
}

void print(const Line& line, bool accent) {
  std::vector<char> keep(line.size());
  keep.front() = keep.back() = 1;
  simplify(line, 0, line.size() - 1, keep);

  std::printf(accent ? "<path class=\"a\" d=\"" : "<path d=\"");
  int px = 0, py = 0;
  bool first = true;
  for (size_t i = 0; i < line.size(); i++) {
    if (!keep[i]) continue;
    int x = std::lround((line[i].x - LEFT) * SCALE);
    int y = std::lround((line[i].y - CY + HEIGHT / 2) * SCALE);
    if (first) std::printf("M%d %dl", x, y);
    else if (x != px || y != py) std::printf(y < py ? "%d%d " : "%d %d ", x - px, y - py);
    px = x; py = y; first = false;
  }
  std::printf("\"/>\n");
}

int main() {
  initialize();
  std::vector<Line> lines(LINES);
  for (int t = 0; t < STEPS; t++) {
    step();
    if (t < STEPS - INK_STEPS || t % INK_DT) continue;
    #pragma omp parallel for schedule(dynamic)
    for (int s = 0; s < LINES; s++) {
      for (Point& p : lines[s]) advect(p);
      lines[s].push_back({LEFT, CY + (s - (LINES - 1) / 2.) * SPACING});
      resample(lines[s]);
    }
  }

  // Colors from app/globals.css
  std::printf("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 %g %g\">\n", WIDTH * SCALE, HEIGHT * SCALE);
  std::printf("<style>path{fill:none;stroke:#28231d;stroke-width:8;stroke-linejoin:round}circle{fill:#28231d}.a{stroke:#b8173f}"
              "@media(prefers-color-scheme:dark){path{stroke:#e3ddd2}circle{fill:#e3ddd2}.a{stroke:#ff6b88}}</style>\n");
  for (int s = 0; s < LINES; s++) print(lines[s], s == LINES / 2 - 1 || s == LINES / 2);
  std::printf("<circle cx=\"%g\" cy=\"%g\" r=\"%g\"/>\n</svg>\n", (CX - LEFT) * SCALE, HEIGHT / 2 * SCALE, D / 2. * SCALE);
}
