import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import Header from "@/components/header";
import { AuthProvider } from "@/lib/auth";
import { JourneyProvider } from "@/lib/journey";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Norge til Marokko (og tilbake) - Familiens Reisesporing",
	description:
		"Følg vår families episke biltur fra Norge til Marokko med sanntids posisjonssporing, reisekostnader og familie-avatarer.",
	keywords: [
		"reise",
		"familie",
		"Oslo",
		"Marokko",
		"biltur",
		"sporing",
		"kart",
	],
	authors: [{ name: "Familie Reise" }],
	openGraph: {
		title: "Norge til Marokko Eventyr",
		description: "Følg vår families episke biltur gjennom Europa og Afrika",
		type: "website",
	},
	generator: "v0.dev",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="no" suppressHydrationWarning>
			<body className={inter.className}>
				<Analytics />
				<ThemeProvider
					attribute="class"
					defaultTheme="light"
					enableSystem={false}
					disableTransitionOnChange
				>
					<AuthProvider>
						<JourneyProvider>
							<div className="min-h-screen bg-background">
								<Header />
								<main>{children}</main>
							</div>
							<Toaster />
						</JourneyProvider>
					</AuthProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
