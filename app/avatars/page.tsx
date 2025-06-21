"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Plus, Palette } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import AvatarPreview from "@/components/avatar-preview"
import ProtectedRoute from "@/components/protected-route"

export type Avatar = {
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

const avatarOptions = {
  hair_style: [
    { value: "short", label: "Kort" },
    { value: "long", label: "Langt" },
    { value: "curly", label: "Krøllete" },
    { value: "bald", label: "Skallet" },
    { value: "pigtails", label: "Hestehaler" },
    { value: "ponytail", label: "Hestehale" },
    { value: "buzz", label: "Buzz cut" },
  ],
  hair_color: [
    { value: "black", label: "Svart" },
    { value: "brown", label: "Brun" },
    { value: "blonde", label: "Blond" },
    { value: "red", label: "Rød" },
    { value: "gray", label: "Grå" },
    { value: "blue", label: "Blå" },
    { value: "pink", label: "Rosa" },
    { value: "green", label: "Grønn" },
  ],
  skin_tone: [
    { value: "light", label: "Lys" },
    { value: "medium", label: "Medium" },
    { value: "dark", label: "Mørk" },
    { value: "tan", label: "Solbrun" },
  ],
  eye_color: [
    { value: "brown", label: "Brun" },
    { value: "blue", label: "Blå" },
    { value: "green", label: "Grønn" },
    { value: "hazel", label: "Hasselnøtt" },
    { value: "gray", label: "Grå" },
  ],
  clothing: [
    { value: "casual", label: "Casual" },
    { value: "formal", label: "Formell" },
    { value: "hoodie", label: "Hettegenser" },
    { value: "dress", label: "Kjole" },
    { value: "jacket", label: "Jakke" },
    { value: "tshirt", label: "T-skjorte" },
  ],
  clothing_color: [
    { value: "blue", label: "Blå" },
    { value: "red", label: "Rød" },
    { value: "green", label: "Grønn" },
    { value: "yellow", label: "Gul" },
    { value: "purple", label: "Lilla" },
    { value: "pink", label: "Rosa" },
    { value: "black", label: "Svart" },
    { value: "white", label: "Hvit" },
  ],
  accessory: [
    { value: "none", label: "Ingen" },
    { value: "glasses", label: "Briller" },
    { value: "sunglasses", label: "Solbriller" },
    { value: "cap", label: "Caps" },
    { value: "beanie", label: "Lue" },
    { value: "hat", label: "Hatt" },
    { value: "cowboy_hat", label: "Cowboyhatt" },
    { value: "hijab", label: "Hijab" },
    { value: "headscarf", label: "Skaut" },
    { value: "turban", label: "Turban" },
    { value: "bow", label: "Sløyfe" },
    { value: "headband", label: "Hårbånd" },
    { value: "earrings", label: "Øredobber" },
    { value: "necklace", label: "Halskjede" },
    { value: "watch", label: "Klokke" },
    { value: "bracelet", label: "Armbånd" },
    { value: "scarf", label: "Skjerf" },
    { value: "tie", label: "Slips" },
    { value: "bowtie", label: "Sløyfe (hals)" },
    { value: "mask", label: "Maske" },
    { value: "bandana", label: "Bandana" },
  ],
}

function AvatarsPageContent() {
  const [avatars, setAvatars] = useState<Avatar[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newAvatar, setNewAvatar] = useState({
    name: "",
    hair_style: "short",
    hair_color: "brown",
    skin_tone: "medium",
    eye_color: "brown",
    clothing: "casual",
    clothing_color: "blue",
    accessory: "none",
  })
  const [editingAvatar, setEditingAvatar] = useState<Avatar | null>(null)
  const [updating, setUpdating] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchAvatars()
  }, [])

  const fetchAvatars = async () => {
    try {
      const { data, error } = await supabase.from("avatars").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setAvatars(data || [])
    } catch (error) {
      console.error("Error fetching avatars:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke laste avatarer",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const createAvatar = async () => {
    if (!newAvatar.name.trim()) {
      toast({
        title: "Navn påkrevd",
        description: "Vennligst skriv inn et navn for avataren din",
        variant: "destructive",
      })
      return
    }

    setCreating(true)
    try {
      const { data, error } = await supabase.from("avatars").insert([newAvatar]).select().single()

      if (error) throw error

      setAvatars((prev) => [data, ...prev])
      setNewAvatar({
        name: "",
        hair_style: "short",
        hair_color: "brown",
        skin_tone: "medium",
        eye_color: "brown",
        clothing: "casual",
        clothing_color: "blue",
        accessory: "none",
      })

      toast({
        title: "Avatar opprettet!",
        description: `${data.name} er klar til å reise`,
      })
    } catch (error) {
      console.error("Error creating avatar:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke opprette avatar",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const updateAvatar = async () => {
    if (!editingAvatar || !editingAvatar.name.trim()) {
      toast({
        title: "Navn påkrevd",
        description: "Vennligst skriv inn et navn for avataren",
        variant: "destructive",
      })
      return
    }

    setUpdating(true)
    try {
      const { data, error } = await supabase
        .from("avatars")
        .update({
          name: editingAvatar.name,
          hair_style: editingAvatar.hair_style,
          hair_color: editingAvatar.hair_color,
          skin_tone: editingAvatar.skin_tone,
          eye_color: editingAvatar.eye_color,
          clothing: editingAvatar.clothing,
          clothing_color: editingAvatar.clothing_color,
          accessory: editingAvatar.accessory,
        })
        .eq("id", editingAvatar.id)
        .select()
        .single()

      if (error) throw error

      setAvatars((prev) => prev.map((avatar) => (avatar.id === data.id ? data : avatar)))
      setEditingAvatar(null)

      toast({
        title: "Avatar oppdatert!",
        description: `${data.name} er oppdatert`,
      })
    } catch (error) {
      console.error("Error updating avatar:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke oppdatere avatar",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  const startEditing = (avatar: Avatar) => {
    setEditingAvatar({ ...avatar })
  }

  const cancelEditing = () => {
    setEditingAvatar(null)
  }

  const isEditing = editingAvatar !== null
  const currentAvatar = editingAvatar || newAvatar

  const deleteAvatar = async (id: number, name: string) => {
    try {
      const { error } = await supabase.from("avatars").delete().eq("id", id)

      if (error) throw error

      setAvatars((prev) => prev.filter((avatar) => avatar.id !== id))
      toast({
        title: "Avatar slettet",
        description: `${name} er fjernet`,
      })
    } catch (error) {
      console.error("Error deleting avatar:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke slette avatar",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="h-8 bg-muted animate-pulse rounded mb-4" />
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">👤 Avatar-skaper</h1>
          <p className="text-sm sm:text-lg text-gray-600 mb-4 px-2">
            Lag tilpassede avatarer for familiemedlemmene dine til bruk på reisekartet
          </p>
        </div>

        {/* Avatar Creator */}
        <Card className="mb-6 sm:mb-8 bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Plus className="w-5 h-5 text-purple-600" />
              {isEditing ? "Rediger Avatar" : "Lag Ny Avatar"}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {isEditing ? "Oppdater avataren til familiemedlemmet" : "Design en tilpasset avatar for et familiemedlem"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Avatar Preview */}
              <div className="text-center order-1 lg:order-1">
                <h3 className="text-base sm:text-lg font-semibold mb-4">Forhåndsvisning</h3>
                <div className="bg-gray-50 rounded-lg p-6 sm:p-8 mb-4">
                  <AvatarPreview avatar={currentAvatar} size="large" />
                </div>
                <p className="text-xs sm:text-sm text-gray-600">Slik vil avataren din se ut på kartet</p>
              </div>

              {/* Avatar Customization */}
              <div className="space-y-4 order-2 lg:order-2">
                <div>
                  <Label htmlFor="name" className="text-sm sm:text-base">
                    Navn *
                  </Label>
                  <Input
                    id="name"
                    value={currentAvatar.name}
                    onChange={(e) =>
                      isEditing
                        ? setEditingAvatar((prev) => (prev ? { ...prev, name: e.target.value } : null))
                        : setNewAvatar((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Skriv inn familiemedlemmets navn"
                    className="text-sm sm:text-base"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm sm:text-base">Hårstil</Label>
                    <Select
                      value={currentAvatar.hair_style}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, hair_style: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, hair_style: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.hair_style.map((style) => (
                          <SelectItem key={style.value} value={style.value}>
                            {style.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm sm:text-base">Hårfarge</Label>
                    <Select
                      value={currentAvatar.hair_color}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, hair_color: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, hair_color: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.hair_color.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-${color.value === "blonde" ? "yellow" : color.value}-500`}
                              />
                              {color.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm sm:text-base">Hudtone</Label>
                    <Select
                      value={currentAvatar.skin_tone}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, skin_tone: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, skin_tone: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.skin_tone.map((tone) => (
                          <SelectItem key={tone.value} value={tone.value}>
                            {tone.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm sm:text-base">Øyenfarge</Label>
                    <Select
                      value={currentAvatar.eye_color}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, eye_color: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, eye_color: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.eye_color.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            {color.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm sm:text-base">Klær</Label>
                    <Select
                      value={currentAvatar.clothing}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, clothing: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, clothing: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.clothing.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm sm:text-base">Klesfarge</Label>
                    <Select
                      value={currentAvatar.clothing_color}
                      onValueChange={(value) =>
                        isEditing
                          ? setEditingAvatar((prev) => (prev ? { ...prev, clothing_color: value } : null))
                          : setNewAvatar((prev) => ({ ...prev, clothing_color: value }))
                      }
                    >
                      <SelectTrigger className="text-sm sm:text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {avatarOptions.clothing_color.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-${color.value}-500`} />
                              {color.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="text-sm sm:text-base">Tilbehør</Label>
                  <Select
                    value={currentAvatar.accessory}
                    onValueChange={(value) =>
                      isEditing
                        ? setEditingAvatar((prev) => (prev ? { ...prev, accessory: value } : null))
                        : setNewAvatar((prev) => ({ ...prev, accessory: value }))
                    }
                  >
                    <SelectTrigger className="text-sm sm:text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {avatarOptions.accessory.map((accessory) => (
                        <SelectItem key={accessory.value} value={accessory.value}>
                          {accessory.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        onClick={updateAvatar}
                        disabled={updating || !currentAvatar.name.trim()}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        {updating ? "Oppdaterer..." : "Oppdater Avatar"}
                      </Button>
                      <Button onClick={cancelEditing} variant="outline" disabled={updating} className="flex-1">
                        Avbryt
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={createAvatar}
                      disabled={creating || !currentAvatar.name.trim()}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {creating ? "Oppretter..." : "Opprett Avatar"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Existing Avatars */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Familie-avatarer</CardTitle>
            <CardDescription className="text-sm sm:text-base">Administrer familiens reise-avatarer</CardDescription>
          </CardHeader>
          <CardContent>
            {avatars.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Palette className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-sm sm:text-base">Ingen avatarer opprettet ennå. Lag din første avatar ovenfor!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {avatars.map((avatar) => (
                  <div key={avatar.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="text-center mb-3">
                      <AvatarPreview avatar={avatar} size="medium" />
                    </div>
                    <h3 className="font-semibold text-center mb-2 text-sm sm:text-base truncate">{avatar.name}</h3>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p>
                        Hår: {avatarOptions.hair_color.find((c) => c.value === avatar.hair_color)?.label}{" "}
                        {avatarOptions.hair_style.find((s) => s.value === avatar.hair_style)?.label}
                      </p>
                      <p>
                        Klær: {avatarOptions.clothing_color.find((c) => c.value === avatar.clothing_color)?.label}{" "}
                        {avatarOptions.clothing.find((c) => c.value === avatar.clothing)?.label}
                      </p>
                      {avatar.accessory !== "none" && (
                        <p>Tilbehør: {avatarOptions.accessory.find((a) => a.value === avatar.accessory)?.label}</p>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEditing(avatar)}
                        className="flex-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-xs sm:text-sm"
                      >
                        Rediger
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteAvatar(avatar.id, avatar.name)}
                        className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 text-xs sm:text-sm"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Slett
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function AvatarsPage() {
  return (
    <ProtectedRoute>
      <AvatarsPageContent />
    </ProtectedRoute>
  )
}
