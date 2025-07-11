import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function TimelineOverview() {
	// Hent journeys server-side
	const { data: journeys, error } = await supabase
		.from("journeys")
		.select("id, name, slug")
		.order("created_at", { ascending: true });

	if (error) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center text-red-600">
					Kunne ikke hente reiser: {error.message}
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center justify-center min-h-screen">
			<h1 className="text-2xl font-bold mb-4">Velg en reise</h1>
			<div className="flex flex-col gap-4 w-full max-w-md">
				{!journeys || journeys.length === 0 ? (
					<div className="text-gray-500 text-center">Ingen reiser funnet.</div>
				) : (
					journeys.map((j) => (
						<Link key={j.id} href={`/timeline/${j.slug}`}>
							<Button className="w-full text-lg justify-start">{j.name}</Button>
						</Link>
					))
				)}
			</div>
		</div>
	);
}
