"use client";

import { useEffect, useState, useRef } from "react";
import { supabase, type Location } from "@/lib/supabase";
import dynamic from "next/dynamic";
import AvatarPreview from "@/components/avatar-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useId } from "react";
import { reverseGeocode } from "@/lib/geocode";

// Dynamically import the map component (if needed later)
// const TravelMap = dynamic(() => import("@/components/travel-map"), { ssr: false });

function getCountryFlag(country: string | undefined) {
	if (!country) return null;
	// Simple mapping for Norway and Morocco, fallback to globe
	const flags: Record<string, string> = {
		Norge: "🇳🇴",
		Norway: "🇳🇴",
		Marokko: "🇲🇦",
		Morocco: "🇲🇦",
		France: "🇫🇷",
		Frankrike: "🇫🇷",
		Spain: "🇪🇸",
		Spania: "🇪🇸",
		Germany: "🇩🇪",
		Tyskland: "🇩🇪",
		Deutschland: "🇩🇪",
		Italy: "🇮🇹",
		Italia: "🇮🇹",
		Portugal: "🇵🇹",
		Belgium: "🇧🇪",
		Belgia: "🇧🇪",
		Netherlands: "🇳🇱",
		Nederland: "🇳🇱",
		Denmark: "🇩🇰",
		Danmark: "🇩🇰",
		Sweden: "🇸🇪",
		Sverige: "🇸🇪",
		"United Kingdom": "🇬🇧",
		Storbritannia: "🇬🇧",
		// Add more as needed
	};
	return (
		<span className="mr-1" title={country}>
			{flags[country] || "🌍"}
		</span>
	);
}

