"use client"

interface AvatarPreviewProps {
  avatar: {
    hair_style: string
    hair_color: string
    skin_tone: string
    eye_color: string
    clothing: string
    clothing_color: string
    accessory: string
  }
  size?: "small" | "medium" | "large"
}

const sizeClasses = {
  small: "w-12 h-12",
  medium: "w-20 h-20",
  large: "w-32 h-32",
}

const colorMap: Record<string, string> = {
  // Hair colors
  black: "#2D2D2D",
  brown: "#8B4513",
  blonde: "#F4D03F",
  red: "#CD853F",
  gray: "#A9A9A9",
  blue: "#4A90E2",
  pink: "#FF69B4",
  green: "#32CD32",

  // Clothing colors
  white: "#FFFFFF",
  yellow: "#FFD700",
  purple: "#9B59B6",
}

export default function AvatarPreview({ avatar, size = "medium" }: AvatarPreviewProps) {
  const getColor = (color: string) => colorMap[color] || `var(--${color})`

  const skinToneColors = {
    light: "#FDBCB4",
    medium: "#E08E79",
    dark: "#8D5524",
    tan: "#D2B48C",
  }

  return (
    <div className={`${sizeClasses[size]} mx-auto relative`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Face */}
        <circle
          cx="50"
          cy="45"
          r="25"
          fill={skinToneColors[avatar.skin_tone as keyof typeof skinToneColors]}
          stroke="#000"
          strokeWidth="1"
        />

        {/* Hair */}
        {avatar.hair_style !== "bald" && (
          <>
            {avatar.hair_style === "short" && (
              <path
                d="M 25 35 Q 50 15 75 35 Q 75 25 50 20 Q 25 25 25 35"
                fill={getColor(avatar.hair_color)}
                stroke="#000"
                strokeWidth="1"
              />
            )}
            {avatar.hair_style === "long" && (
              <path
                d="M 25 35 Q 50 15 75 35 Q 80 50 75 65 Q 50 20 25 65 Q 20 50 25 35"
                fill={getColor(avatar.hair_color)}
                stroke="#000"
                strokeWidth="1"
              />
            )}
            {avatar.hair_style === "curly" && (
              <>
                <circle cx="35" cy="30" r="8" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
                <circle cx="50" cy="25" r="8" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
                <circle cx="65" cy="30" r="8" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
              </>
            )}
            {avatar.hair_style === "pigtails" && (
              <>
                <circle cx="30" cy="35" r="6" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
                <circle cx="70" cy="35" r="6" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
                <path d="M 35 30 Q 50 20 65 30" fill={getColor(avatar.hair_color)} stroke="#000" strokeWidth="1" />
              </>
            )}
            {avatar.hair_style === "ponytail" && (
              <>
                <path
                  d="M 25 35 Q 50 15 75 35 Q 75 25 50 20 Q 25 25 25 35"
                  fill={getColor(avatar.hair_color)}
                  stroke="#000"
                  strokeWidth="1"
                />
                <ellipse
                  cx="75"
                  cy="40"
                  rx="4"
                  ry="12"
                  fill={getColor(avatar.hair_color)}
                  stroke="#000"
                  strokeWidth="1"
                />
              </>
            )}
            {avatar.hair_style === "buzz" && (
              <path
                d="M 30 35 Q 50 25 70 35 Q 70 30 50 25 Q 30 30 30 35"
                fill={getColor(avatar.hair_color)}
                stroke="#000"
                strokeWidth="1"
              />
            )}
          </>
        )}

        {/* Eyes */}
        <circle cx="42" cy="42" r="3" fill="white" stroke="#000" strokeWidth="1" />
        <circle cx="58" cy="42" r="3" fill="white" stroke="#000" strokeWidth="1" />
        <circle cx="42" cy="42" r="2" fill={getColor(avatar.eye_color)} />
        <circle cx="58" cy="42" r="2" fill={getColor(avatar.eye_color)} />

        {/* Nose */}
        <line x1="50" y1="45" x2="50" y2="48" stroke="#000" strokeWidth="1" />

        {/* Mouth */}
        <path d="M 45 52 Q 50 55 55 52" stroke="#000" strokeWidth="1.5" fill="none" />

        {/* Body/Clothing */}
        <rect
          x="35"
          y="65"
          width="30"
          height="25"
          fill={getColor(avatar.clothing_color)}
          stroke="#000"
          strokeWidth="1"
          rx="5"
        />

        {/* Clothing details */}
        {avatar.clothing === "hoodie" && <path d="M 35 70 Q 50 65 65 70" stroke="#000" strokeWidth="1" fill="none" />}
        {avatar.clothing === "dress" && (
          <path
            d="M 35 80 Q 50 85 65 80 L 70 90 L 30 90 Z"
            fill={getColor(avatar.clothing_color)}
            stroke="#000"
            strokeWidth="1"
          />
        )}

        {/* Accessories */}
        {avatar.accessory === "glasses" && (
          <>
            <circle cx="42" cy="42" r="6" fill="none" stroke="#000" strokeWidth="2" />
            <circle cx="58" cy="42" r="6" fill="none" stroke="#000" strokeWidth="2" />
            <line x1="48" y1="42" x2="52" y2="42" stroke="#000" strokeWidth="2" />
          </>
        )}
        {avatar.accessory === "sunglasses" && (
          <>
            <circle cx="42" cy="42" r="6" fill="#333" stroke="#000" strokeWidth="2" />
            <circle cx="58" cy="42" r="6" fill="#333" stroke="#000" strokeWidth="2" />
            <line x1="48" y1="42" x2="52" y2="42" stroke="#000" strokeWidth="2" />
          </>
        )}
        {avatar.accessory === "cap" && (
          <path d="M 25 30 Q 50 10 75 30 L 80 25 L 20 25 Z" fill="#FF0000" stroke="#000" strokeWidth="1" />
        )}
        {avatar.accessory === "bow" && avatar.hair_style === "pigtails" && (
          <path d="M 45 25 L 55 25 L 52 30 L 48 30 Z" fill="#FF69B4" stroke="#000" strokeWidth="1" />
        )}
      </svg>
    </div>
  )
}
