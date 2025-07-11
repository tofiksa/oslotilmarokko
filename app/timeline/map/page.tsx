"use client";

import { useEffect, useState } from "react";
import { supabase, type Location } from "@/lib/supabase";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useJourney } from "@/lib/journey";

const TravelMap = dynamic(() => import("@/components/travel-map"), {
	ssr: false,
	loading: () => <div className="h-screen bg-muted animate-pulse rounded-lg" />,
});

export default function FullscreenMapPage() {
	const { journeyId } = useJourney();
	const [locations, setLocations] = useState<Location[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!journeyId) return;
		const fetchLocations = async () => {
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
		};
		setLoading(true);
		fetchLocations();
	}, [journeyId]);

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

	return (
		<div className="min-h-screen w-full bg-white flex flex-col">
			{/* Navigation Bar */}
			<div className="w-full z-10 bg-white/95 backdrop-blur border-b shadow-sm flex items-center justify-between px-4 py-3">
				<div className="flex items-center gap-2">
					<Link href="/timeline">
						<Button variant="outline" size="sm">
							Tilbake
						</Button>
					</Link>
					<h2 className="text-lg font-semibold text-gray-900 ml-2">
						Reisekart (Fullskjerm)
					</h2>
				</div>
			</div>
			{/* Map Fullscreen */}
			<div className="flex-1">
				{!loading && locations.length === 0 ? (
					<div className="flex items-center justify-center h-full text-gray-500">
						Ingen posisjoner funnet for denne reisen.
					</div>
				) : (
					<TravelMap locations={locations} />
				)}
			</div>
		</div>
	);
}
