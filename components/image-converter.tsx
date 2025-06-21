"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { ImageConverter, type ImageConversionOptions } from "@/lib/image-utils"
import { Settings, Zap, FileImage, Loader2 } from "lucide-react"
import Image from "next/image"

interface ImageConverterProps {
  originalFile: File
  onConversionComplete: (convertedFile: File, stats: { originalSize: number; newSize: number }) => void
  onCancel: () => void
}

export default function ImageConverterComponent({ originalFile, onConversionComplete, onCancel }: ImageConverterProps) {
  const [converting, setConverting] = useState(false)
  const [options, setOptions] = useState<ImageConversionOptions>({
    format: "jpeg",
    quality: 0.8,
    maxWidth: 1920,
    maxHeight: 1080,
  })
  const [preview, setPreview] = useState<string>("")

  useState(() => {
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(originalFile)
  }, [originalFile])

  const handleConvert = async () => {
    try {
      setConverting(true)
      const result = await ImageConverter.convertImage(originalFile, options)
      onConversionComplete(result.file, {
        originalSize: result.originalSize,
        newSize: result.newSize,
      })
    } catch (error) {
      console.error("Conversion failed:", error)
    } finally {
      setConverting(false)
    }
  }

  const supportedFormats = ImageConverter.getSupportedFormats()
  const estimatedSavings = Math.round((1 - options.quality) * 100)

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Optimaliser Bilde
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Image Preview */}
        <div className="text-center">
          <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100 mb-2">
            <Image src={preview || "/placeholder.svg"} alt="Bildeforhåndsvisning" fill className="object-cover" />
          </div>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
            <Badge variant="outline">
              <FileImage className="w-3 h-3 mr-1" />
              {originalFile.name}
            </Badge>
            <Badge variant="outline">{ImageConverter.formatFileSize(originalFile.size)}</Badge>
          </div>
        </div>

        {/* Format Selection */}
        <div>
          <Label className="text-sm font-semibold">Bildeformat</Label>
          <Select
            value={options.format}
            onValueChange={(value: "jpeg" | "png" | "webp") => setOptions((prev) => ({ ...prev, format: value }))}
          >
            <SelectTrigger className="w-full mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {supportedFormats.map((format) => (
                <SelectItem key={format.value} value={format.value}>
                  <div>
                    <div className="font-medium">{format.label}</div>
                    <div className="text-xs text-gray-500">{format.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Quality Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <Label className="text-sm font-semibold">Bildekvalitet</Label>
            <Badge variant="secondary">{Math.round(options.quality * 100)}%</Badge>
          </div>
          <Slider
            value={[options.quality]}
            onValueChange={([value]) => setOptions((prev) => ({ ...prev, quality: value }))}
            min={0.1}
            max={1.0}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Mindre størrelse</span>
            <span>Høyere kvalitet</span>
          </div>
        </div>

        {/* Size Limits */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold">Maks bredde (px)</Label>
            <Select
              value={options.maxWidth?.toString()}
              onValueChange={(value) => setOptions((prev) => ({ ...prev, maxWidth: Number.parseInt(value) }))}
            >
              <SelectTrigger className="w-full mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1280">1280px (HD)</SelectItem>
                <SelectItem value="1920">1920px (Full HD)</SelectItem>
                <SelectItem value="2560">2560px (2K)</SelectItem>
                <SelectItem value="3840">3840px (4K)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm font-semibold">Maks høyde (px)</Label>
            <Select
              value={options.maxHeight?.toString()}
              onValueChange={(value) => setOptions((prev) => ({ ...prev, maxHeight: Number.parseInt(value) }))}
            >
              <SelectTrigger className="w-full mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="720">720px (HD)</SelectItem>
                <SelectItem value="1080">1080px (Full HD)</SelectItem>
                <SelectItem value="1440">1440px (2K)</SelectItem>
                <SelectItem value="2160">2160px (4K)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Estimated Savings */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-green-600" />
            <span className="text-sm font-semibold text-green-800">Estimert optimalisering</span>
          </div>
          <div className="text-sm text-green-700">
            <p>• Redusert kvalitet kan spare opptil {estimatedSavings}% av filstørrelsen</p>
            <p>• {options.format.toUpperCase()}-format er optimalt for denne typen bilde</p>
            <p>• Størrelsesbegrensning sikrer rask lasting på mobil</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button onClick={handleConvert} disabled={converting} className="flex-1 bg-green-600 hover:bg-green-700">
            {converting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
            {converting ? "Optimaliserer..." : "Optimaliser Bilde"}
          </Button>
          <Button variant="outline" onClick={onCancel} disabled={converting}>
            Avbryt
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
