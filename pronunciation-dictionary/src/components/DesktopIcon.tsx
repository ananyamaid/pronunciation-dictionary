'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { ContextMenu } from './ContextMenu'
import type { Name } from '@/types/database'

interface DesktopIconProps {
  name: Name
  initialPosition?: { x: number; y: number }
  onPositionChange?: (id: string, position: { x: number; y: number }) => void
  onDelete?: (id: string) => void
  isSelected?: boolean
  onSelect?: (id: string) => void
}

// Default speaker icon as fallback
function SpeakerIcon({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-md"
    >
      <rect x="8" y="18" width="16" height="28" rx="1" fill="#808080" />
      <rect x="10" y="20" width="12" height="24" rx="1" fill="#C0C0C0" />
      <path d="M24 18L40 8V56L24 46V18Z" fill="#808080" />
      <path d="M26 20L38 12V52L26 44V20Z" fill="#FFD700" />
      <path d="M28 22L36 16V48L28 42V22Z" fill="#FFA500" />
      {isPlaying && (
        <>
          <path
            d="M46 24C49 27 51 30 51 32C51 34 49 37 46 40"
            stroke="#0055E5"
            strokeWidth="3"
            strokeLinecap="round"
            className="animate-pulse"
          />
          <path
            d="M52 18C56 23 58 27 58 32C58 37 56 41 52 46"
            stroke="#0055E5"
            strokeWidth="3"
            strokeLinecap="round"
            className="animate-pulse"
            style={{ animationDelay: '0.1s' }}
          />
        </>
      )}
    </svg>
  )
}

export function DesktopIcon({
  name,
  initialPosition,
  onPositionChange,
  onDelete,
  isSelected = false,
  onSelect
}: DesktopIconProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(initialPosition || { x: 0, y: 0 })
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const iconRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const clickTimer = useRef<NodeJS.Timeout | null>(null)
  const clickCount = useRef(0)

  useEffect(() => {
    audioRef.current = new Audio(name.audio_url)
    audioRef.current.addEventListener('ended', () => setIsPlaying(false))

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', () => setIsPlaying(false))
      }
    }
  }, [name.audio_url])

  const playAudio = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
        setIsPlaying(false)
      } else {
        audioRef.current.play()
        setIsPlaying(true)
      }
    }
  }, [isPlaying])

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    clickCount.current += 1

    if (clickCount.current === 1) {
      // Single click - select
      clickTimer.current = setTimeout(() => {
        if (clickCount.current === 1) {
          onSelect?.(name.id)
        }
        clickCount.current = 0
      }, 250)
    } else if (clickCount.current === 2) {
      // Double click - play
      if (clickTimer.current) {
        clearTimeout(clickTimer.current)
      }
      clickCount.current = 0
      playAudio()
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    onSelect?.(name.id)
    setContextMenu({ x: e.clientX, y: e.clientY })
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return // Only left click
    e.preventDefault()

    // Store the offset from where we clicked to the icon's current position
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }

    setIsDragging(true)
    onSelect?.(name.id)
  }

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate new position based on cursor minus the initial offset
      const newX = e.clientX - dragOffset.current.x
      const newY = e.clientY - dragOffset.current.y

      // Constrain to desktop area
      const constrainedX = Math.max(0, Math.min(newX, window.innerWidth - 120))
      const constrainedY = Math.max(0, Math.min(newY, window.innerHeight - 180))

      setPosition({ x: constrainedX, y: constrainedY })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      onPositionChange?.(name.id, position)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, name.id, onPositionChange, position])

  const style: React.CSSProperties = initialPosition ? {
    position: 'absolute',
    left: position.x,
    top: position.y,
    cursor: isDragging ? 'grabbing' : 'grab',
    zIndex: isDragging ? 50 : isSelected ? 10 : 1,
  } : {}

  return (
    <>
      <div
        ref={iconRef}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseDown={initialPosition ? handleMouseDown : undefined}
        className={`desktop-icon flex flex-col items-center w-[120px] p-3 rounded focus:outline-none ${
          isSelected ? 'selected' : ''
        } ${isDragging ? 'opacity-80' : ''}`}
        style={style}
      >
        {/* Icon */}
        <div className={`relative ${isPlaying ? 'icon-playing' : ''}`}>
          {name.icon_url ? (
            <div className="relative">
              <Image
                src={name.icon_url}
                alt={name.name}
                width={64}
                height={64}
                className="drop-shadow-lg"
                style={{ imageRendering: 'pixelated' }}
                draggable={false}
              />
              {isPlaying && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
                </div>
              )}
            </div>
          ) : (
            <SpeakerIcon isPlaying={isPlaying} />
          )}
        </div>

        {/* Name label */}
        <span
          className={`icon-label mt-2 px-2 py-0.5 text-sm text-center leading-tight max-w-full break-words font-bold ${
            isSelected ? 'bg-[#0055E5] text-white' : 'text-white'
          }`}
          style={{
            textShadow: isSelected ? 'none' : '1px 1px 2px rgba(0,0,0,0.9)',
          }}
        >
          {name.name}
        </span>

        {/* Phonetic spelling */}
        {name.phonetic_spelling && (
          <span
            className="text-xs text-white/90 mt-0.5"
            style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.9)' }}
          >
            /{name.phonetic_spelling}/
          </span>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            { label: '▶ Play', onClick: playAudio },
            { label: '', onClick: () => {}, divider: true },
            {
              label: '🗑 Delete',
              onClick: () => onDelete?.(name.id),
              disabled: !onDelete
            },
          ]}
        />
      )}
    </>
  )
}
