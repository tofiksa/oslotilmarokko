import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import AvatarPreview from "@/components/avatar-preview";
import React from "react";

interface FamilyOverviewProps {
	avatars: any[];
}

export default function FamilyOverview({ avatars }: FamilyOverviewProps) {
	if (!avatars || avatars.length === 0) return null;
	return (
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
	);
}
