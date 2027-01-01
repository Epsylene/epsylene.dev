import createMDX from "@next/mdx"

const nextConfig = {
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // Old addresses
  async redirects() {
    return [
      { source: '/resume', destination: '/about', permanent: false },
      { source: '/notes', destination: '/writing', permanent: false },
      { source: '/etc', destination: '/projects', permanent: false },
      { source: '/etc/:page', destination: '/projects/:page', permanent: false },
      { source: '/reading', destination: '/projects', permanent: false },
      { source: '/reading/:page', destination: '/projects/:page', permanent: false },
    ]
  },
}

const withMDX = createMDX({
  // Specify the file extensions to be treated as MDX
});

export default withMDX(nextConfig);