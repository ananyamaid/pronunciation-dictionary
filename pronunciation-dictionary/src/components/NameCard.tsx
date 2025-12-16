'use client'

import { useState, useRef, useEffect } from 'react'
import type { Name } from '@/types/database'

interface NameCardProps {
  name: Name
  style?: React.CSSProperties
}

export function NameCard({ name, style }: NameCardProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    audioRef.current = new Audio(name.audio_url)
    audioRef.current.addEventListener('ended', () => setIsPlaying(false))

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', () => setIsPlaying(false))
      }
    }
  }, [name.audio_url])

  const playAudio = () => {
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
  }

  return (
    <button
      onClick={playAudio}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        name-card group relative
        px-6 py-4
        bg-white
        border-2 border-black
        rounded-none
        cursor-pointer
        transition-all duration-150
        hover:bg-[#FFFF00]
        active:translate-x-[4px] active:translate-y-[4px]
        active:shadow-none
        ${isPlaying ? 'bg-[#00FF00] animate-pulse-fast' : ''}
      `}
      style={{
        boxShadow: '4px 4px 0px #000',
        ...style,
      }}
    >
      <div className="flex flex-col items-start gap-1">
        <span
          className={`
            text-3xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight
            transition-transform duration-150
            ${isHovered ? 'skew-x-[-2deg]' : ''}
          `}
        >
          {name.name}
        </span>
        {name.phonetic_spelling && (
          <span className="text-sm md:text-base font-mono text-gray-600 lowercase">
            /{name.phonetic_spelling}/
          </span>
        )}
      </div>

      {/* Play indicator */}
      <div
        className={`
          absolute -top-2 -right-2
          w-8 h-8
          bg-black text-white
          rounded-full
          flex items-center justify-center
          text-xs font-bold
          transition-transform duration-150
          ${isHovered || isPlaying ? 'scale-100' : 'scale-0'}
        `}
      >
        {isPlaying ? '◼' : '▶'}
      </div>

      {/* Submitted by */}
      {name.submitted_by && (
        <span className="absolute bottom-1 right-2 text-[10px] text-gray-400 font-mono">
          by {name.submitted_by}
        </span>
      )}
    </button>
  )
}
