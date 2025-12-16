'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

interface TaskbarProps {
  onAddName: () => void
  searchQuery: string
  onSearchChange: (query: string) => void
}

export function Taskbar({ onAddName, searchQuery = '', onSearchChange }: TaskbarProps) {
  const [time, setTime] = useState<string>('')
  const [startMenuOpen, setStartMenuOpen] = useState(false)
  const [searchExpanded, setSearchExpanded] = useState(false)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      {/* Start Menu */}
      {startMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setStartMenuOpen(false)}
          />
          <div
            className="fixed bottom-[56px] left-0 w-[320px] z-50 bg-white border-2 border-[#0055E5] rounded-tr-lg shadow-xl"
            style={{
              background: 'linear-gradient(180deg, #3B7DED 0%, #3B7DED 60px, #D6DFF7 60px, #FFFFFF 100%)',
            }}
          >
            {/* User area */}
            <div className="p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-md bg-[#C0C0C0] border-2 border-white flex items-center justify-center shadow-md">
                <svg width="36" height="36" viewBox="0 0 32 32" fill="#808080">
                  <circle cx="16" cy="10" r="6" />
                  <path d="M4 28C4 20 10 16 16 16C22 16 28 20 28 28" />
                </svg>
              </div>
              <span className="text-white font-bold text-xl drop-shadow-md">Guest</span>
            </div>

            {/* Divider */}
            <div className="h-[2px] bg-[#0055E5] mx-1" />

            {/* Menu items */}
            <div className="bg-white py-3">
              <button
                onClick={() => {
                  setStartMenuOpen(false)
                  onAddName()
                }}
                className="w-full px-5 py-3 flex items-center gap-4 hover:bg-[#0055E5] hover:text-white text-left transition-colors"
              >
                <Image
                  src="/img-4.png"
                  alt="Add Name"
                  width={32}
                  height={32}
                  style={{ imageRendering: 'pixelated' }}
                />
                <span className="font-semibold text-base">Add Your Name</span>
              </button>

              <div className="h-[1px] bg-gray-300 mx-5 my-2" />

              <button
                className="w-full px-5 py-3 flex items-center gap-4 hover:bg-[#0055E5] hover:text-white text-left opacity-50 cursor-not-allowed transition-colors"
                disabled
              >
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="12" fill="#C0C0C0" stroke="#808080" strokeWidth="2" />
                  <path d="M16 8V16L20 19" stroke="#808080" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="text-base">Recent Names</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Taskbar - Taller */}
      <div
        className="fixed bottom-0 left-0 right-0 h-[56px] z-50 flex items-center"
        style={{
          background: 'linear-gradient(180deg, #245EDC 0%, #3C8CF4 9%, #1B5DD8 18%, #1B58D0 92%, #1542A8 100%)',
        }}
      >
        {/* Start Button - Bigger */}
        <button
          onClick={() => setStartMenuOpen(!startMenuOpen)}
          className="start-button h-[48px] px-2 sm:px-4 flex items-center gap-2 sm:gap-3 text-white font-bold ml-[2px] italic text-base sm:text-lg"
          style={{
            textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
          }}
        >
          <div
            className="relative flex-shrink-0"
            style={{
              filter: 'drop-shadow(0 0 3px rgba(255, 127, 80, 0.5)) drop-shadow(0 0 6px rgba(255, 99, 71, 0.3))',
            }}
          >
            <Image
              src="/claude.png"
              alt="Start"
              width={24}
              height={24}
              className="w-5 h-5 sm:w-6 sm:h-6"
            />
          </div>
          start
        </button>

        {/* Search Bar - Collapsible on mobile */}
        <div className="flex items-center ml-2 sm:ml-3 pl-2 sm:pl-3 border-l border-[#1B58D0]">
          {/* Mobile: Search icon button */}
          <button
            onClick={() => setSearchExpanded(!searchExpanded)}
            className="sm:hidden p-2 text-white hover:bg-white/20 rounded"
          >
            🔍
          </button>

          {/* Mobile: Expanded search overlay */}
          {searchExpanded && (
            <div className="sm:hidden fixed left-0 right-0 bottom-[56px] bg-[#1B58D0] p-2 z-50">
              <div className="flex items-center bg-white rounded-sm overflow-hidden">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search names..."
                  className="flex-1 px-3 py-2 text-sm text-black outline-none"
                  autoFocus
                />
                <button
                  onClick={() => {
                    onSearchChange('')
                    setSearchExpanded(false)
                  }}
                  className="px-3 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Desktop: Always visible search bar */}
          <div className="hidden sm:flex items-center bg-white rounded-sm overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search names..."
              className="w-[180px] px-3 py-1.5 text-sm text-black outline-none"
            />
            {searchQuery ? (
              <button
                onClick={() => onSearchChange('')}
                className="px-2 py-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              >
                ✕
              </button>
            ) : (
              <span className="px-2 py-1.5 text-gray-400">🔍</span>
            )}
          </div>
        </div>

        {/* Quick Launch - Add Name */}
        <div className="hidden sm:flex items-center ml-2 pl-2 border-l border-[#1B58D0]">
          <button
            onClick={onAddName}
            className="p-2 hover:bg-white/20 rounded"
            title="Add Your Name"
          >
            <Image
              src="/img-4.png"
              alt="Add Name"
              width={32}
              height={32}
              style={{ imageRendering: 'pixelated' }}
            />
          </button>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* System Tray */}
        <div
          className="h-full px-2 sm:px-4 flex items-center gap-2 sm:gap-3 text-white text-sm"
          style={{
            background: 'linear-gradient(180deg, #0F8AEE 0%, #1B8DEF 10%, #1B8DEF 90%, #0A68B4 100%)',
            borderLeft: '1px solid #1542A8',
          }}
        >
          {/* Volume icon - hidden on mobile */}
          <svg className="hidden sm:block" width="20" height="20" viewBox="0 0 16 16" fill="white">
            <rect x="2" y="5" width="3" height="6" />
            <path d="M5 5L10 2V14L5 11V5Z" />
            <path d="M11 5C12 6 12.5 7 12.5 8C12.5 9 12 10 11 11" stroke="white" strokeWidth="1.5" fill="none" />
          </svg>
          <span className="text-sm sm:text-base font-semibold">{time}</span>
        </div>
      </div>
    </>
  )
}
