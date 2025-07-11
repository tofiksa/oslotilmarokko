"use client";

import { useEffect, useRef, useState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Maximize, Minimize, X, Loader2 } from "lucide-react";
import type { Location } from "@/lib/supabase";
import { reverseGeocode } from "@/lib/geocode";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

// Declare Leaflet types
declare global {
	interface Window {
		L: any;
	}
}

interface Avatar {
	id: number;
	name: string;
	hair_style: string;
	hair_color: string;
	skin_tone: string;
	eye_color: string;
	clothing: string;
	clothing_color: string;
	accessory: string;
	created_at: string;
}

interface TravelMapProps {
	locations: (Location & { avatar?: Avatar })[];
}

// Global promise to ensure Leaflet assets are loaded only once
let leafletAssetsPromise: Promise<void> | null = null;
function loadLeafletAssets() {
	if (!leafletAssetsPromise) {
		leafletAssetsPromise = new Promise((resolve, reject) => {
			// Load CSS
			if (!document.getElementById("leaflet-css")) {
				const link = document.createElement("link");
				link.id = "leaflet-css";
				link.rel = "stylesheet";
				link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
				document.head.appendChild(link);
			}
			// Load JS
			if (!window.L) {
				const script = document.createElement("script");
				script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
				script.onload = () => resolve();
				script.onerror = reject;
				document.head.appendChild(script);
			} else {
				resolve();
			}
		});
	}
	return leafletAssetsPromise;
}

