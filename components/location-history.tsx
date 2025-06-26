import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import AvatarPreview from "@/components/avatar-preview";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface Location {
	id: number;
	resolvedCity?: string;
	resolvedCountry?: string;
	timestamp: string;
	notes?: string;
	avatar?: any;
	latitude: number;
	longitude: number;
}

interface LocationHistoryProps {
	resolvedLocations: Location[];
	loading?: boolean;
}

export default function LocationHistory({
	resolvedLocations,
	loading = false,
}: LocationHistoryProps) {
	if (loading) {
		return (
			<Card className="mb-6 bg-white shadow-lg min-h-[200px] flex items-center justify-center">
				<Skeleton className="w-16 h-16 rounded-full bg-muted animate-pulse" />
			</Card>
		);
	}
	return (
		<Card className="mb-6 bg-white shadow-lg">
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
												{new Date(location.timestamp).toLocaleString("no-NO")}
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
	);
}
