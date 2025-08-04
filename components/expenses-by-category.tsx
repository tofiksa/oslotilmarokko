"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Fuel, Car, Ship, Building } from "lucide-react";
import { useJourney } from "@/lib/journey";

interface CategoryExpense {
	category: string;
	total: number;
	count: number;
}

interface ExpensesByCategoryProps {
	className?: string;
}

const categoryIcons: Record<string, React.ReactNode> = {
	drivstoff: <Fuel className="w-4 h-4" />,
	bomavgift: <Car className="w-4 h-4" />,
	ferge: <Ship className="w-4 h-4" />,
	hotell: <Building className="w-4 h-4" />,
};

const categoryNames: Record<string, string> = {
	drivstoff: "Drivstoff",
	bomavgift: "Bomavgift",
	ferge: "Ferge",
	hotell: "Hotell",
};

const categoryColors: Record<string, string> = {
	drivstoff: "bg-orange-100 text-orange-800 border-orange-200",
	bomavgift: "bg-blue-100 text-blue-800 border-blue-200",
	ferge: "bg-green-100 text-green-800 border-green-200",
	hotell: "bg-purple-100 text-purple-800 border-purple-200",
};

export default function ExpensesByCategory({
	className = "",
}: ExpensesByCategoryProps) {
	const { journeyId } = useJourney();
	const [categoryExpenses, setCategoryExpenses] = useState<CategoryExpense[]>(
		[],
	);
	const [totalExpenses, setTotalExpenses] = useState(0);
	const [loading, setLoading] = useState(true);

	const fetchExpensesByCategory = useCallback(async () => {
		if (!journeyId) {
			console.warn(
				"fetchExpensesByCategory: journeyId is not set, skipping query.",
			);
			return;
		}

		setLoading(true);
		try {
			const { data } = await supabase
				.from("expenses")
				.select("amount, currency, category")
				.eq("journey_id", journeyId);

			if (data) {
				const allowedCategories = ["drivstoff", "bomavgift", "ferge", "hotell"];

				// Group expenses by category
				const categoryMap = new Map<string, CategoryExpense>();

				data.forEach((expense) => {
					if (!allowedCategories.includes(expense.category)) return;

					const amount =
						expense.currency === "NOK" ? expense.amount : expense.amount * 1.1;

					if (categoryMap.has(expense.category)) {
						const existing = categoryMap.get(expense.category)!;
						existing.total += amount;
						existing.count += 1;
					} else {
						categoryMap.set(expense.category, {
							category: expense.category,
							total: amount,
							count: 1,
						});
					}
				});

				const categories = Array.from(categoryMap.values()).sort(
					(a, b) => b.total - a.total,
				); // Sort by highest total first

				setCategoryExpenses(categories);

				// Calculate total
				const total = categories.reduce((sum, cat) => sum + cat.total, 0);
				setTotalExpenses(total);
			}
		} catch (error) {
			console.error("Error fetching expenses by category:", error);
		} finally {
			setLoading(false);
		}
	}, [journeyId]);

	useEffect(() => {
		fetchExpensesByCategory();
	}, [fetchExpensesByCategory]);

	if (loading) {
		return (
			<Card className={`bg-white shadow-lg ${className}`}>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<CreditCard className="w-5 h-5" />
						Reisekostnader per kategori
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-3">
						{[1, 2, 3, 4].map((i) => (
							<div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
						))}
					</div>
				</CardContent>
			</Card>
		);
	}

	if (categoryExpenses.length === 0) {
		return (
			<Card className={`bg-white shadow-lg ${className}`}>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<CreditCard className="w-5 h-5" />
						Reisekostnader per kategori
					</CardTitle>
					<CardDescription>
						Oversikt over utgifter fordelt på kategorier
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8 text-gray-500">
						<p className="text-sm">Ingen utgifter registrert ennå</p>
						<p className="text-xs text-gray-400 mt-1">
							Legg til utgifter i reisekostnader-seksjonen
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className={`bg-white shadow-lg ${className}`}>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<CreditCard className="w-5 h-5" />
					Reisekostnader per kategori
				</CardTitle>
				<CardDescription>
					Oversikt over utgifter fordelt på kategorier
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					{/* Total summary */}
					<div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
						<span className="font-semibold text-gray-700">Totalt</span>
						<span className="font-bold text-lg">
							{totalExpenses.toLocaleString("no-NO")} NOK
						</span>
					</div>

					{/* Category breakdown */}
					<div className="space-y-3">
						{categoryExpenses.map((category) => (
							<div
								key={category.category}
								className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
							>
								<div className="flex items-center gap-3">
									<div
										className={`p-2 rounded-lg ${categoryColors[category.category]}`}
									>
										{categoryIcons[category.category]}
									</div>
									<div>
										<div className="font-medium text-gray-900">
											{categoryNames[category.category]}
										</div>
										<div className="text-sm text-gray-500">
											{category.count}{" "}
											{category.count === 1 ? "utgift" : "utgifter"}
										</div>
									</div>
								</div>
								<div className="text-right">
									<div className="font-semibold text-gray-900">
										{category.total.toLocaleString("no-NO")} NOK
									</div>
									<div className="text-sm text-gray-500">
										{((category.total / totalExpenses) * 100).toFixed(1)}%
									</div>
								</div>
							</div>
						))}
					</div>

					{/* Legend */}
					<div className="mt-4 pt-4 border-t">
						<div className="text-xs text-gray-500">
							* Beløp i andre valutaer er konvertert til NOK (kurs 1.1)
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
