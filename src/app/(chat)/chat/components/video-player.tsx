'use client'

import type React from 'react'

import { Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState } from 'react'
import ReactPlayer from 'react-player'

interface VideoPlayerProps {
  fileUrl: string
  className?: string
}

export const VideoPlayer = ({ fileUrl, className = '' }: VideoPlayerProps) => {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [played, setPlayed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seeking, setSeeking] = useState(false)
  const [error, setError] = useState(false)
  const [ready, setReady] = useState(false)
  const playerRef = useRef<ReactPlayer>(null)

  const handlePlayPause = () => {
    setPlaying(!playing)
  }

  const handleMute = () => {
    setMuted(!muted)
  }

  const handleSeekMouseDown = () => {
    setSeeking(true)
  }

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayed(Number.parseFloat(e.target.value))
  }

  const handleSeekMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    setSeeking(false)
    if (playerRef.current) {
      const target = e.target as HTMLInputElement
      playerRef.current.seekTo(Number.parseFloat(target.value))
    }
  }

  const handleProgress = (state: { played: number; playedSeconds: number; loaded: number; loadedSeconds: number }) => {
    if (!seeking) {
      setPlayed(state.played)
    }
  }

  const handleDuration = (duration: number) => {
    setDuration(duration)
  }

  const handleError = () => {
    setError(true)
    setReady(false)
  }

  const handleReady = () => {
    setReady(true)
    setError(false)
  }

  const handleRetry = () => {
    setError(false)
    setReady(false)
    // Force re-render by updating the key
    window.location.reload()
  }

  const formatTime = (seconds: number) => {
    const date = new Date(seconds * 1000)
    const hh = date.getUTCHours()
    const mm = date.getUTCMinutes()
    const ss = date.getUTCSeconds().toString().padStart(2, '0')
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`
    }
    return `${mm}:${ss}`
  }

  return (
    <div className={`group relative overflow-hidden rounded-lg bg-black shadow-lg ${className}`}>
      {/* React Player */}
      <div className="relative aspect-video">
        <ReactPlayer
          ref={playerRef}
          url={fileUrl}
          width="100%"
          height="100%"
          playing={playing}
          muted={muted}
          volume={volume}
          onProgress={handleProgress}
          onDuration={handleDuration}
          onError={handleError}
          onReady={handleReady}
          controls={false}
          config={{
            file: {
              attributes: {
                crossOrigin: 'anonymous',
                playsInline: true
              }
            }
          }}
        />

        {/* Loading State */}
        {!ready && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="rounded-full bg-white/20 p-4 backdrop-blur-sm">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <div className="p-4 text-center text-white">
              <div className="mb-2">⚠️</div>
              <p className="mb-3 text-sm">Unable to load video</p>
              <button
                onClick={handleRetry}
                className="mx-auto flex items-center gap-2 rounded bg-white/20 px-3 py-1 text-xs transition-colors hover:bg-white/30"
              >
                <RotateCcw size={12} />
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Play Button Overlay */}
        {!playing && ready && !error && (
          <div
            className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/30 transition-opacity"
            onClick={handlePlayPause}
          >
            <div className="rounded-full bg-white/20 p-4 backdrop-blur-sm transition-colors hover:bg-white/30">
              <Play size={32} className="ml-1 text-white" />
            </div>
          </div>
        )}

        {/* Custom Controls */}
        {ready && !error && (
          <div className="absolute right-0 bottom-0 left-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="flex flex-col gap-2">
              {/* Progress Bar */}
              <div className="flex items-center gap-2 text-xs text-white">
                <span className="min-w-[35px]">{formatTime(played * duration)}</span>
                <div className="relative flex-1">
                  <input
                    type="range"
                    min={0}
                    max={0.999999}
                    step="any"
                    value={played}
                    onMouseDown={handleSeekMouseDown}
                    onTouchStart={handleSeekMouseDown} // ← added
                    onChange={handleSeekChange}
                    onMouseUp={handleSeekMouseUp}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/30 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                </div>
                <span className="min-w-[35px]">{formatTime(duration)}</span>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="text-white transition-colors hover:text-gray-300 focus:outline-none"
                    aria-label={playing ? 'Pause' : 'Play'}
                  >
                    {playing ? <Pause size={20} /> : <Play size={20} />}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleMute}
                      className="text-white transition-colors hover:text-gray-300 focus:outline-none"
                      aria-label={muted ? 'Unmute' : 'Mute'}
                    >
                      {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muted ? 0 : volume}
                      onChange={e => {
                        const newVolume = Number.parseFloat(e.target.value)
                        setVolume(newVolume)
                        setMuted(newVolume === 0)
                      }}
                      className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/30 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (playerRef.current) {
                      const player = playerRef.current.getInternalPlayer()
                      if (player && player.requestFullscreen) {
                        player.requestFullscreen()
                      }
                    }
                  }}
                  className="text-white transition-colors hover:text-gray-300 focus:outline-none"
                  aria-label="Fullscreen"
                >
                  <Maximize size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
