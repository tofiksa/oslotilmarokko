"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase, type Location } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { reverseGeocode } from "@/lib/geocode";
import { useJourney } from "@/lib/journey";

function getCountryFlag(country: string | undefined) {
	if (!country) return null;
	const flags: Record<string, string> = {
		Norge: "🇳🇴",
		Norway: "🇳🇴",
		Marokko: "🇲🇦",
		Morocco: "🇲🇦",
		France: "🇫🇷",
		Frankrike: "🇫🇷",
		Spain: "🇪🇸",
		Spania: "🇪🇸",
		España: "🇪🇸",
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
	};
	return (
		<span className="mr-1" title={country}>
			{flags[country] || "🌍"}
		</span>
	);
}

const countryNameMap: Record<string, string> = {
	norge: "Norge",
	norway: "Norge",
	sverige: "Sverige",
	sweden: "Sverige",
	danmark: "Danmark",
	denmark: "Danmark",
	tyskland: "Tyskland",
	germany: "Tyskland",
	deutschland: "Tyskland",
	frankrike: "Frankrike",
	france: "Frankrike",
	spania: "Spania",
	spain: "Spania",
	españa: "Spania",
	marokko: "Marokko",
	morocco: "Marokko",
};
function normalizeCountryName(name?: string) {
	if (!name) return "";
	const key = name.trim().toLowerCase();
	return countryNameMap[key] || name;
}

// Move this outside the component
const inferDirectionFromSlug = (
	slug: string | undefined,
): "forward" | "reverse" => {
	if (!slug) return "forward";
	const s = slug.toLowerCase();
	if (s.includes("oslo-marokko")) return "forward";
	if (s.includes("marokko-norge")) return "reverse";
	return "forward";
};

