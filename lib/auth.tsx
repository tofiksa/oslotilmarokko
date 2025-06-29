"use client";

import {
	createContext,
	useContext,
	useState,
	useEffect,
	type ReactNode,
} from "react";

interface AuthContextType {
	isAuthenticated: boolean;
	login: (password: string) => boolean;
	logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Use NEXT_PUBLIC_ prefix for client-side env variables in Next.js
const CORRECT_PASSWORD =
	process.env.NEXT_PUBLIC_AUTH_PASSWORD ||
	(() => {
		if (typeof window !== "undefined") {
			console.warn(
				"Warning: NEXT_PUBLIC_AUTH_PASSWORD is not set in the environment. Login will always fail.",
			);
		}
		return "";
	})();

export function AuthProvider({ children }: { children: ReactNode }) {
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	useEffect(() => {
		// Check if user was previously authenticated
		const authStatus = localStorage.getItem("travel-auth");
		if (authStatus === "authenticated") {
			setIsAuthenticated(true);
		}
	}, []);

	const login = (password: string): boolean => {
		if (password === CORRECT_PASSWORD) {
			setIsAuthenticated(true);
			localStorage.setItem("travel-auth", "authenticated");
			return true;
		}
		return false;
	};

	const logout = () => {
		setIsAuthenticated(false);
		localStorage.removeItem("travel-auth");
	};

	return (
		<AuthContext.Provider value={{ isAuthenticated, login, logout }}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
