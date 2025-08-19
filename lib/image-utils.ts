export interface ImageConversionOptions {
  format: "jpeg" | "png" | "webp"
  quality: number // 0.1 to 1.0
  maxWidth?: number
  maxHeight?: number
}

export class ImageConverter {
  static async convertImage(
    file: File,
    options: ImageConversionOptions,
  ): Promise<{ file: File; originalSize: number; newSize: number }> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      if (!ctx) {
        reject(new Error("Canvas context not supported"))
        return
      }

      img.onload = () => {
        try {
          // Calculate new dimensions while maintaining aspect ratio
          let { width, height } = img
          const maxWidth = options.maxWidth || 1920
          const maxHeight = options.maxHeight || 1080

          if (width > maxWidth || height > maxHeight) {
            const aspectRatio = width / height

            if (width > height) {
              width = maxWidth
              height = width / aspectRatio
            } else {
              height = maxHeight
              width = height * aspectRatio
            }
          }

          // Set canvas dimensions
          canvas.width = width
          canvas.height = height

          // Draw and convert image
          ctx.drawImage(img, 0, 0, width, height)

          // Convert to blob
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Image conversion failed"))
                return
              }

              // Create new file with converted blob
              const fileExtension = options.format === "jpeg" ? "jpg" : options.format
              const originalName = file.name.split(".")[0]
              const newFileName = `${originalName}_optimized.${fileExtension}`

              const convertedFile = new File([blob], newFileName, {
                type: `image/${options.format}`,
                lastModified: Date.now(),
              })

              resolve({
                file: convertedFile,
                originalSize: file.size,
                newSize: blob.size,
              })
            },
            `image/${options.format}`,
            options.quality,
          )
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => {
        reject(new Error("Failed to load image"))
      }

      // Load the image
      const reader = new FileReader()
      reader.onload = (e) => {
        img.src = e.target?.result as string
      }
      reader.onerror = () => {
        reject(new Error("Failed to read file"))
      }
      reader.readAsDataURL(file)
    })
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  static getSupportedFormats(): Array<{ value: "jpeg" | "png" | "webp"; label: string; description: string }> {
    const canvas = document.createElement("canvas")
    const formats: Array<{ value: "jpeg" | "png" | "webp"; label: string; description: string }> = [
      { value: "jpeg" as const, label: "JPEG", description: "Beste for fotografier (mindre filstørrelse)" },
      { value: "png" as const, label: "PNG", description: "Beste for grafikk med transparens" },
    ]

    // Check WebP support
    if (canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0) {
      formats.push({
        value: "webp" as const,
        label: "WebP",
        description: "Moderne format med best komprimering",
      })
    }

    return formats
  }
}