export default function TimelinePage() {
	const { slug } = useParams();
	const router = useRouter();
	const { journeyId, setJourneyId } = useJourney();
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
	const [notFound, setNotFound] = useState(false);

	// Ensure slug is a string
	const slugStr = Array.isArray(slug) ? slug.join("-") : slug;
	console.debug("[TimelinePage] slugStr:", slugStr);
	const [direction, setDirection] = useState<"forward" | "reverse">(() =>
		inferDirectionFromSlug(slugStr),
	);

	// Update direction if slug changes
	useEffect(() => {
		setDirection(inferDirectionFromSlug(slugStr));
	}, [slugStr]);

	// Fetch journey by slug and set context
	useEffect(() => {
		async function fetchJourney() {
			if (!slugStr) return;
			const { data, error } = await supabase
				.from("journeys")
				.select("id")
				.eq("slug", slugStr)
				.single();
			if (error || !data) {
				setNotFound(true);
				return;
			}
			if (data.id !== journeyId) setJourneyId(data.id);
		}
		fetchJourney();
	}, [slugStr, journeyId, setJourneyId]);

	// Fetch avatars for the current journey
	const fetchAvatars = useCallback(async () => {
		if (!journeyId) return;
		try {
			const { data } = await supabase
				.from("avatars")
				.select("*")
				.eq("journey_id", journeyId)
				.order("created_at", { ascending: false });
			setAvatars(data || []);
		} catch (error) {
			console.error("Error fetching avatars:", error);
		}
	}, [journeyId]);

	// Fetch locations for the current journey
	const fetchLocations = useCallback(async () => {
		if (!journeyId) return;
		try {
			const { data, error } = await supabase
				.from("locations")
				.select(`*, avatar:avatars(*)`)
				.eq("journey_id", journeyId)
				.order("timestamp", { ascending: false });
			if (error) throw error;
			setLocations(data || []);
		} catch (error) {
			console.error("Error fetching locations:", error);
		} finally {
			setLoading(false);
		}
	}, [journeyId]);

	// Fetch all data when journeyId changes
	useEffect(() => {
		fetchLocations();
		fetchAvatars();
	}, [fetchLocations, fetchAvatars]);

	// Resolve all locations (city/country) when locations change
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

	if (notFound) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<h1 className="text-2xl font-bold mb-4">Reise ikke funnet</h1>
					<p className="text-gray-600">
						Denne reisen finnes ikke. Sjekk URL-en eller velg en annen reise.
					</p>
					<Button className="mt-6" onClick={() => router.push("/timeline")}>
						Tilbake til reisevalg
					</Button>
				</div>
			</div>
		);
	}

	if (!journeyId || loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<div className="h-8 w-8 mx-auto mb-4 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
					<p className="text-lg text-gray-600">Laster tidslinje ...</p>
				</div>
			</div>
		);
	}

	// Only use real data
	const sortedLocations = [...resolvedLocations].sort(
		(a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
	);
	const latestEntryId = sortedLocations[0]?.id;

	let lastCountry: string | null = null;
	const timelineEntries = sortedLocations.map((location, index) => {
		const currentCountry =
			normalizeCountryName(location.resolvedCountry) ?? null;
		const showCountryHeader = currentCountry !== lastCountry;
		lastCountry = currentCountry;
		return (
			<div key={location.id}>
				{showCountryHeader && (
					<h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
						{getCountryFlag(currentCountry || undefined)} {currentCountry}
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
									{getCountryFlag(currentCountry || undefined)}
									{location.resolvedCity}, {currentCountry}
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

	// --- Journey Progress Bar Countries ---
	// journeyCountries skal alltid være i denne rekkefølgen
	const journeyCountries = [
		"Marokko",
		"Spania",
		"Frankrike",
		"Tyskland",
		"Danmark",
		"Sverige",
		"Norge",
	];

	// Robust progress calculation for begge retninger
	let latestCountryIndex = 0;
	if (sortedLocations.length > 0) {
		const latestCountry = normalizeCountryName(
			sortedLocations[0]?.resolvedCountry,
		);
		const idx = journeyCountries.findIndex((c) => c === latestCountry);
		if (idx !== -1) {
			latestCountryIndex = idx;
		}
	}
	const progressSegments = journeyCountries.length - 1;

	// For Marokko→Oslo: fyll fra venstre mot høyre (vanlig)
	// For Oslo→Marokko: fyll fra høyre mot venstre (speil)
	const isReverse = direction === "forward"; // Oslo→Marokko = speil, Marokko→Oslo = vanlig
	const getVisualIndex = (idx: number) =>
		isReverse ? journeyCountries.length - 1 - idx : idx;
	const visualCountryIndex = getVisualIndex(latestCountryIndex);

	// Debug output for direction and progress bar logic
	console.debug("[TimelinePage] direction:", direction);
	console.debug("[TimelinePage] journeyCountries:", journeyCountries);
	console.debug("[TimelinePage] latestCountryIndex:", latestCountryIndex);
	console.debug(
		"[TimelinePage] latest location country:",
		sortedLocations[0]?.resolvedCountry,
	);

	// Fix: If the latest location is at the end of the journeyCountries array (for the current direction),
	// the car should be at the end of the bar. If at the start, it should be at the start.
	// The progress bar should always fill from left to right visually, regardless of direction.
	// So, we need to map the latestCountryIndex to a left-to-right progress value.
	const progress =
		progressSegments > 0 ? latestCountryIndex / progressSegments : 0;
	const carCenterProgress =
		(latestCountryIndex + 0.5) / journeyCountries.length;

	// For the car icon, always move left-to-right visually, regardless of direction.
	// For the progress bar segments, fill left-to-right for both directions.
	// So, if direction is 'reverse', invert the index for segment coloring and car position.
	// const getVisualIndex = (idx: number) =>
	// 	direction === "reverse" ? journeyCountries.length - 1 - idx : idx;

	return (
		<div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-yellow-50 flex flex-col items-center justify-start">
			<div className="w-full max-w-4xl px-2 sm:px-6 py-8">
				<div className="text-center mb-8">
					<h1 className="text-4xl font-bold text-gray-900 mb-2">
						🚗 Tidslinje
					</h1>
					<p className="text-lg text-gray-600 mb-4">
						Hele reisen, land for land, fra start til mål
					</p>
					<div className="flex justify-center gap-4 mb-4">
						<Link href="/">
							<Button variant="outline">Tilbake til hovedside</Button>
						</Link>
					</div>
					{/* Direction toggle UI */}
					<div className="flex justify-center items-center gap-2 mb-4">
						<span
							className={
								direction === "forward"
									? "font-bold text-blue-700"
									: "text-gray-500"
							}
						>
							Oslo → Marokko
						</span>
						<span
							className={
								direction === "reverse"
									? "font-bold text-blue-700"
									: "text-gray-500"
							}
						>
							Marokko → Oslo
						</span>
					</div>
				</div>

				{/* Flag legend above the progress bar */}
				<div className="flex justify-between w-full max-w-2xl mb-2 px-1">
					{journeyCountries.map((country, idx) => (
						<span key={country} className="text-xl sm:text-2xl select-none">
							{getCountryFlag(country)}
						</span>
					))}
				</div>
				{/* Segmented progress bar with car inside */}
				<div className="h-6 flex rounded-full overflow-visible border border-gray-300 bg-gray-100 relative w-full max-w-2xl">
					{journeyCountries.map((country, idx) => {
						const isFilled = idx < visualCountryIndex;
						const isCurrent = idx === visualCountryIndex;
						return (
							<div
								key={country}
								className={`flex-1 h-full ${isFilled ? "bg-green-400" : isCurrent ? "bg-yellow-300" : "bg-gray-200"} border-r border-gray-300 last:border-r-0 flex items-center justify-center relative`}
							>
								{isCurrent && (
									<span
										className="text-xl sm:text-2xl transition-all duration-500"
										style={{
											transform:
												direction === "forward" ? "scaleX(-1)" : undefined,
										}}
										title="Reisens fremdrift"
									>
										🏎️
									</span>
								)}
							</div>
						);
					})}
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
