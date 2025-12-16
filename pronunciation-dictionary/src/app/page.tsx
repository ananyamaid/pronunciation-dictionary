'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import confetti from 'canvas-confetti'
import { DesktopIcon } from '@/components/DesktopIcon'
import { Taskbar } from '@/components/Taskbar'
import { SubmitNameModal } from '@/components/SubmitNameModal'
import { StickyNote } from '@/components/StickyNote'
import type { Name } from '@/types/database'

const MARQUEE_TEXT = "welcome to the unique name club ✦ record the pronunciation for everyone to hear ✦ "

// Generate initial positions for icons in a grid
function generateInitialPositions(count: number): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {}
  const startX = 20
  const startY = 130
  const iconWidth = 130
  const iconHeight = 110
  const cols = Math.floor((window.innerWidth - 300) / iconWidth) || 4

  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    positions[`pos-${i}`] = {
      x: startX + col * iconWidth,
      y: startY + row * iconHeight,
    }
  }
  return positions
}

export default function Home() {
  const [names, setNames] = useState<Name[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [iconPositions, setIconPositions] = useState<Record<string, { x: number; y: number }>>({})
  const [recycleBinPos, setRecycleBinPos] = useState<{ x: number; y: number } | null>(null)
  const [isDraggingBin, setIsDraggingBin] = useState(false)
  const binDragOffset = useRef({ x: 0, y: 0 })
  const [memeModalOpen, setMemeModalOpen] = useState(false)
  const [currentMeme, setCurrentMeme] = useState('/meme1.jpg')
  const binClickCount = useRef(0)
  const binClickTimer = useRef<NodeJS.Timeout | null>(null)
  const [nameCount, setNameCount] = useState(0)

  const fetchNames = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)

      const res = await fetch(`/api/names?${params}`)
      if (res.ok) {
        const data = await res.json()
        setNames(data)

        // Initialize positions for new names
        setIconPositions((prev) => {
          const newPositions = { ...prev }
          const startX = 20
          const startY = 130
          const iconWidth = 130
          const iconHeight = 110
          const cols = Math.floor((window.innerWidth - 300) / iconWidth) || 4

          data.forEach((name: Name, index: number) => {
            if (!newPositions[name.id]) {
              const col = (index + 1) % cols // +1 to account for Add Name icon
              const row = Math.floor((index + 1) / cols)
              newPositions[name.id] = {
                x: startX + col * iconWidth,
                y: startY + row * iconHeight,
              }
            }
          })
          return newPositions
        })
      }
    } catch (err) {
      console.error('Failed to fetch names:', err)
    } finally {
      setIsLoading(false)
    }
  }, [searchQuery])

  const fetchCount = useCallback(async () => {
    try {
      const res = await fetch('/api/names/count')
      if (res.ok) {
        const { count } = await res.json()
        setNameCount(count)
      }
    } catch (err) {
      console.error('Failed to fetch count:', err)
    }
  }, [])

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchNames()
      fetchCount()
    }, 300)

    return () => clearTimeout(debounce)
  }, [fetchNames, fetchCount])

  const handlePositionChange = (id: string, position: { x: number; y: number }) => {
    setIconPositions((prev) => ({ ...prev, [id]: position }))
  }

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFD700', '#FF69B4', '#00FF00', '#0055E5', '#FF6B6B'],
    })
  }

  const handleSubmitSuccess = () => {
    fetchNames()
    fetchCount()
    triggerConfetti()
  }

  const handleDesktopClick = (e: React.MouseEvent) => {
    // Deselect when clicking on empty desktop area
    if (e.target === e.currentTarget) {
      setSelectedId(null)
    }
  }

  // Recycle Bin drag handlers
  const handleBinMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    const currentPos = recycleBinPos || { x: 20, y: window.innerHeight - 56 - 120 }
    binDragOffset.current = {
      x: e.clientX - currentPos.x,
      y: e.clientY - currentPos.y,
    }
    setIsDraggingBin(true)
  }

  // Recycle Bin double-click handler (easter egg)
  const handleBinClick = (e: React.MouseEvent) => {
    e.preventDefault()
    binClickCount.current += 1

    if (binClickCount.current === 1) {
      binClickTimer.current = setTimeout(() => {
        binClickCount.current = 0
      }, 300)
    } else if (binClickCount.current === 2) {
      if (binClickTimer.current) {
        clearTimeout(binClickTimer.current)
      }
      binClickCount.current = 0
      // Pick a random meme
      const memes = ['/meme.jpg', '/meme2.jpg', '/meme3.jpg', '/meme4.jpg', '/meme5.jpg']
      setCurrentMeme(memes[Math.floor(Math.random() * memes.length)])
      setMemeModalOpen(true)
    }
  }

  useEffect(() => {
    if (!isDraggingBin) return

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - binDragOffset.current.x
      const newY = e.clientY - binDragOffset.current.y
      const constrainedX = Math.max(0, Math.min(newX, window.innerWidth - 120))
      const constrainedY = Math.max(0, Math.min(newY, window.innerHeight - 180))
      setRecycleBinPos({ x: constrainedX, y: constrainedY })
    }

    const handleMouseUp = () => {
      setIsDraggingBin(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDraggingBin])

  return (
    <div
      className="h-screen w-screen overflow-hidden relative"
      style={{
        backgroundImage: 'url(/bliss.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Seamless Marquee Banner */}
      <div className="absolute top-0 left-0 right-0 bg-[#0055E5] text-white py-2 overflow-hidden z-10">
        <div className="marquee-container" style={{ fontFamily: "'PP Mondwest', cursive" }}>
          <span className="text-base px-4">{MARQUEE_TEXT}{MARQUEE_TEXT}{MARQUEE_TEXT}{MARQUEE_TEXT}</span>
          <span className="text-base px-4">{MARQUEE_TEXT}{MARQUEE_TEXT}{MARQUEE_TEXT}{MARQUEE_TEXT}</span>
        </div>
      </div>

      {/* Visitor Counter - Top Right */}
      <div
        className="absolute top-14 right-4 z-10 bg-[#ECE9D8] px-4 py-2 rounded border-2 border-[#919B9C] text-sm font-semibold"
        style={{ boxShadow: '1px 1px 3px rgba(0,0,0,0.1)' }}
      >
        🎤 {nameCount} name{nameCount !== 1 ? 's' : ''} recorded
      </div>

      {/* Desktop Area */}
      <div
        className="absolute top-12 left-0 right-0 bottom-[56px] overflow-hidden p-4"
        onClick={handleDesktopClick}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div
              className="bg-[#ECE9D8] border-2 border-[#919B9C] px-8 py-5 text-base"
              style={{ boxShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}
            >
              Loading names...
            </div>
          </div>
        ) : (
          <div className="relative w-full h-full">
            {/* Add Name Icon */}
            <div
              className="desktop-icon flex flex-col items-center w-[120px] p-3 rounded absolute cursor-pointer"
              style={{ left: 20, top: 2 }}
              onClick={() => setIsModalOpen(true)}
            >
              <Image
                src="/img-4.png"
                alt="Add Name"
                width={64}
                height={64}
                className="drop-shadow-lg"
                style={{ imageRendering: 'pixelated' }}
                draggable={false}
              />
              <span
                className="icon-label mt-2 px-2 py-0.5 text-sm text-center text-white font-bold"
                style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.9)' }}
              >
                Add Name
              </span>
            </div>

            {/* Name Icons */}
            {names.map((name, index) => (
              <DesktopIcon
                key={name.id}
                name={name}
                initialPosition={iconPositions[name.id] || { x: 20 + ((index + 2) % 5) * 130, y: 130 + Math.floor((index + 2) / 5) * 110 }}
                onPositionChange={handlePositionChange}
                isSelected={selectedId === name.id}
                onSelect={setSelectedId}
              />
            ))}

            {/* Recycle Bin - Draggable */}
            <div
              className={`desktop-icon flex flex-col items-center w-[120px] p-3 rounded absolute ${isDraggingBin ? 'opacity-80' : ''}`}
              style={{
                left: recycleBinPos?.x ?? 20,
                top: recycleBinPos?.y ?? undefined,
                bottom: recycleBinPos ? undefined : 20,
                cursor: isDraggingBin ? 'grabbing' : 'grab',
                zIndex: isDraggingBin ? 50 : 1,
              }}
              onMouseDown={handleBinMouseDown}
              onClick={handleBinClick}
            >
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="drop-shadow-lg">
                <ellipse cx="32" cy="56" rx="20" ry="4" fill="rgba(0,0,0,0.2)" />
                <path d="M16 16H48L44 56H20L16 16Z" fill="#C0C0C0" />
                <path d="M16 16H48L46 20H18L16 16Z" fill="#E0E0E0" />
                <rect x="12" y="12" width="40" height="6" rx="1" fill="#808080" />
                <rect x="26" y="8" width="12" height="6" fill="#808080" />
                <path d="M24 24V48M32 24V48M40 24V48" stroke="#808080" strokeWidth="2" />
              </svg>
              <span
                className="icon-label mt-2 px-2 py-0.5 text-sm text-center text-white font-bold"
                style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.9)' }}
              >
                Recycle Bin
              </span>
            </div>

            {/* Empty state message */}
            {names.length === 0 && !searchQuery && (
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
              >
                <p
                  className="text-white text-lg font-semibold"
                  style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.9)' }}
                >
                  No names yet. Double-click &quot;Add Name&quot; to be the first!
                </p>
              </div>
            )}

            {names.length === 0 && searchQuery && (
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
              >
                <p
                  className="text-white text-lg font-semibold"
                  style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.9)' }}
                >
                  No names found for &quot;{searchQuery}&quot;
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sticky Note */}
      <StickyNote />

      {/* Taskbar */}
      <Taskbar
        onAddName={() => setIsModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Submit Modal */}
      <SubmitNameModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitSuccess={handleSubmitSuccess}
      />

      {/* Meme Modal (Easter Egg) */}
      {memeModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-[60]"
            onClick={() => setMemeModalOpen(false)}
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] xp-window"
            style={{ minWidth: 320 }}
          >
            {/* Title Bar */}
            <div className="xp-titlebar flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 64 64" fill="none">
                  <path d="M16 16H48L44 56H20L16 16Z" fill="#C0C0C0" />
                  <rect x="12" y="12" width="40" height="6" rx="1" fill="#808080" />
                </svg>
                <span className="text-white text-sm font-bold">mood.exe</span>
              </div>
              <button
                onClick={() => setMemeModalOpen(false)}
                className="w-[21px] h-[21px] bg-[#E81123] hover:bg-[#F1707A] text-white text-xs font-bold flex items-center justify-center rounded-sm"
                style={{
                  background: 'linear-gradient(180deg, #E87A7A 0%, #D63C3C 50%, #C42B2B 100%)',
                  border: '1px solid #933',
                }}
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="bg-[#ECE9D8] p-3">
              <Image
                src={currentMeme}
                alt="mood"
                width={400}
                height={300}
                className="border border-gray-400"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
              <div className="mt-2 text-center">
                <span className="text-xs text-gray-600">you found me :)</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* CRT Scanline & Vignette Overlay */}
      <div className="crt-overlay" />
    </div>
  )
}
