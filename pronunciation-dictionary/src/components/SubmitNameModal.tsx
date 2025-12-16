'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'

const ICON_OPTIONS = [
  { id: 1, src: '/img-1.png', alt: 'Totoro' },
  { id: 2, src: '/img-2.png', alt: 'Apple' },
  { id: 3, src: '/img-3.png', alt: 'Watermelon' },
  { id: 4, src: '/img-4.png', alt: 'Star' },
  { id: 5, src: '/img-5.png', alt: 'Strawberry' },
  { id: 6, src: '/img-6.png', alt: 'Soda' },
  { id: 7, src: '/img-7.png', alt: 'Cat' },
  { id: 8, src: '/img-8.png', alt: 'Hearts' },
  { id: 9, src: '/img-9.png', alt: 'Plant' },
]

interface SubmitNameModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmitSuccess: () => void
}

export function SubmitNameModal({ isOpen, onClose, onSubmitSuccess }: SubmitNameModalProps) {
  const [name, setName] = useState('')
  const [phoneticSpelling, setPhoneticSpelling] = useState('')
  const [submittedBy, setSubmittedBy] = useState('')
  const [selectedIcon, setSelectedIcon] = useState(ICON_OPTIONS[0])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    isRecording,
    audioBlob,
    audioUrl,
    startRecording,
    stopRecording,
    clearRecording,
    error: recordingError,
  } = useAudioRecorder()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !audioBlob) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Upload audio
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadRes.ok) {
        throw new Error('Failed to upload audio')
      }

      const { url: audioFileUrl } = await uploadRes.json()

      // Create name entry
      const nameRes = await fetch('/api/names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phonetic_spelling: phoneticSpelling.trim() || null,
          audio_url: audioFileUrl,
          icon_url: selectedIcon.src,
          submitted_by: submittedBy.trim() || null,
        }),
      })

      if (!nameRes.ok) {
        throw new Error('Failed to save name')
      }

      // Success - reset form
      setName('')
      setPhoneticSpelling('')
      setSubmittedBy('')
      setSelectedIcon(ICON_OPTIONS[0])
      clearRecording()
      onSubmitSuccess()
      onClose()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      clearRecording()
      setName('')
      setPhoneticSpelling('')
      setSubmittedBy('')
      setSelectedIcon(ICON_OPTIONS[0])
      setSubmitError(null)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30"
        onClick={handleClose}
      />

      {/* XP Window - Larger */}
      <div className="xp-window relative w-full max-w-lg overflow-hidden">
        {/* Title Bar */}
        <div className="xp-titlebar flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="5" width="16" height="10" rx="1" fill="#FFD700" />
              <path d="M10 7V13M7 10H13" stroke="white" strokeWidth="2" />
            </svg>
            <span className="text-white text-base font-bold" style={{ textShadow: '1px 1px 1px rgba(0,0,0,0.5)' }}>
              Add Your Name
            </span>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-[24px] h-[24px] rounded-sm flex items-center justify-center text-white font-bold text-base hover:brightness-110"
            style={{
              background: 'linear-gradient(180deg, #E88B8B 0%, #D55050 50%, #C94141 100%)',
              border: '1px solid #3D3D3D',
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="bg-[#ECE9D8] p-5 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Input */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Name:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="xp-input w-full text-base py-2 px-3"
                placeholder="e.g., Siobhan"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Phonetic Spelling */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Phonetic Spelling (optional):
              </label>
              <input
                type="text"
                value={phoneticSpelling}
                onChange={(e) => setPhoneticSpelling(e.target.value)}
                className="xp-input w-full text-base py-2 px-3"
                placeholder="e.g., shi-VAWN"
                disabled={isSubmitting}
              />
            </div>

            {/* Icon Picker */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Choose an icon:
              </label>
              <div className="grid grid-cols-5 gap-2 p-3 bg-white border-2 border-inset" style={{ borderColor: '#7F9DB9 #FFFFFF #FFFFFF #7F9DB9' }}>
                {ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => setSelectedIcon(icon)}
                    className={`p-2 rounded transition-all ${
                      selectedIcon.id === icon.id
                        ? 'bg-[#0055E5] ring-2 ring-[#0055E5]'
                        : 'hover:bg-gray-100'
                    }`}
                    disabled={isSubmitting}
                  >
                    <Image
                      src={icon.src}
                      alt={icon.alt}
                      width={40}
                      height={40}
                      className="pixelated"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Recording */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Pronunciation Recording:
              </label>

              {recordingError && (
                <div className="bg-[#FFFFE1] border border-[#000080] p-2 text-sm text-red-600 mb-2">
                  {recordingError}
                </div>
              )}

              <div className="flex flex-col gap-2">
                {!audioUrl ? (
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isSubmitting}
                    className={`xp-button w-full py-3 flex items-center justify-center gap-2 text-base ${
                      isRecording ? 'bg-red-200' : ''
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <span className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                        Stop Recording
                      </>
                    ) : (
                      <>
                        <span className="w-4 h-4 bg-red-500 rounded-full" />
                        Start Recording
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-2">
                    <audio src={audioUrl} controls className="w-full h-10" />
                    <button
                      type="button"
                      onClick={clearRecording}
                      disabled={isSubmitting}
                      className="xp-button w-full py-2 text-base"
                    >
                      Re-record
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submitted By */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Your Name (optional):
              </label>
              <input
                type="text"
                value={submittedBy}
                onChange={(e) => setSubmittedBy(e.target.value)}
                className="xp-input w-full text-base py-2 px-3"
                placeholder="Who's submitting this?"
                disabled={isSubmitting}
              />
            </div>

            {submitError && (
              <div className="bg-[#FFFFE1] border border-[#000080] p-3 text-sm text-red-600">
                {submitError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="xp-button min-w-[90px] py-2 text-base"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || !audioBlob || isSubmitting}
                className="xp-button min-w-[90px] py-2 text-base"
              >
                {isSubmitting ? 'Saving...' : 'OK'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
