"use client";

import type React from "react";

import { useState, useId } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

export default function LoginForm() {
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();
	const { toast } = useToast();
	const passwordId = useId();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		try {
			const success = await login(password);

			if (success) {
				toast({
					title: "Innlogget!",
					description: "Velkommen til familiens reiseadministrasjon",
				});
			} else {
				toast({
					title: "Feil passord",
					description: "Vennligst prøv igjen med riktig passord",
					variant: "destructive",
				});
				setPassword("");
			}
		} catch (error) {
			console.error("Login error:", error);
			toast({
				title: "Innloggingsfeil",
				description: "Kunne ikke logge inn. Vennligst prøv igjen.",
				variant: "destructive",
			});
			setPassword("");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
			<Card className="w-full max-w-md bg-white shadow-lg">
				<CardHeader className="text-center">
					<div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
						<Lock className="w-6 h-6 text-blue-600" />
					</div>
					<CardTitle className="text-2xl font-bold">
						🔐 Familie-tilgang
					</CardTitle>
					<CardDescription>
						Skriv inn passordet for å administrere reisen
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-4">
						<div>
							<Label htmlFor={passwordId}>Passord</Label>
							<div className="relative">
								<Input
									id={passwordId}
									type={showPassword ? "text" : "password"}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder="Skriv inn familie-passordet"
									required
									className="pr-10"
									disabled={loading}
								/>
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
									disabled={loading}
								>
									{showPassword ? (
										<EyeOff className="w-4 h-4" />
									) : (
										<Eye className="w-4 h-4" />
									)}
								</button>
							</div>
						</div>
						<Button
							type="submit"
							className="w-full bg-blue-600 hover:bg-blue-700"
							disabled={loading}
						>
							{loading ? "Logger inn..." : "Logg inn"}
						</Button>
					</form>

					<div className="mt-6 p-4 bg-blue-50 rounded-lg">
						<h3 className="font-sm font-semibold mb-2">
							💡 Tips for familien:
						</h3>
						<ul className="text-xs text-gray-600 space-y-1">
							<li>• Kun reisende kan oppdatere posisjoner</li>
							<li>• Passordet deles kun med familiemedlemmer</li>
							<li>• Du forblir innlogget på denne enheten</li>
							<li>• Alle kan se reisen uten å logge inn</li>
						</ul>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
