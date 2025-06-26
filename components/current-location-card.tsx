import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import AvatarPreview from "@/components/avatar-preview";
import { Skeleton } from "@/components/ui/skeleton";

interface CurrentLocationCardProps {
	resolvedCurrentLocation: {
		avatar?: any;
		resolvedCity?: string;
		resolvedCountry?: string;
		latitude: number;
		longitude: number;
		timestamp: string;
		notes?: string;
	} | null;
	loading?: boolean;
}

export default function CurrentLocationCard({
	resolvedCurrentLocation,
	loading = false,
}: CurrentLocationCardProps) {
	if (loading) {
		return (
			<Card className="mb-6 bg-white shadow-lg min-h-[120px] flex items-center justify-center">
				<Skeleton className="w-12 h-12 rounded-full bg-muted animate-pulse" />
			</Card>
		);
	}
	if (!resolvedCurrentLocation) return null;
	return (
		<Card className="mb-6 bg-white shadow-lg">
			<CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between">
				<div className="flex flex-col sm:flex-row sm:items-center gap-2">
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
				</div>
				{/* Timeline Link */}
				<Link href="/timeline" className="mt-2 sm:mt-0">
					<Button size="sm" variant="outline" className="text-xs px-3 py-1">
						Se reisetidslinje
					</Button>
				</Link>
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
									{new Date(resolvedCurrentLocation.timestamp).toLocaleString(
										"no-NO",
									)}
								</span>
							</p>
							{resolvedCurrentLocation.notes && (
								<p className="mt-3 text-gray-700 italic text-sm sm:text-base break-words">
									"{resolvedCurrentLocation.notes}"
								</p>
							)}
						</div>
					</div>
					<div className="text-left sm:text-right">
						<p className="text-sm text-gray-500">Koordinater</p>
						<p className="font-mono text-xs sm:text-sm break-all">
							{resolvedCurrentLocation.latitude.toFixed(4)},{" "}
							{resolvedCurrentLocation.longitude.toFixed(4)}
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
