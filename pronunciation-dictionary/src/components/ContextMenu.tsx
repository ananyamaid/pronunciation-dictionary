'use client'

import { useEffect, useRef } from 'react'

interface ContextMenuItem {
  label: string
  onClick: () => void
  disabled?: boolean
  divider?: boolean
}

interface ContextMenuProps {
  x: number
  y: number
  items: ContextMenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  // Adjust position to keep menu in viewport
  const adjustedX = Math.min(x, window.innerWidth - 160)
  const adjustedY = Math.min(y, window.innerHeight - items.length * 28 - 20)

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] min-w-[150px] bg-[#ECE9D8] border-2 py-1"
      style={{
        left: adjustedX,
        top: adjustedY,
        borderColor: '#FFFFFF #404040 #404040 #FFFFFF',
        boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
      }}
    >
      {items.map((item, index) =>
        item.divider ? (
          <div key={index} className="h-[1px] bg-gray-400 mx-2 my-1" />
        ) : (
          <button
            key={index}
            onClick={() => {
              if (!item.disabled) {
                item.onClick()
                onClose()
              }
            }}
            disabled={item.disabled}
            className={`w-full px-4 py-1 text-left text-sm flex items-center gap-2 ${
              item.disabled
                ? 'text-gray-400 cursor-default'
                : 'hover:bg-[#0055E5] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        )
      )}
    </div>
  )
}