export default function TimelinePage() {
	const [locations, setLocations] = useState<Location[]>([]);
	const [avatars, setAvatars] = useState<any[]>([]);
	const [resolvedLocations, setResolvedLocations] = useState<
		(Location & {
			avatar?: any;
			resolvedCity?: string;
			resolvedCountry?: string;
		})[]
	>([]);
	const [loading, setLoading] = useState(true);

	const fetchAvatars = async () => {
		try {
			const { data } = await supabase
				.from("avatars")
				.select("*")
				.order("created_at", { ascending: false });
			setAvatars(data || []);
		} catch (error) {
			console.error("Error fetching avatars:", error);
		}
	};

	const fetchLocations = async () => {
		try {
			const { data, error } = await supabase
				.from("locations")
				.select(`*, avatar:avatars(*)`)
				.order("timestamp", { ascending: false });
			if (error) throw error;
			setLocations(data || []);
		} catch (error) {
			console.error("Error fetching locations:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchLocations();
		fetchAvatars();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		let cancelled = false;
		async function resolveAllLocations() {
			const resolved = await Promise.all(
				locations.map(async (loc) => {
					if (loc.city && loc.country)
						return {
							...loc,
							resolvedCity: loc.city,
							resolvedCountry: loc.country,
						};
					const geo = await reverseGeocode(loc.latitude, loc.longitude);
					return {
						...loc,
						resolvedCity:
							loc.city ||
							geo.city ||
							`(${loc.latitude.toFixed(2)}, ${loc.longitude.toFixed(2)})`,
						resolvedCountry: loc.country || geo.country || "",
					};
				}),
			);
			if (!cancelled) setResolvedLocations(resolved);
		}
		resolveAllLocations();
		return () => {
			cancelled = true;
		};
	}, [locations]);

	// Only use real data
	const sortedLocations = [...resolvedLocations].sort(
		(a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
	);
	const latestEntryId = sortedLocations[0]?.id;

	// Calculate journey progress for car position
	const allCountries = Array.from(
		new Set(sortedLocations.map((loc) => loc.resolvedCountry)),
	);
	const totalCountries = allCountries.length;
	const totalLocations = sortedLocations.length;
	let progress = 0;
	if (totalCountries > 1 && totalLocations > 0) {
		const currentCountry = sortedLocations[0]?.resolvedCountry;
		const currentCountryIndex = allCountries.findIndex(
			(c) => c === currentCountry,
		);
		progress =
			totalCountries > 1
				? (totalCountries - 1 - currentCountryIndex) / (totalCountries - 1)
				: 0;
		if (progress < 0) progress = 0;
		if (progress > 1) progress = 1;
	}

	let lastCountry: string | null = null;
	const timelineEntries = sortedLocations.map((location, index) => {
		const showCountryHeader = location.resolvedCountry !== lastCountry;
		lastCountry = location.resolvedCountry;
		return (
			<div key={location.id}>
				{showCountryHeader && (
					<h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
						{getCountryFlag(location.resolvedCountry)}{" "}
						{location.resolvedCountry}
					</h2>
				)}
				<div
					className={`flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-gray-50 ${location.id === latestEntryId ? "border-2 border-blue-500 bg-blue-50 shadow" : ""}`}
				>
					<div className="flex-shrink-0 mt-1">
						<div
							className={`w-3 h-3 rounded-full ${index === 0 ? "bg-red-500" : "bg-blue-500"}`}
						/>
					</div>
					<div className="flex-grow min-w-0">
						<div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
							<div className="min-w-0 flex-1">
								<h3 className="font-semibold text-xs sm:text-base break-words flex items-center gap-2">
									{getCountryFlag(location.resolvedCountry)}
									{location.resolvedCity}, {location.resolvedCountry}
									{location.id === latestEntryId && (
										<span className="ml-2 px-2 py-0.5 rounded-full bg-blue-500 text-white text-xs font-semibold align-middle">
											NY
										</span>
									)}
								</h3>
								<p className="text-xs sm:text-sm text-gray-600 break-all">
									{new Date(location.timestamp).toLocaleString("no-NO")}
								</p>
								{location.notes && (
									<p className="text-xs sm:text-sm text-gray-700 mt-1 italic break-words">
										"{location.notes}"
									</p>
								)}
								{location.image_url && (
									<div className="mt-2">
										<img
											src={location.image_url}
											alt={
												location.image_name
													? location.image_name
													: location.resolvedCity
														? `Bilde fra ${location.resolvedCity}`
														: ""
											}
											className="w-full max-w-xs rounded-lg shadow border object-cover mx-auto"
											style={{ maxHeight: 180 }}
										/>
										{location.image_name && (
											<p className="text-xs text-gray-500 text-center mt-1">
												{location.image_name}
											</p>
										)}
									</div>
								)}
								{location.avatar && (
									<p className="text-xs text-blue-600 mt-1 font-medium">
										📍 Rapportert av {location.avatar.name}
									</p>
								)}
							</div>
							<span className="text-xs text-gray-400 font-mono break-all sm:text-right mt-2 sm:mt-0">
								{location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	});

	return (
		<div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-yellow-50 flex flex-col items-center justify-start">
			<div className="w-full max-w-4xl px-2 sm:px-6 py-8">
				<div className="text-center mb-8">
					<h1 className="text-4xl font-bold text-gray-900 mb-2">
						🚗 Oslo til Marokko: Tidslinje
					</h1>
					<p className="text-lg text-gray-600 mb-4">
						Hele reisen, land for land, fra start til mål
					</p>
					<div className="flex justify-center gap-4 mb-4">
						<Link href="/">
							<Button variant="outline">Tilbake til hovedside</Button>
						</Link>
					</div>
				</div>

				{/* Journey visualization */}
				<div className="mb-10">
					<div className="w-full flex flex-col items-center">
						<div className="w-full max-w-2xl relative">
							<div className="h-6 bg-gradient-to-r from-blue-500 via-green-400 to-yellow-500 rounded-full relative">
								<span className="absolute left-0 -top-8 text-blue-700 font-bold text-base sm:text-lg">
									🇳🇴 Norge
								</span>
								<span className="absolute right-0 -top-8 text-yellow-700 font-bold text-base sm:text-lg">
									🇲🇦 Marokko
								</span>
								{/* Car emoji visualizer */}
								<span
									className="absolute -top-8 text-xl sm:text-2xl transition-all duration-500"
									style={{
										left: `calc(${(progress * 100).toFixed(2)}% - 1.25rem)`,
										display: "inline-block",
										transform: "scaleX(-1)",
									}}
									title="Reisens fremdrift"
								>
									🚗
								</span>
							</div>
						</div>
						<p className="mt-2 text-xs sm:text-sm text-gray-500 text-center">
							Start: Norge &rarr; Mål: Marokko
						</p>
					</div>
				</div>

				{/* Timeline: globally sorted, with country heading only when country changes */}
				<div className="space-y-10">
					{loading ? (
						<div className="text-center py-8 text-gray-500">
							<p>Laster tidslinje…</p>
						</div>
					) : sortedLocations.length === 0 ? (
						<div className="text-center py-8 text-gray-500">
							<p>Ingen posisjoner ennå. Start reisen din!</p>
						</div>
					) : (
						timelineEntries
					)}
				</div>
			</div>
		</div>
	);
}
