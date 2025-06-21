"use client"

import { useEffect, useRef } from "react"
import type { Location } from "@/lib/supabase"

// Declare Leaflet types
declare global {
  interface Window {
    L: any
  }
}

interface Avatar {
  id: number
  name: string
  hair_style: string
  hair_color: string
  skin_tone: string
  eye_color: string
  clothing: string
  clothing_color: string
  accessory: string
  created_at: string
}

interface TravelMapProps {
  locations: (Location & { avatar?: Avatar })[]
}

export default function TravelMap({ locations }: TravelMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current || locations.length === 0) return

    // Load Leaflet dynamically
    const loadLeaflet = async () => {
      if (!window.L) {
        // Load Leaflet CSS
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)

        // Load Leaflet JS
        const script = document.createElement("script")
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        script.onload = initializeMap
        document.head.appendChild(script)
      } else {
        initializeMap()
      }
    }

    const initializeMap = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
      }

      const L = window.L

      // Initialize map with mobile-friendly options
      const map = L.map(mapRef.current, {
        tap: true,
        touchZoom: true,
        scrollWheelZoom: false, // Disable scroll zoom on mobile
        doubleClickZoom: true,
      }).setView([locations[0].latitude, locations[0].longitude], 6)

      mapInstanceRef.current = map

      // Enable scroll zoom only when map is focused
      map.on("focus", () => map.scrollWheelZoom.enable())
      map.on("blur", () => map.scrollWheelZoom.disable())

      // Add tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap bidragsytere",
        maxZoom: 18,
      }).addTo(map)

      // Create route line
      const routeCoordinates = locations.map((loc) => [loc.latitude, loc.longitude]).reverse()

      if (routeCoordinates.length > 1) {
        L.polyline(routeCoordinates, {
          color: "#3b82f6",
          weight: 3,
          opacity: 0.8,
        }).addTo(map)
      }

      // Add markers with custom avatars
      locations.forEach((location, index) => {
        const isCurrentLocation = index === 0

        let markerHtml = `<div style="background-color: ${isCurrentLocation ? "#ef4444" : "#3b82f6"}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`

        // If location has an avatar, create custom avatar marker
        if (location.avatar) {
          const skinToneColors = {
            light: "#FDBCB4",
            medium: "#E08E79",
            dark: "#8D5524",
            tan: "#D2B48C",
          }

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
          }

          const getColor = (color: string) => colorMap[color] || "#8B4513"
          const skinColor = skinToneColors[location.avatar.skin_tone as keyof typeof skinToneColors] || "#FDBCB4"
          const hairColor = getColor(location.avatar.hair_color)

          // Make avatar markers larger on mobile
          const isMobile = window.innerWidth < 768
          const markerSize = isMobile ? 50 : 40
          const svgSize = isMobile ? 38 : 30

          markerHtml = `
            <div style="width: ${markerSize}px; height: ${markerSize}px; border-radius: 50%; border: 3px solid ${isCurrentLocation ? "#ef4444" : "#3b82f6"}; background: white; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
              <svg viewBox="0 0 100 100" style="width: ${svgSize}px; height: ${svgSize}px;">
                <circle cx="50" cy="45" r="25" fill="${skinColor}" stroke="#000" strokeWidth="1"/>
                ${location.avatar.hair_style !== "bald" ? `<path d="M 25 35 Q 50 15 75 35 Q 75 25 50 20 Q 25 25 25 35" fill="${hairColor}" stroke="#000" strokeWidth="1"/>` : ""}
                <circle cx="42" cy="42" r="2" fill="#000"/>
                <circle cx="58" cy="42" r="2" fill="#000"/>
                <path d="M 45 52 Q 50 55 55 52" stroke="#000" strokeWidth="1" fill="none"/>
              </svg>
            </div>
          `
        }

        const marker = L.marker([location.latitude, location.longitude], {
          icon: L.divIcon({
            html: markerHtml,
            className: "custom-avatar-marker",
            iconSize: location.avatar
              ? [window.innerWidth < 768 ? 50 : 40, window.innerWidth < 768 ? 50 : 40]
              : [12, 12],
            iconAnchor: location.avatar
              ? [window.innerWidth < 768 ? 25 : 20, window.innerWidth < 768 ? 25 : 20]
              : [6, 6],
          }),
        }).addTo(map)

        // Update popup content to be mobile-friendly with Norwegian text
        const popupContent = `
          <div style="min-width: 200px; max-width: 300px;">
            ${location.avatar ? `<div style="text-align: center; margin-bottom: 8px; font-size: 14px;"><strong>${location.avatar.name}</strong> var her</div>` : ""}
            <h3 style="margin: 0 0 8px 0; font-weight: bold; font-size: 16px;">${location.city}, ${location.country}</h3>
            <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">
              ${new Date(location.timestamp).toLocaleString("no-NO")}
            </p>
            ${location.notes ? `<p style="margin: 4px 0 0 0; font-style: italic; font-size: 13px; line-height: 1.4;">"${location.notes}"</p>` : ""}
          </div>
        `
        marker.bindPopup(popupContent, {
          maxWidth: 300,
          className: "mobile-friendly-popup",
        })
      })

      // Fit map to show all locations with mobile-friendly padding
      if (locations.length > 1) {
        const group = new L.featureGroup(locations.map((loc) => L.marker([loc.latitude, loc.longitude])))
        const isMobile = window.innerWidth < 768
        map.fitBounds(group.getBounds().pad(isMobile ? 0.2 : 0.1))
      }
    }

    loadLeaflet()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
      }
    }
  }, [locations])

  return (
    <div ref={mapRef} className="h-64 sm:h-96 w-full rounded-lg touch-pan-y" style={{ touchAction: "pan-x pan-y" }} />
  )
}
