"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  CreditCard,
  Plus,
  Trash2,
  TrendingUp,
  PieChart,
  Calendar,
  MapPin,
  Fuel,
  Car,
  Bed,
  Utensils,
  ShoppingBag,
  Plane,
  Train,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import AvatarPreview from "@/components/avatar-preview"
import ProtectedRoute from "@/components/protected-route"

type Expense = {
  id: number
  amount: number
  currency: string
  category: string
  description: string
  location: string
  date: string
  timestamp: string
  avatar_id: number
  receipt_url?: string
  created_at: string
  avatar?: {
    id: number
    name: string
    hair_style: string
    hair_color: string
    skin_tone: string
    eye_color: string
    clothing: string
    clothing_color: string
    accessory: string
  }
}

type Avatar = {
  id: number
  name: string
  hair_style: string
  hair_color: string
  skin_tone: string
  eye_color: string
  clothing: string
  clothing_color: string
  accessory: string
}

const expenseCategories = [
  { value: "drivstoff", label: "Drivstoff", icon: Fuel, color: "bg-red-500" },
  { value: "bomavgift", label: "Bomavgift", icon: Car, color: "bg-orange-500" },
  { value: "ferge", label: "Fergebillett", icon: Train, color: "bg-blue-500" },
  { value: "hotell", label: "Hotell", icon: Bed, color: "bg-purple-500" },
  { value: "mat", label: "Mat & Drikke", icon: Utensils, color: "bg-green-500" },
  { value: "shopping", label: "Shopping", icon: ShoppingBag, color: "bg-pink-500" },
  { value: "transport", label: "Transport", icon: Plane, color: "bg-indigo-500" },
  { value: "aktivitet", label: "Aktiviteter", icon: PieChart, color: "bg-yellow-500" },
  { value: "annet", label: "Annet", icon: CreditCard, color: "bg-gray-500" },
]

const currencies = [
  { value: "NOK", label: "NOK (Norske kroner)", symbol: "kr" },
  { value: "SEK", label: "SEK (Svenska kronor)", symbol: "kr" },
  { value: "DKK", label: "DKK (Danske kroner)", symbol: "kr" },
  { value: "EUR", label: "EUR (Euro)", symbol: "€" },
  { value: "GBP", label: "GBP (Britiske pund)", symbol: "£" },
  { value: "USD", label: "USD (Amerikanske dollar)", symbol: "$" },
  { value: "MAD", label: "MAD (Marokkanske dirham)", symbol: "د.م." },
]

