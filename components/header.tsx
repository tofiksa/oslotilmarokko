"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
	Menu,
	MapPin,
	Navigation,
	Users,
	Home,
	CreditCard,
	LogOut,
	Lock,
	Clock,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useJourney } from "@/lib/journey";
import { supabase } from "@/lib/supabase";
import {
	Select,
	SelectTrigger,
	SelectContent,
	SelectItem,
	SelectValue,
} from "@/components/ui/select";

const navigation = [
	{
		name: "Reisekart",
		href: "/",
		icon: Home,
		description: "Se reisen",
		protected: false,
	},
	{
		name: "Tidslinje",
		href: "/timeline",
		icon: Clock,
		description: "Se reisetidslinje",
		protected: false,
	},
	{
		name: "Oppdater Posisjon",
		href: "/admin",
		icon: Navigation,
		description: "Del din posisjon",
		protected: true,
	},
	{
		name: "Reisekostnader",
		href: "/expenses",
		icon: CreditCard,
		description: "Spor utgifter",
		protected: true,
	},
	{
		name: "Avatar-skaper",
		href: "/avatars",
		icon: Users,
		description: "Administrer familie-avatarer",
		protected: true,
	},
];

function JourneySelector() {
	const { journeyId, setJourneyId } = useJourney();
	const [journeys, setJourneys] = useState<
		{ id: string; name: string; slug: string }[]
	>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const pathname = usePathname();
	const router = useRouter();

	useEffect(() => {
		async function fetchJourneys() {
			setLoading(true);
			setError(null);
			const { data, error } = await supabase
				.from("journeys")
				.select("id, name, slug")
				.order("created_at", { ascending: true });
			if (error) {
				setError("Kunne ikke hente reiser fra databasen.");
				setJourneys([]);
			} else if (data) {
				setJourneys(data);
				if (!journeyId && data.length > 0) {
					setJourneyId(data[0].id);
				}
			}
			setLoading(false);
		}
		fetchJourneys();
	}, [journeyId, setJourneyId]);

	const handleChange = (val: string) => {
		setJourneyId(val);
		const selected = journeys.find((j) => j.id === val);
		if (selected && pathname.startsWith("/timeline/")) {
			router.push(`/timeline/${selected.slug}`);
		}
	};

	if (loading) {
		return (
			<Select disabled>
				<SelectTrigger className="mr-4 min-w-[160px]">
					<SelectValue placeholder="Laster reiser..." />
				</SelectTrigger>
			</Select>
		);
	}

	if (error) {
		return (
			<Select disabled>
				<SelectTrigger className="mr-4 min-w-[160px] border-red-500 text-red-600">
					<SelectValue placeholder={error} />
				</SelectTrigger>
			</Select>
		);
	}

	if (journeys.length === 0) {
		return (
			<Select disabled>
				<SelectTrigger className="mr-4 min-w-[160px]">
					<SelectValue placeholder="Ingen reiser funnet" />
				</SelectTrigger>
			</Select>
		);
	}

	return (
		<Select value={journeyId} onValueChange={handleChange} disabled={loading}>
			<SelectTrigger className="mr-4 min-w-[160px]">
				<SelectValue placeholder="Velg reise" />
			</SelectTrigger>
			<SelectContent>
				{journeys.map((j) => (
					<SelectItem key={j.id} value={j.id}>
						{j.name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

export default function Header() {
	const [isOpen, setIsOpen] = useState(false);
	const pathname = usePathname();
	const { isAuthenticated, logout } = useAuth();

	const handleLogout = () => {
		logout();
		setIsOpen(false);
	};

	return (
		<header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
			<div className="container mx-auto px-4">
				<div className="flex h-16 items-center justify-between">
					{/* Logo */}
					<Link href="/" className="flex items-center space-x-2">
						<MapPin className="h-6 w-6 text-blue-600" />
						<span className="text-xl font-bold text-gray-900 hidden sm:inline-block">
							Norge til Marokko
						</span>
						<span className="text-lg font-bold text-gray-900 sm:hidden">
							Reisesporing
						</span>
					</Link>
					{/* Journey Selector */}
					<JourneySelector />
					{/* Desktop Navigation */}
					<nav className="hidden md:flex items-center space-x-1">
						{navigation.map((item) => {
							const Icon = item.icon;
							const isActive = pathname === item.href;
							const canAccess = !item.protected || isAuthenticated;

							if (!canAccess) {
								return (
									<Button
										key={item.name}
										variant="ghost"
										className="flex items-center space-x-2 text-gray-400 cursor-not-allowed"
										disabled
									>
										<Icon className="h-4 w-4" />
										<span>{item.name}</span>
										<Lock className="h-3 w-3" />
									</Button>
								);
							}

							return (
								<Link key={item.name} href={item.href}>
									<Button
										variant={isActive ? "default" : "ghost"}
										className={`flex items-center space-x-2 ${
											isActive
												? "bg-blue-600 text-white"
												: "text-gray-700 hover:text-gray-900"
										}`}
									>
										<Icon className="h-4 w-4" />
										<span>{item.name}</span>
									</Button>
								</Link>
							);
						})}

						{isAuthenticated && (
							<Button
								variant="ghost"
								onClick={handleLogout}
								className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
							>
								<LogOut className="h-4 w-4" />
								<span>Logg ut</span>
							</Button>
						)}
					</nav>

					{/* Mobile Navigation */}
					<Sheet open={isOpen} onOpenChange={setIsOpen}>
						<SheetTrigger asChild className="md:hidden">
							<Button variant="ghost" size="icon">
								<Menu className="h-5 w-5" />
								<span className="sr-only">Åpne meny</span>
							</Button>
						</SheetTrigger>
						<SheetContent side="right" className="w-80">
							<div className="flex flex-col space-y-4 mt-8">
								<div className="flex items-center space-x-2 mb-6">
									<MapPin className="h-6 w-6 text-blue-600" />
									<span className="text-xl font-bold text-gray-900">
										Norge til Marokko
									</span>
								</div>

								{navigation.map((item) => {
									const Icon = item.icon;
									const isActive = pathname === item.href;
									const canAccess = !item.protected || isAuthenticated;

									if (!canAccess) {
										return (
											<div
												key={item.name}
												className="flex items-center space-x-3 p-3 rounded-lg text-gray-400"
											>
												<Icon className="h-5 w-5" />
												<div className="flex-1">
													<div className="font-medium flex items-center gap-2">
														{item.name}
														<Lock className="h-3 w-3" />
													</div>
													<div className="text-sm text-gray-400">
														Krever innlogging
													</div>
												</div>
											</div>
										);
									}

									return (
										<Link
											key={item.name}
											href={item.href}
											onClick={() => setIsOpen(false)}
											className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
												isActive
													? "border-blue-500 bg-blue-50"
													: "text-gray-700 hover:bg-gray-100"
											}`}
										>
											<Icon className="h-5 w-5" />
											<div>
												<div className="font-medium">{item.name}</div>
												<div
													className={`text-sm ${isActive ? "text-blue-600" : "text-gray-500"}`}
												>
													{item.description}
												</div>
											</div>
										</Link>
									);
								})}

								{isAuthenticated && (
									<button
										type="button"
										onClick={handleLogout}
										className="flex items-center space-x-3 p-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
									>
										<LogOut className="h-5 w-5" />
										<div>
											<div className="font-medium">Logg ut</div>
											<div className="text-sm text-red-500">
												Avslutt admin-tilgang
											</div>
										</div>
									</button>
								)}
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
}
