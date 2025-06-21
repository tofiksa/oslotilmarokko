"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { MapPin, Navigation, Loader2, Users, Camera, Upload, X } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import type { Avatar } from "@/app/avatars/page"
import AvatarPreview from "@/components/avatar-preview"
import ProtectedRoute from "@/components/protected-route"
import Image from "next/image"

function AdminPageContent() {
  const [loading, setLoading] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [formData, setFormData] = useState({
    latitude: "",
    longitude: "",
    city: "",
    country: "",
    notes: "",
  })
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const { toast } = useToast()
  const [avatars, setAvatars] = useState<Avatar[]>([])
  const [selectedAvatarId, setSelectedAvatarId] = useState<number | null>(null)

  useEffect(() => {
    const fetchAvatars = async () => {
      const { data } = await supabase.from("avatars").select("*").order("created_at", { ascending: false })
      setAvatars(data || [])
    }
    fetchAvatars()
  }, [])

  const getCurrentLocation = () => {
    setGpsLoading(true)

    if (!navigator.geolocation) {
      toast({
        title: "GPS ikke støttet",
        description: "Din nettleser støtter ikke geolokalisering",
        variant: "destructive",
      })
      setGpsLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }))
        setGpsLoading(false)
        toast({
          title: "Posisjon oppdatert",
          description: "GPS-koordinater er fylt inn",
        })
      },
      (error) => {
        console.error("GPS error:", error)
        toast({
          title: "GPS-feil",
          description: "Kunne ikke hente din nåværende posisjon. Vennligst skriv inn koordinater manuelt.",
          variant: "destructive",
        })
        setGpsLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    )
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Ugyldig filtype",
        description: "Vennligst velg en bildefil (JPG, PNG, etc.)",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fil for stor",
        description: "Bildet må være mindre enn 5MB",
        variant: "destructive",
      })
      return
    }

    setSelectedImage(file)

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setSelectedImage(null)
    setImagePreview(null)
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setImageUploading(true)

      // Create unique filename with timestamp and location info
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
      const city = formData.city || "unknown"
      const fileExt = file.name.split(".").pop()
      const fileName = `${timestamp}_${city.toLowerCase().replace(/\s+/g, "-")}.${fileExt}`
      const filePath = `travel-photos/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage.from("travel-images").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        console.error("Upload error:", error)
        throw error
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("travel-images").getPublicUrl(filePath)

      return publicUrl
    } catch (error) {
      console.error("Image upload failed:", error)
      toast({
        title: "Bildeopplasting feilet",
        description: "Kunne ikke laste opp bildet. Prøv igjen.",
        variant: "destructive",
      })
      return null
    } finally {
      setImageUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageUrl = null
      let imageName = null

      // Upload image if selected
      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage)
        imageName = selectedImage.name

        if (!imageUrl) {
          // Image upload failed, don't proceed
          setLoading(false)
          return
        }
      }

      const { error } = await supabase.from("locations").insert([
        {
          latitude: Number.parseFloat(formData.latitude),
          longitude: Number.parseFloat(formData.longitude),
          city: formData.city || null,
          country: formData.country || null,
          notes: formData.notes || null,
          avatar_id: selectedAvatarId,
          image_url: imageUrl,
          image_name: imageName,
          timestamp: new Date().toISOString(),
        },
      ])

      if (error) throw error

      toast({
        title: "Posisjon lagt til!",
        description: selectedImage
          ? "Din nye posisjon og bilde er delt med følgere"
          : "Din nye posisjon er delt med følgere",
      })

      // Reset form
      setFormData({
        latitude: "",
        longitude: "",
        city: "",
        country: "",
        notes: "",
      })
      setSelectedImage(null)
      setImagePreview(null)
      setSelectedAvatarId(null)
    } catch (error) {
      console.error("Error adding location:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke legge til posisjon. Vennligst prøv igjen.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-br from-green-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">📍 Oppdater Din Posisjon</h1>
          <p className="text-sm sm:text-base text-gray-600 mb-4 px-2">
            Del din nåværende posisjon og bilder med familie og venner
          </p>
          {avatars.length === 0 && (
            <Link href="/avatars">
              <Button variant="outline" className="bg-white mb-4">
                <Users className="w-4 h-4 mr-2" />
                Lag Avatarer Først
              </Button>
            </Link>
          )}
        </div>

        {/* Location Form */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <MapPin className="w-5 h-5 text-green-600" />
              Legg Til Ny Posisjon
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Bruk GPS eller skriv inn koordinater manuelt, og legg til bilder fra reisen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              {/* GPS Button */}
              <div className="text-center">
                <Button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={gpsLoading}
                  className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                >
                  {gpsLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4 mr-2" />
                  )}
                  {gpsLoading ? "Henter GPS..." : "Bruk Nåværende GPS-posisjon"}
                </Button>
              </div>

              {/* Image Upload Section */}
              <div>
                <Label className="text-sm sm:text-base font-semibold">📸 Legg til bilde fra reisen</Label>
                <p className="text-xs sm:text-sm text-gray-600 mb-3">
                  Last opp et bilde som viser hvor du er eller hva du opplever (maks 5MB)
                </p>

                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-1">Klikk for å velge bilde</p>
                      <p className="text-xs text-gray-500">JPG, PNG, GIF opptil 5MB</p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={imagePreview || "/placeholder.svg"}
                        alt="Forhåndsvisning av reisebilde"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={removeImage}
                      className="absolute top-2 right-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <div className="mt-2 p-2 bg-green-50 rounded text-sm text-green-700">
                      ✅ Bilde valgt: {selectedImage?.name}
                    </div>
                  </div>
                )}
              </div>

              {/* Avatar Selection */}
              {avatars.length > 0 && (
                <div>
                  <Label className="text-sm sm:text-base font-semibold">Hvem oppdaterer posisjonen?</Label>
                  <p className="text-xs sm:text-sm text-gray-600 mb-3">Velg familiemedlem som deler denne posisjonen</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
                    {avatars.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setSelectedAvatarId(avatar.id)}
                        className={`p-2 sm:p-3 border-2 rounded-lg text-center hover:bg-gray-50 transition-colors ${
                          selectedAvatarId === avatar.id ? "border-blue-500 bg-blue-50" : "border-gray-200"
                        }`}
                      >
                        <AvatarPreview avatar={avatar} size="small" />
                        <p className="text-xs mt-1 font-medium truncate">{avatar.name}</p>
                        {avatar.name === "Pappa" || avatar.name === "Mamma" ? (
                          <p className="text-xs text-gray-500">👨‍👩‍👧‍👦</p>
                        ) : (
                          <p className="text-xs text-gray-500">👶</p>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedAvatarId && (
                    <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-700 text-center">
                        ✅ {avatars.find((a) => a.id === selectedAvatarId)?.name} er valgt
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Coordinates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="latitude" className="text-sm sm:text-base">
                    Breddegrad *
                  </Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData((prev) => ({ ...prev, latitude: e.target.value }))}
                    placeholder="59.9139"
                    required
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="longitude" className="text-sm sm:text-base">
                    Lengdegrad *
                  </Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData((prev) => ({ ...prev, longitude: e.target.value }))}
                    placeholder="10.7522"
                    required
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              {/* Location Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city" className="text-sm sm:text-base">
                    By
                  </Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="Oslo"
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="country" className="text-sm sm:text-base">
                    Land
                  </Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                    placeholder="Norge"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes" className="text-sm sm:text-base">
                  Reisenotater
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Del hva du ser, gjør eller føler på dette stedet..."
                  rows={3}
                  className="text-sm sm:text-base resize-none"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading || imageUploading || !formData.latitude || !formData.longitude}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {loading || imageUploading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : selectedImage ? (
                  <Upload className="w-4 h-4 mr-2" />
                ) : (
                  <MapPin className="w-4 h-4 mr-2" />
                )}
                {loading
                  ? "Legger til posisjon..."
                  : imageUploading
                    ? "Laster opp bilde..."
                    : selectedImage
                      ? "Legg Til Posisjon og Bilde"
                      : "Legg Til Posisjon"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Family Info Card */}
        {avatars.length > 0 && (
          <Card className="mt-4 sm:mt-6 bg-purple-50 border-purple-200">
            <CardContent className="pt-4 sm:pt-6">
              <h3 className="font-semibold mb-3 text-sm sm:text-base flex items-center gap-2">
                👨‍👩‍👧‍👦 Familie på tur
              </h3>
              <div className="grid grid-cols-5 gap-2 text-center">
                {avatars.map((avatar) => (
                  <div key={avatar.id} className="text-xs">
                    <AvatarPreview avatar={avatar} size="small" />
                    <p className="font-medium mt-1">{avatar.name}</p>
                    <p className="text-gray-600">
                      {avatar.name === "Pappa" || avatar.name === "Mamma" ? "Voksen" : "Barn"}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card className="mt-4 sm:mt-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-4 sm:pt-6">
            <h3 className="font-semibold mb-2 text-sm sm:text-base">📱 Mobiltips:</h3>
            <ul className="text-xs sm:text-sm space-y-1 text-gray-700">
              <li>• Sørg for at posisjonstjenester er aktivert i nettleseren din</li>
              <li>• GPS-knappen fungerer best når du har godt signal</li>
              <li>• Bilder lastes opp sikkert til Supabase og vises på kartet</li>
              <li>• Du kan bokmerke denne siden for rask tilgang under reisen</li>
              <li>• Legg til denne siden på hjemskjermen for enkel mobiltilgang</li>
              <li>• Husk å velge riktig familiemedlem før du legger til posisjon</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function AdminPage() {
  return (
    <ProtectedRoute>
      <AdminPageContent />
    </ProtectedRoute>
  )
}