function ExpensesPageContent() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [avatars, setAvatars] = useState<Avatar[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newExpense, setNewExpense] = useState({
    amount: "",
    currency: "NOK",
    category: "",
    description: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    avatar_id: null as number | null,
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchExpenses()
    fetchAvatars()
  }, [])

  const fetchAvatars = async () => {
    try {
      const { data } = await supabase.from("avatars").select("*").order("created_at", { ascending: false })
      setAvatars(data || [])
    } catch (error) {
      console.error("Error fetching avatars:", error)
    }
  }

  const fetchExpenses = async () => {
    try {
      // First fetch expenses
      const { data: expensesData, error: expensesError } = await supabase
        .from("expenses")
        .select("*")
        .order("date", { ascending: false })

      if (expensesError) throw expensesError

      // Then fetch avatars separately and merge
      const { data: avatarsData, error: avatarsError } = await supabase.from("avatars").select("*")

      if (avatarsError) throw avatarsError

      // Merge the data
      const expensesWithAvatars =
        expensesData?.map((expense) => ({
          ...expense,
          avatar: expense.avatar_id ? avatarsData?.find((avatar) => avatar.id === expense.avatar_id) : undefined,
        })) || []

      setExpenses(expensesWithAvatars)
    } catch (error) {
      console.error("Error fetching expenses:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke laste kostnader",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const createExpense = async () => {
    if (!newExpense.amount || !newExpense.category) {
      toast({
        title: "Manglende informasjon",
        description: "Vennligst fyll inn beløp og kategori",
        variant: "destructive",
      })
      return
    }

    setCreating(true)
    try {
      const { data, error } = await supabase
        .from("expenses")
        .insert([
          {
            amount: Number.parseFloat(newExpense.amount),
            currency: newExpense.currency,
            category: newExpense.category,
            description: newExpense.description || null,
            location: newExpense.location || null,
            date: newExpense.date,
            avatar_id: newExpense.avatar_id,
          },
        ])
        .select()
        .single()

      if (error) throw error

      // Add avatar data to the new expense
      const avatar = newExpense.avatar_id ? avatars.find((a) => a.id === newExpense.avatar_id) : undefined
      const expenseWithAvatar = { ...data, avatar }

      setExpenses((prev) => [expenseWithAvatar, ...prev])
      setNewExpense({
        amount: "",
        currency: "NOK",
        category: "",
        description: "",
        location: "",
        date: new Date().toISOString().split("T")[0],
        avatar_id: null,
      })

      toast({
        title: "Kostnad lagt til!",
        description: `${data.amount} ${data.currency} er registrert`,
      })
    } catch (error) {
      console.error("Error creating expense:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke legge til kostnad",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const deleteExpense = async (id: number) => {
    try {
      const { error } = await supabase.from("expenses").delete().eq("id", id)
      if (error) throw error

      setExpenses((prev) => prev.filter((expense) => expense.id !== id))
      toast({
        title: "Kostnad slettet",
        description: "Kostnaden er fjernet fra oversikten",
      })
    } catch (error) {
      console.error("Error deleting expense:", error)
      toast({
        title: "Feil",
        description: "Kunne ikke slette kostnad",
        variant: "destructive",
      })
    }
  }

  const getCategoryIcon = (category: string) => {
    const cat = expenseCategories.find((c) => c.value === category)
    return cat ? cat.icon : CreditCard
  }

  const getCategoryColor = (category: string) => {
    const cat = expenseCategories.find((c) => c.value === category)
    return cat ? cat.color : "bg-gray-500"
  }

  const getCurrencySymbol = (currency: string) => {
    const curr = currencies.find((c) => c.value === currency)
    return curr ? curr.symbol : currency
  }

  const getTotalByCategory = () => {
    const totals: Record<string, number> = {}
    expenses.forEach((expense) => {
      // Convert all to NOK for simplicity (in real app, use exchange rates)
      const amount = expense.currency === "NOK" ? expense.amount : expense.amount * 1.1 // Simplified conversion
      totals[expense.category] = (totals[expense.category] || 0) + amount
    })
    return totals
  }

  const getTotalExpenses = () => {
    return expenses.reduce((total, expense) => {
      // Convert all to NOK for simplicity
      const amount = expense.currency === "NOK" ? expense.amount : expense.amount * 1.1
      return total + amount
    }, 0)
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-blue-50 p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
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

  const categoryTotals = getTotalByCategory()
  const totalExpenses = getTotalExpenses()

  return (
    <div className="bg-gradient-to-br from-green-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">💳 Reisekostnader</h1>
          <p className="text-base sm:text-lg text-gray-600 mb-4 px-2">
            Hold oversikt over alle utgifter på Oslo til Marokko-turen
          </p>
          <div className="bg-white rounded-lg p-4 shadow-lg inline-block">
            <p className="text-sm text-gray-600">Total kostnad (ca.)</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600">{totalExpenses.toLocaleString("no-NO")} kr</p>
          </div>
        </div>

        <Tabs defaultValue="add" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="add" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Legg til
            </TabsTrigger>
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Oversikt
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Historikk
            </TabsTrigger>
          </TabsList>

          {/* Add Expense Tab */}
          <TabsContent value="add">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-green-600" />
                  Legg Til Ny Kostnad
                </CardTitle>
                <CardDescription>Registrer en ny utgift fra reisen</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Beløp *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense((prev) => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      className="text-lg"
                    />
                  </div>
                  <div>
                    <Label>Valuta</Label>
                    <Select
                      value={newExpense.currency}
                      onValueChange={(value) => setNewExpense((prev) => ({ ...prev, currency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Kategori *</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                    {expenseCategories.map((category) => {
                      const Icon = category.icon
                      return (
                        <button
                          key={category.value}
                          type="button"
                          onClick={() => setNewExpense((prev) => ({ ...prev, category: category.value }))}
                          className={`p-3 border-2 rounded-lg text-center hover:bg-gray-50 transition-colors ${
                            newExpense.category === category.value ? "border-blue-500 bg-blue-50" : "border-gray-200"
                          }`}
                        >
                          <Icon className="w-6 h-6 mx-auto mb-1" />
                          <p className="text-xs font-medium">{category.label}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">Sted</Label>
                    <Input
                      id="location"
                      value={newExpense.location}
                      onChange={(e) => setNewExpense((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="Oslo, Norge"
                    />
                  </div>
                  <div>
                    <Label htmlFor="date">Dato</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newExpense.date}
                      onChange={(e) => setNewExpense((prev) => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Beskrivelse</Label>
                  <Textarea
                    id="description"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Beskrivelse av kostnaden..."
                    rows={3}
                  />
                </div>

                {avatars.length > 0 && (
                  <div>
                    <Label>Hvem betalte?</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                      {avatars.map((avatar) => (
                        <button
                          key={avatar.id}
                          type="button"
                          onClick={() => setNewExpense((prev) => ({ ...prev, avatar_id: avatar.id }))}
                          className={`p-2 border-2 rounded-lg text-center hover:bg-gray-50 transition-colors ${
                            newExpense.avatar_id === avatar.id ? "border-blue-500 bg-blue-50" : "border-gray-200"
                          }`}
                        >
                          <AvatarPreview avatar={avatar} size="small" />
                          <p className="text-xs mt-1 font-medium">{avatar.name}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  onClick={createExpense}
                  disabled={creating || !newExpense.amount || !newExpense.category}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {creating ? "Legger til..." : "Legg Til Kostnad"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid gap-6">
              {/* Category Overview */}
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-blue-600" />
                    Kostnader per Kategori
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {expenseCategories.map((category) => {
                      const total = categoryTotals[category.value] || 0
                      const Icon = category.icon
                      const percentage = totalExpenses > 0 ? (total / totalExpenses) * 100 : 0

                      return (
                        <div key={category.value} className="border rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-lg ${category.color} text-white`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-medium">{category.label}</p>
                              <p className="text-sm text-gray-600">{percentage.toFixed(1)}%</p>
                            </div>
                          </div>
                          <p className="text-lg font-bold text-green-600">{total.toLocaleString("no-NO")} kr</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Expenses */}
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle>Siste Kostnader</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {expenses.slice(0, 5).map((expense) => {
                      const Icon = getCategoryIcon(expense.category)
                      const categoryColor = getCategoryColor(expense.category)

                      return (
                        <div key={expense.id} className="flex items-center gap-3 p-3 border rounded-lg">
                          <div className={`p-2 rounded-lg ${categoryColor} text-white`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-grow">
                            <p className="font-medium">{expense.description || expense.category}</p>
                            <p className="text-sm text-gray-600">
                              {expense.location} • {new Date(expense.date).toLocaleDateString("no-NO")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">
                              {expense.amount.toLocaleString("no-NO")} {getCurrencySymbol(expense.currency)}
                            </p>
                            {expense.avatar && <p className="text-xs text-gray-600">{expense.avatar.name}</p>}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  Alle Kostnader
                </CardTitle>
                <CardDescription>Komplett oversikt over reiseutgifter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {expenses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Ingen kostnader registrert ennå</p>
                    </div>
                  ) : (
                    expenses.map((expense) => {
                      const Icon = getCategoryIcon(expense.category)
                      const categoryColor = getCategoryColor(expense.category)

                      return (
                        <div
                          key={expense.id}
                          className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className={`p-2 rounded-lg ${categoryColor} text-white`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-grow">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium">{expense.description || expense.category}</p>
                              <Badge variant="outline" className="text-xs">
                                {expenseCategories.find((c) => c.value === expense.category)?.label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              {expense.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {expense.location}
                                </span>
                              )}
                              <span>{new Date(expense.date).toLocaleDateString("no-NO")}</span>
                              {expense.avatar && <span>Betalt av {expense.avatar.name}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right">
                              <p className="font-bold">
                                {expense.amount.toLocaleString("no-NO")} {getCurrencySymbol(expense.currency)}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteExpense(expense.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default function ExpensesPage() {
  return (
    <ProtectedRoute>
      <ExpensesPageContent />
    </ProtectedRoute>
  )
}
