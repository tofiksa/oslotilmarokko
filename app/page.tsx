"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type Location } from "@/lib/supabase";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	MapPin,
	Clock,
	Navigation,
	Users,
	Heart,
	CreditCard,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import AvatarPreview from "@/components/avatar-preview";
import HeroSection from "@/components/hero-section";
import CurrentLocationCard from "@/components/current-location-card";
import LocationHistory from "@/components/location-history";
import QuickStats from "@/components/quick-stats";
import FamilyOverview from "@/components/family-overview";

// Dynamically import the map component to avoid SSR issues
const TravelMap = dynamic(() => import("@/components/travel-map"), {
	ssr: false,
	loading: () => (
		<div className="h-64 sm:h-96 bg-muted animate-pulse rounded-lg" />
	),
});

// Add a simple in-memory cache for geocoding results
const geocodeCache: Record<string, { city?: string; country?: string }> = {};

// Utility to fetch city/country from coordinates using Nominatim
async function reverseGeocode(
	lat: number,
	lon: number,
): Promise<{ city?: string; country?: string }> {
	const cacheKey = `${lat.toFixed(5)},${lon.toFixed(5)}`;
	if (geocodeCache[cacheKey]) return geocodeCache[cacheKey];
	try {
		const res = await fetch(
			`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
			{ headers: { "User-Agent": "oslotilmarokko/1.0" } },
		);
		if (!res.ok) throw new Error("Geocoding failed");
		const data = await res.json();
		const city =
			data.address.city ||
			data.address.town ||
			data.address.village ||
			data.address.hamlet ||
			data.address.municipality;
		const country = data.address.country;
		geocodeCache[cacheKey] = { city, country };
		return { city, country };
	} catch (e) {
		return {};
	}
}

export default function HomePage() {
	const [locations, setLocations] = useState<Location[]>([]);
	const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
	const [loading, setLoading] = useState(true);
	const [avatars, setAvatars] = useState<any[]>([]);
	const [totalExpenses, setTotalExpenses] = useState(0);
	const [resolvedLocations, setResolvedLocations] = useState<
		(Location & {
			avatar?: any;
			resolvedCity?: string;
			resolvedCountry?: string;
		})[]
	>([]);
	const [resolvedCurrentLocation, setResolvedCurrentLocation] = useState<
		| (Location & {
				avatar?: any;
				resolvedCity?: string;
				resolvedCountry?: string;
		  })
		| null
	>(null);

	const fetchAvatars = useCallback(async () => {
		try {
			const { data } = await supabase
				.from("avatars")
				.select("*")
				.order("created_at", { ascending: false });
			setAvatars(data || []);
		} catch (error) {
			console.error("Error fetching avatars:", error);
		}
	}, []);

	const fetchExpensesSummary = useCallback(async () => {
		try {
			const { data } = await supabase
				.from("expenses")
				.select("amount, currency");
			if (data) {
				const total = data.reduce((sum, expense) => {
					// Simple conversion to NOK (in real app, use proper exchange rates)
					const amount =
						expense.currency === "NOK" ? expense.amount : expense.amount * 1.1;
					return sum + amount;
				}, 0);
				setTotalExpenses(total);
			}
		} catch (error) {
			console.error("Error fetching expenses:", error);
		}
	}, []);

	const fetchLocations = useCallback(async () => {
		try {
			const { data, error } = await supabase
				.from("locations")
				.select(`
          *,
          avatar:avatars(*)
        `)
				.order("timestamp", { ascending: false });

			if (error) throw error;

			setLocations(data || []);
			setCurrentLocation(data?.[0] || null);
		} catch (error) {
			console.error("Error fetching locations:", error);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchLocations();
		fetchAvatars();
		fetchExpensesSummary();

		// Subscribe to real-time updates
		const subscription = supabase
			.channel("locations")
			.on(
				"postgres_changes",
				{ event: "INSERT", schema: "public", table: "locations" },
				async (payload) => {
					const newLocation = payload.new as Location;

					// Fetch avatar data for the new location
					if (newLocation.avatar_id) {
						const { data: avatarData } = await supabase
							.from("avatars")
							.select("*")
							.eq("id", newLocation.avatar_id)
							.single();

						newLocation.avatar = avatarData;
					}

					setLocations((prev) => [newLocation, ...prev]);
					setCurrentLocation(newLocation);
				},
			)
			.subscribe();

		return () => {
			subscription.unsubscribe();
		};
	}, [fetchLocations, fetchAvatars, fetchExpensesSummary]);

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

	useEffect(() => {
		let cancelled = false;
		async function resolveCurrentLocation() {
			if (!currentLocation) {
				setResolvedCurrentLocation(null);
				return;
			}
			if (currentLocation.city && currentLocation.country) {
				setResolvedCurrentLocation({
					...currentLocation,
					resolvedCity: currentLocation.city,
					resolvedCountry: currentLocation.country,
				});
				return;
			}
			const geo = await reverseGeocode(
				currentLocation.latitude,
				currentLocation.longitude,
			);
			if (!cancelled) {
				setResolvedCurrentLocation({
					...currentLocation,
					resolvedCity:
						currentLocation.city ||
						geo.city ||
						`(${currentLocation.latitude.toFixed(2)}, ${currentLocation.longitude.toFixed(2)})`,
					resolvedCountry: currentLocation.country || geo.country || "",
				});
			}
		}
		resolveCurrentLocation();
		return () => {
			cancelled = true;
		};
	}, [currentLocation]);

	if (loading) {
		return (
			<div className="bg-gradient-to-br from-blue-50 to-green-50 p-4 sm:p-6">
				<div className="max-w-6xl mx-auto">
					<div className="h-8 bg-muted animate-pulse rounded mb-4" />
					<div className="h-64 sm:h-96 bg-muted animate-pulse rounded-lg mb-6" />
					<div className="grid gap-4">
						{[1, 2, 3].map((i) => (
							<div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
						))}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="bg-gradient-to-br from-blue-50 to-green-50">
			<div className="max-w-6xl mx-auto p-4 sm:p-6">
				{/* Hero Section */}
				<HeroSection />

				{/* Current Location Card (Nåværende Posisjon) */}
				<CurrentLocationCard
					resolvedCurrentLocation={resolvedCurrentLocation}
					loading={loading || !resolvedCurrentLocation}
				/>

				{/* Location History (Reisetidslinje) */}
				<LocationHistory
					resolvedLocations={resolvedLocations}
					loading={loading || resolvedLocations.length === 0}
				/>

				{/* Quick Stats */}
				<QuickStats
					placesVisited={locations.length}
					totalExpenses={totalExpenses}
				/>

				{/* Family Overview */}
				<FamilyOverview avatars={avatars} />

				{/* Interactive Map */}
				<Card className="mb-6 bg-white shadow-lg">
					<CardHeader>
						<CardTitle className="text-lg sm:text-xl">Reiserute</CardTitle>
						<CardDescription className="text-sm sm:text-base">
							Interaktivt kart som viser hele reisen
						</CardDescription>
					</CardHeader>
					<CardContent className="p-3 sm:p-6">
						<TravelMap locations={locations} />
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
