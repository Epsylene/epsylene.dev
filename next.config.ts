import createMDX from "@next/mdx"

const nextConfig = {
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // Addresses from before the 2026 redesign
  async redirects() {
    return [
      { source: '/resume', destination: '/about', permanent: false },
      { source: '/notes', destination: '/writing', permanent: false },
      { source: '/etc', destination: '/reading', permanent: false },
      { source: '/etc/:page', destination: '/reading/:page', permanent: false },
    ]
  },
}

const withMDX = createMDX({
  // Specify the file extensions to be treated as MDX
});

export default withMDX(nextConfig);