"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface JourneyContextType {
	journeyId: string;
	setJourneyId: (id: string) => void;
}

const JourneyContext = createContext<JourneyContextType | undefined>(undefined);

export function JourneyProvider({ children }: { children: ReactNode }) {
	const [journeyId, setJourneyId] = useState<string>("");

	return (
		<JourneyContext.Provider value={{ journeyId, setJourneyId }}>
			{children}
		</JourneyContext.Provider>
	);
}

export function useJourney() {
	const context = useContext(JourneyContext);
	if (context === undefined) {
		throw new Error("useJourney must be used within a JourneyProvider");
	}
	return context;
}
