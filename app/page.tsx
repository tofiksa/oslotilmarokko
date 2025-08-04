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
import ExpensesByCategory from "@/components/expenses-by-category";
import { reverseGeocode } from "@/lib/geocode";
import { useJourney } from "@/lib/journey";

// Dynamically import the map component to avoid SSR issues
const TravelMap = dynamic(() => import("@/components/travel-map"), {
	ssr: false,
	loading: () => (
		<div className="h-64 sm:h-96 bg-muted animate-pulse rounded-lg" />
	),
});

export default function HomePage() {
	const { journeyId } = useJourney();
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

	// Fetch avatars for the current journey
	const fetchAvatars = useCallback(async () => {
		if (!journeyId) {
			console.warn("fetchAvatars: journeyId is not set, skipping query.");
			return;
		}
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

	// Fetch expenses summary for the current journey
	const fetchExpensesSummary = useCallback(async () => {
		if (!journeyId) {
			console.warn(
				"fetchExpensesSummary: journeyId is not set, skipping query.",
			);
			return;
		}
		try {
			const { data } = await supabase
				.from("expenses")
				.select("amount, currency, category")
				.eq("journey_id", journeyId);
			if (data) {
				const allowedCategories = ["drivstoff", "bomavgift", "ferge", "hotell"];
				const total = data.reduce((sum, expense) => {
					if (!allowedCategories.includes(expense.category)) return sum;
					const amount =
						expense.currency === "NOK" ? expense.amount : expense.amount * 1.1;
					return sum + amount;
				}, 0);
				setTotalExpenses(total);
			}
		} catch (error) {
			console.error("Error fetching expenses:", error);
		}
	}, [journeyId]);

	// Fetch locations for the current journey
	const fetchLocations = useCallback(async () => {
		if (!journeyId) {
			console.warn("fetchLocations: journeyId is not set, skipping query.");
			return;
		}
		try {
			console.log("fetchLocations: journeyId =", journeyId);
			const { data, error } = await supabase
				.from("locations")
				.select(`
          *,
          avatar:avatars(*)
        `)
				.eq("journey_id", journeyId)
				.order("timestamp", { ascending: false });

			if (error) throw error;

			setLocations(data || []);
			setCurrentLocation(data?.[0] || null);
		} catch (error) {
			console.error(
				"Error fetching locations:",
				error,
				"journeyId:",
				journeyId,
			);
		} finally {
			setLoading(false);
		}
	}, [journeyId]);

	// Fetch all data when journeyId changes
	useEffect(() => {
		fetchLocations();
		fetchAvatars();
		fetchExpensesSummary();
	}, [fetchLocations, fetchAvatars, fetchExpensesSummary]);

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

	// Resolve current location when it changes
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

	// Guard: Show loading or prompt if journeyId is not set
	if (!journeyId) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<div className="h-8 w-8 mx-auto mb-4 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
					<p className="text-lg text-gray-600">Laster reisevalg ...</p>
					<p className="text-sm text-gray-400 mt-2">
						Velg en reise fra menyen øverst
					</p>
				</div>
			</div>
		);
	}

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

	// TODO: Consider migrating to React Server Components for even better performance and data fetching patterns.

	return (
		<div className="bg-gradient-to-br from-blue-50 to-green-50">
			<div className="max-w-6xl mx-auto p-4 sm:p-6">
				{/* Hero Section */}
				<div className="text-center mb-6 sm:mb-8">
					<h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
						🚗 Norge til Marokko Eventyr
					</h1>
					<p className="text-base sm:text-lg text-gray-600 mb-2 px-2">
						Følg vår families episke biltur gjennom Europa og Afrika
					</p>
					<p className="text-sm text-gray-500 mb-4 flex items-center justify-center gap-1">
						<Heart className="w-4 h-4 text-red-500" />
						Pappa, Mamma, Esma, Josef og Nora på eventyr
					</p>
					<div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
						<Link href="/admin">
							<Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
								<Navigation className="w-4 h-4 mr-2" />
								Oppdater Posisjon
							</Button>
						</Link>
						<Link href="/expenses">
							<Button variant="outline" className="w-full sm:w-auto bg-white">
								<CreditCard className="w-4 h-4 mr-2" />
								Reisekostnader
							</Button>
						</Link>
						<Link href="/avatars">
							<Button variant="outline" className="w-full sm:w-auto bg-white">
								<Users className="w-4 h-4 mr-2" />
								Administrer Avatarer
							</Button>
						</Link>
					</div>
				</div>

				{/* Quick Stats */}
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
					<Card className="bg-white shadow-lg">
						<CardContent className="p-4 text-center">
							<MapPin className="w-8 h-8 mx-auto mb-2 text-blue-600" />
							<p className="text-2xl font-bold">{locations.length}</p>
							<p className="text-sm text-gray-600">Steder besøkt</p>
						</CardContent>
					</Card>
					<Card className="bg-white shadow-lg">
						<CardContent className="p-4 text-center">
							<CreditCard className="w-8 h-8 mx-auto mb-2 text-green-600" />
							<p className="text-2xl font-bold">
								{totalExpenses.toLocaleString("no-NO")}
							</p>
							<p className="text-sm text-gray-600">Reisekostnader (ca.)</p>
						</CardContent>
					</Card>
					<Card className="bg-white shadow-lg">
						<CardContent className="p-4 text-center">
							<Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
							<p className="text-2xl font-bold">5</p>
							<p className="text-sm text-gray-600">Familiemedlemmer</p>
						</CardContent>
					</Card>
				</div>

				{/* Expenses by Category */}
				<div className="mb-6">
					<ExpensesByCategory />
				</div>

				{/* Family Overview */}
				{avatars.length > 0 && (
					<Card className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
						<CardHeader className="pb-3">
							<CardTitle className="text-center text-lg sm:text-xl">
								👨‍👩‍👧‍👦 Familien på tur
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex justify-center gap-4 sm:gap-6">
								{avatars.map((avatar) => (
									<div key={avatar.id} className="text-center">
										<AvatarPreview avatar={avatar} size="small" />
										<p className="text-xs sm:text-sm font-medium mt-1">
											{avatar.name}
										</p>
										<p className="text-xs text-gray-600">
											{avatar.name === "Pappa" || avatar.name === "Mamma"
												? "👨‍👩"
												: "👶"}
										</p>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Current Location Card */}
				{resolvedCurrentLocation && (
					<Card className="mb-6 bg-white shadow-lg">
						<CardHeader className="pb-3">
							<CardTitle className="flex flex-col sm:flex-row sm:items-center gap-2">
								<div className="flex items-center gap-2">
									<MapPin className="w-5 h-5 text-red-500" />
									<span>Nåværende Posisjon</span>
								</div>
								{resolvedCurrentLocation.avatar && (
									<span className="text-sm font-normal text-gray-600 flex items-center gap-1">
										-{" "}
										<span className="font-semibold text-blue-600">
											{resolvedCurrentLocation.avatar.name}
										</span>{" "}
										rapporterer
									</span>
								)}
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
								<div className="flex gap-4">
									{resolvedCurrentLocation.avatar && (
										<div className="flex-shrink-0">
											<AvatarPreview
												avatar={resolvedCurrentLocation.avatar}
												size="medium"
											/>
										</div>
									)}
									<div className="min-w-0 flex-1">
										<p className="text-xl sm:text-2xl font-semibold break-words">
											{resolvedCurrentLocation.resolvedCity},{" "}
											{resolvedCurrentLocation.resolvedCountry}
										</p>
										<p className="text-gray-600 flex items-center gap-1 mt-2 text-sm sm:text-base">
											<Clock className="w-4 h-4 flex-shrink-0" />
											<span className="break-all">
												{new Date(
													resolvedCurrentLocation.timestamp,
												).toLocaleString("no-NO")}
											</span>
										</p>
										{resolvedCurrentLocation.notes && (
											<p className="mt-3 text-gray-700 italic text-sm sm:text-base break-words">
												"{resolvedCurrentLocation.notes}"
											</p>
										)}
									</div>
								</div>
								<div className="text-left sm:text-right flex flex-col justify-between">
									<p className="text-sm text-gray-500">Koordinater</p>
									<p className="font-mono text-xs sm:text-sm break-all">
										{resolvedCurrentLocation.latitude.toFixed(4)},{" "}
										{resolvedCurrentLocation.longitude.toFixed(4)}
									</p>
								</div>
							</div>
							{/* Prominent Timeline Link - mobile friendly */}
							<div className="mt-6 flex justify-center">
								<Link
									href="/timeline"
									className="w-full sm:w-auto flex justify-center"
								>
									<Button
										variant="default"
										size="lg"
										className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-6 py-3 flex items-center gap-2 text-base shadow-md"
									>
										<Navigation className="w-5 h-5" />
										Se hele tidslinjen
									</Button>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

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

				{/* Location History */}
				<Card className="bg-white shadow-lg">
					<CardHeader>
						<CardTitle className="text-lg sm:text-xl">Reisetidslinje</CardTitle>
						<CardDescription className="text-sm sm:text-base">
							Komplett historikk over besøkte steder
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 overflow-y-auto">
							{resolvedLocations.length === 0 ? (
								<div className="text-center py-8 text-gray-500">
									<p className="text-sm sm:text-base">
										Ingen posisjoner ennå. Start reisen din!
									</p>
								</div>
							) : (
								resolvedLocations.map((location, index) => (
									<div
										key={location.id}
										className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-gray-50"
									>
										<div className="flex-shrink-0 mt-1">
											<div
												className={`w-3 h-3 rounded-full ${index === 0 ? "bg-red-500" : "bg-blue-500"}`}
											/>
										</div>
										<div className="flex-grow min-w-0">
											<div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
												<div className="min-w-0 flex-1">
													<h3 className="font-semibold text-sm sm:text-base break-words">
														{location.resolvedCity}, {location.resolvedCountry}
													</h3>
													<p className="text-xs sm:text-sm text-gray-600 break-all">
														{new Date(location.timestamp).toLocaleString(
															"no-NO",
														)}
													</p>
													{location.notes && (
														<p className="text-xs sm:text-sm text-gray-700 mt-1 italic break-words">
															"{location.notes}"
														</p>
													)}
													{location.avatar && (
														<p className="text-xs text-blue-600 mt-1 font-medium">
															📍 Rapportert av {location.avatar.name}
														</p>
													)}
												</div>
												<span className="text-xs text-gray-400 font-mono break-all sm:text-right">
													{location.latitude.toFixed(4)},{" "}
													{location.longitude.toFixed(4)}
												</span>
											</div>
										</div>
									</div>
								))
							)}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
