"use client";

import {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	type ReactNode,
} from "react";

interface AuthContextType {
	isAuthenticated: boolean;
	login: (password: string) => Promise<boolean>;
	logout: () => Promise<void>;
	isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	const checkAuthStatus = useCallback(async () => {
		try {
			const response = await fetch("/api/auth", {
				method: "GET",
				credentials: "include",
			});

			if (response.ok) {
				const data = await response.json();
				setIsAuthenticated(data.authenticated);
			} else {
				setIsAuthenticated(false);
			}
		} catch (error) {
			console.error("Auth check failed:", error);
			setIsAuthenticated(false);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		// Check authentication status on mount
		checkAuthStatus();
	}, [checkAuthStatus]);

	const login = async (password: string): Promise<boolean> => {
		try {
			const response = await fetch("/api/auth", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include",
				body: JSON.stringify({ password }),
			});

			if (response.ok) {
				setIsAuthenticated(true);
				return true;
			} else {
				const error = await response.json();
				console.error("Login failed:", error.error);
				return false;
			}
		} catch (error) {
			console.error("Login error:", error);
			return false;
		}
	};

	const logout = async (): Promise<void> => {
		try {
			await fetch("/api/auth", {
				method: "DELETE",
				credentials: "include",
			});
			setIsAuthenticated(false);
		} catch (error) {
			console.error("Logout error:", error);
			// Still set as logged out even if API call fails
			setIsAuthenticated(false);
		}
	};

	return (
		<AuthContext.Provider value={{ isAuthenticated, login, logout, isLoading }}>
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