export default function TravelMap({ locations }: TravelMapProps) {
	console.debug("[TravelMap] Received locations prop:", locations);
	const mapId = useId();
	const mapRef = useRef<HTMLDivElement>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapInstanceRef = useRef<any>(null);
	const [resolvedLocations, setResolvedLocations] = useState<
		(Location & {
			avatar?: Avatar;
			resolvedCity?: string;
			resolvedCountry?: string;
		})[]
	>([]);
	const [isMapReady, setIsMapReady] = useState(false);
	const [isMarkersLoading, setIsMarkersLoading] = useState(false);
	const markersRef = useRef<any[]>([]);
	const polylineRef = useRef<any>(null);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();

	useEffect(() => {
		let cancelled = false;
		async function resolveMissingLocations() {
			try {
				const missing = locations.filter((loc) => !loc.city || !loc.country);
				const uniqueCoords = Array.from(
					new Set(
						missing.map(
							(loc) => `${loc.latitude.toFixed(5)},${loc.longitude.toFixed(5)}`,
						),
					),
				).map((key) => {
					const [lat, lon] = key.split(",").map(Number);
					return { lat, lon };
				});
				await Promise.all(
					uniqueCoords.map(({ lat, lon }) => reverseGeocode(lat, lon)),
				);
				const resolved = await Promise.all(
					locations.map(async (loc) => {
						if (loc.city && loc.country)
							return {
								...loc,
								resolvedCity: loc.city,
								resolvedCountry: loc.country,
							};
						const geo = await reverseGeocode(loc.latitude, loc.longitude);
						return {
							...loc,
							resolvedCity:
								loc.city ||
								geo.city ||
								`(${loc.latitude.toFixed(2)}, ${loc.longitude.toFixed(2)})`,
							resolvedCountry: loc.country || geo.country || "",
						};
					}),
				);
				if (!cancelled) setResolvedLocations(resolved);
			} catch (err) {
				setError("Kunne ikke hente stedsdata. (Geocoding failed)");
				console.error("Geocoding error:", err);
			}
		}
		resolveMissingLocations();
		return () => {
			cancelled = true;
		};
	}, [locations]);

	useEffect(() => {
		console.debug("[TravelMap] Computed resolvedLocations:", resolvedLocations);
	}, [resolvedLocations]);

	// Track Leaflet asset loading
	useEffect(() => {
		let cancelled = false;
		loadLeafletAssets()
			.then(() => {
				if (!cancelled) setIsMapReady(true);
			})
			.catch((err) => {
				setError(
					"Kunne ikke laste kart-ressurser. Prøv å laste siden på nytt. (Leaflet assets failed to load)",
				);
			});
		return () => {
			cancelled = true;
		};
	}, []);

	// Stage 1: Initialize map as soon as assets and container are ready
	useEffect(() => {
		if (!isMapReady || !mapRef.current || error) return;
		let destroyed = false;
		const L = window.L;
		try {
			if (mapInstanceRef.current) {
				mapInstanceRef.current.remove();
				mapInstanceRef.current = null;
			}
			const container = mapRef.current as any;
			if (container._leaflet_id) {
				delete container._leaflet_id;
			}
			container.innerHTML = "";
			const map = L.map(mapRef.current, {
				tap: true,
				touchZoom: true,
				scrollWheelZoom: false,
				doubleClickZoom: true,
			}).setView([0, 0], 2);
			mapInstanceRef.current = map;
			map.on("focus", () => map.scrollWheelZoom.enable());
			map.on("blur", () => map.scrollWheelZoom.disable());
			L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
				attribution: "© OpenStreetMap bidragsytere",
				maxZoom: 18,
			}).addTo(map);
		} catch (err) {
			setError("Kunne ikke initialisere kartet. (Map initialization error)");
			console.error("Leaflet map initialization error:", err);
		}
		return () => {
			destroyed = true;
			if (mapInstanceRef.current) {
				mapInstanceRef.current.remove();
				mapInstanceRef.current = null;
			}
			if (mapRef.current && mapRef.current.parentNode) {
				mapRef.current.parentNode.removeChild(mapRef.current);
			}
		};
	}, [isMapReady, error]);

	// Stage 2: Add markers and polylines when resolvedLocations is ready
	useEffect(() => {
		if (!isMapReady || !mapInstanceRef.current) return;
		const L = window.L;
		const map = mapInstanceRef.current;
		// Always clean up previous markers and polyline
		markersRef.current.forEach((m) => m.remove());
		markersRef.current = [];
		if (polylineRef.current) {
			polylineRef.current.remove();
			polylineRef.current = null;
		}
		if (resolvedLocations.length === 0) {
			// No locations: clear map and return
			return;
		}
		setIsMarkersLoading(true);
		// Add polyline
		const routeCoordinates = resolvedLocations
			.map((loc) => [loc.latitude, loc.longitude])
			.reverse();
		if (routeCoordinates.length > 1) {
			polylineRef.current = L.polyline(routeCoordinates, {
				color: "#3b82f6",
				weight: 3,
				opacity: 0.8,
			}).addTo(map);
		}
		// Add markers (basic, no popup yet)
		resolvedLocations.forEach((location, index) => {
			const isCurrentLocation = index === 0;
			const hasImage = !!location.image_url;
			let markerHtml = `<div style="background-color: ${isCurrentLocation ? "#ef4444" : "#3b82f6"}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`;
			if (location.avatar) {
				const skinToneColors = {
					light: "#FDBCB4",
					medium: "#E08E79",
					dark: "#8D5524",
					tan: "#D2B48C",
				};
				const colorMap: Record<string, string> = {
					black: "#2D2D2D",
					brown: "#8B4513",
					blonde: "#F4D03F",
					red: "#CD853F",
					gray: "#A9A9A9",
					blue: "#4A90E2",
					pink: "#FF69B4",
					green: "#32CD32",
					white: "#FFFFFF",
					yellow: "#FFD700",
					purple: "#9B59B6",
				};
				const getColor = (color: string) => colorMap[color] || "#8B4513";
				const skinColor =
					skinToneColors[
						location.avatar.skin_tone as keyof typeof skinToneColors
					] || "#FDBCB4";
				const hairColor = getColor(location.avatar.hair_color);
				const isMobile = window.innerWidth < 768;
				const markerSize = isMobile ? 50 : 40;
				const svgSize = isMobile ? 38 : 30;
				const cameraIcon = hasImage
					? `<div style="position: absolute; top: -5px; right: -5px; background: #10b981; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;"><span style="color: white; font-size: 10px;">📷</span></div>`
					: "";
				markerHtml = `
					<div style="position: relative; width: ${markerSize}px; height: ${markerSize}px; border-radius: 50%; border: 3px solid ${isCurrentLocation ? "#ef4444" : "#3b82f6"}; background: white; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
						<svg viewBox="0 0 100 100" style="width: ${svgSize}px; height: ${svgSize}px;">
							<circle cx="50" cy="45" r="25" fill="${skinColor}" stroke="#000" strokeWidth="1"/>
							${location.avatar.hair_style !== "bald" ? `<path d="M 25 35 Q 50 15 75 35 Q 75 25 50 20 Q 25 25 25 35" fill="${hairColor}" stroke="#000" strokeWidth="1"/>` : ""}
							<circle cx="42" cy="42" r="2" fill="#000"/>
							<circle cx="58" cy="42" r="2" fill="#000"/>
							<path d="M 45 52 Q 50 55 55 52" stroke="#000" strokeWidth="1" fill="none"/>
						</svg>
						${cameraIcon}
					</div>
				`;
			}
			const marker = L.marker([location.latitude, location.longitude], {
				icon: L.divIcon({
					html: markerHtml,
					className: "custom-avatar-marker",
					iconSize: location.avatar
						? [
								window.innerWidth < 768 ? 50 : 40,
								window.innerWidth < 768 ? 50 : 40,
							]
						: [12, 12],
					iconAnchor: location.avatar
						? [
								window.innerWidth < 768 ? 25 : 20,
								window.innerWidth < 768 ? 25 : 20,
							]
						: [6, 6],
				}),
			}).addTo(map);
			markersRef.current.push(marker);
		});
		// Fit bounds
		if (resolvedLocations.length > 1) {
			const group = new L.featureGroup(
				resolvedLocations.map((loc) => L.marker([loc.latitude, loc.longitude])),
			);
			const isMobile = window.innerWidth < 768;
			map.fitBounds(group.getBounds().pad(isMobile ? 0.2 : 0.1));
		} else if (resolvedLocations.length === 1) {
			map.setView(
				[resolvedLocations[0].latitude, resolvedLocations[0].longitude],
				6,
			);
		}
		setIsMarkersLoading(false);
		// After a short delay, bind popups with images/notes (deferred)
		setTimeout(() => {
			resolvedLocations.forEach((location, index) => {
				const marker = markersRef.current[index];
				if (!marker) return;
				const imageSection = location.image_url
					? `
					<div style="margin: 8px 0;">
						<img src="${location.image_url}" alt="Reisebilde fra ${location.city}" 
							 style="width: 100%; max-width: 280px; height: 150px; object-fit: cover; border-radius: 8px; cursor: pointer;"
							 onclick="window.open('${location.image_url}', '_blank')" />
						${location.image_name ? `<p style=\"font-size: 11px; color: #666; margin: 4px 0 0 0; text-align: center;\">${location.image_name}</p>` : ""}
					</div>
				`
					: "";
				const popupContent = `
					<div style="min-width: 200px; max-width: 300px;">
						${location.avatar ? `<div style=\"text-align: center; margin-bottom: 8px; font-size: 14px;\"><strong>${location.avatar.name}</strong> var her</div>` : ""}
						<h3 style=\"margin: 0 0 8px 0; font-weight: bold; font-size: 16px;\">${location.resolvedCity || location.city || "Ukjent sted"}, ${location.resolvedCountry || location.country || ""}</h3>
						<p style=\"margin: 0 0 4px 0; font-size: 12px; color: #666;\">
							${new Date(location.timestamp).toLocaleString("no-NO")}
						</p>
						${imageSection}
						${location.notes ? `<p style=\"margin: 4px 0 0 0; font-style: italic; font-size: 13px; line-height: 1.4;\">\"${location.notes}\"</p>` : ""}
					</div>
				`;
				marker.bindPopup(popupContent, {
					maxWidth: 320,
					className: "mobile-friendly-popup",
				});
			});
		}, 300); // 300ms delay after markers are visible
	}, [isMapReady, resolvedLocations]);

	const isLoading = !isMapReady && !error;

	return (
		<div ref={mapContainerRef} className="relative">
			{/* Fullscreen Toggle Button replaced with navigation */}
			<Button
				onClick={() => router.push("/timeline/map")}
				variant="secondary"
				size="sm"
				className="absolute top-2 right-2 z-[999] bg-white/90 hover:bg-white shadow-md"
				title="Åpne i fullskjerm"
			>
				<Maximize className="w-4 h-4" />
			</Button>
			{/* Map Container, Loading Skeleton, or Error Message (no fullscreen logic) */}
			{error ? (
				<div
					className={`w-full rounded-lg flex items-center justify-center bg-red-50 border border-red-200 text-red-700`}
				>
					<p className="text-center px-4">{error}</p>
				</div>
			) : isLoading ? (
				<Skeleton
					className={`w-full rounded-lg`}
					style={{ touchAction: "pan-x pan-y" }}
				/>
			) : (
				<div
					ref={mapRef}
					id={`leaflet-map-${mapId}`}
					className={`w-full touch-pan-y ${typeof window !== "undefined" && window.innerHeight > 600 ? "" : "rounded-lg"}`}
					style={{
						touchAction: "pan-x pan-y",
						position: "relative",
						minHeight:
							typeof window !== "undefined" && window.innerHeight > 600
								? "100vh"
								: 400,
						height:
							typeof window !== "undefined" && window.innerHeight > 600
								? "100vh"
								: "100%",
					}}
				>
					{/* Overlay spinner while markers are loading */}
					{isMarkersLoading && (
						<div className="absolute inset-0 flex items-center justify-center bg-white/60 z-[1000]">
							<Loader2 className="w-8 h-8 animate-spin text-gray-400" />
						</div>
					)}
				</div>
			)}
		</div>
	);
}
