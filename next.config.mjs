/** @type {import('next').NextConfig} */
const nextConfig = {
	// Security: Enable ESLint and TypeScript checks
	eslint: {
		ignoreDuringBuilds: false, // Enable ESLint checks
	},
	typescript: {
		ignoreBuildErrors: false, // Enable TypeScript checks
	},

	// Security: Enable image optimization
	images: {
		unoptimized: false, // Enable image optimization
		domains: [
			"nominatim.openstreetmap.org",
			"supabase.co",
			"vercel.live",
			"tile.openstreetmap.org",
			"a.tile.openstreetmap.org",
			"b.tile.openstreetmap.org",
			"c.tile.openstreetmap.org",
		],
		remotePatterns: [
			{
				protocol: "https",
				hostname: "*.supabase.co",
				port: "",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "*.tile.openstreetmap.org",
				port: "",
				pathname: "/**",
			},
		],
	},

	// Security: Add security headers
	async headers() {
		return [
			{
				source: "/(.*)",
				headers: [
					{
						key: "X-DNS-Prefetch-Control",
						value: "on",
					},
					{
						key: "X-Download-Options",
						value: "noopen",
					},
					{
						key: "X-Permitted-Cross-Domain-Policies",
						value: "none",
					},
				],
			},
		];
	},

	// Performance: Enable experimental features
	experimental: {
		optimizePackageImports: ["@radix-ui/react-icons", "lucide-react"],
	},

	// Security: Disable source maps in production
	productionBrowserSourceMaps: false,

	// Security: Enable compression
	compress: true,

	// Security: Disable powered by header
	poweredByHeader: false,
};

export default nextConfig;
