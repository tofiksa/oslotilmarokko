import { Card, CardContent } from "@/components/ui/card";
import { MapPin, CreditCard, Users } from "lucide-react";
import React from "react";

interface QuickStatsProps {
	placesVisited: number;
	totalExpenses: number;
}

export default function QuickStats({
	placesVisited,
	totalExpenses,
}: QuickStatsProps) {
	return (
		<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
			<Card className="bg-white shadow-lg">
				<CardContent className="p-4 text-center">
					<MapPin className="w-8 h-8 mx-auto mb-2 text-blue-600" />
					<p className="text-2xl font-bold">{placesVisited}</p>
					<p className="text-sm text-gray-600">Steder besøkt</p>
				</CardContent>
			</Card>
			<Card className="bg-white shadow-lg">
				<CardContent className="p-4 text-center">
					<CreditCard className="w-8 h-8 mx-auto mb-2 text-green-600" />
					<p className="text-2xl font-bold">
						{totalExpenses.toLocaleString("no-NO")}
					</p>
					<p className="text-sm text-gray-600">Reisekostnader så langt (ca.)</p>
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
	);
}
