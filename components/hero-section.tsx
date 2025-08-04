import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Navigation, CreditCard, Users, Heart } from "lucide-react";

export default function HeroSection() {
	return (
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
	);
}
