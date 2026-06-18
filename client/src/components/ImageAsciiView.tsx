import { useCallback, useRef, useState, useEffect } from 'react'
import { useGlyphStore } from '../store'
import { convertImage } from '../api/client'

const RAMP_OPTIONS = ['default', 'detailed', 'block', 'slash'] as const

export function ImageAsciiView() {
  const {
    settings, setSettings, asciiGrid, setAsciiGrid,
    asciiColors, setAsciiColors,
    imagePreviewUrl, setImagePreviewUrl, loading, setLoading, setError,
  } = useGlyphStore()

  const [fileName, setFileName] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const fileRef = useRef<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    setFileName(file.name)
    fileRef.current = file
    const url = URL.createObjectURL(file)
    setImagePreviewUrl(url)
    setAsciiGrid(null)
    setAsciiColors(null)
  }, [setImagePreviewUrl, setAsciiGrid, setAsciiColors])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleConvert = async () => {
    if (!fileRef.current) return
    setLoading(true)
    setError(null)
    try {
      const result = await convertImage(
        fileRef.current,
        settings.cols,
        settings.contrast,
        settings.invert,
        settings.charRamp,
        settings.colorMode,
      )
      setAsciiGrid(result.grid)
      setAsciiColors(result.colors)
    } catch (e: unknown) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  // Auto-convert when file is loaded
  useEffect(() => {
    if (fileRef.current && !asciiGrid) {
      handleConvert()
    }
  }, [imagePreviewUrl])

  return (
    <div className="flex flex-col gap-6">
      {/* Drop zone */}
      <div
        id="image-drop-zone"
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-500
          ${isDragOver
            ? 'border-neon bg-neon/5 scale-[1.01] shadow-glow-neon'
            : 'border-accent/30 hover:border-accent/60 hover:bg-accent/5'}`}
      >
        <input
          ref={inputRef}
          id="image-file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.gif,.webp,.bmp"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />
        {imagePreviewUrl ? (
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <img src={imagePreviewUrl} alt="Preview" className="max-h-40 rounded-xl object-contain transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-dark-950/60 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-sm text-white font-medium">Click to change</span>
              </div>
            </div>
            <p className="text-sm text-zinc-400">{fileName}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-zinc-500">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-2">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
              </svg>
            </div>
            <p className="font-medium text-zinc-300">Drop an image or click to browse</p>
            <p className="text-sm">JPG, PNG, GIF, WebP, BMP — max 10 MB</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="glass-panel p-5 flex flex-col gap-5">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
          </svg>
          Controls
        </h3>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-300">Resolution (columns)</label>
            <span className="text-sm font-mono text-neon">{settings.cols}</span>
          </div>
          <input
            id="slider-cols"
            type="range" min={10} max={300} step={5}
            value={settings.cols}
            className="slider-track"
            onChange={(e) => setSettings({ cols: Number(e.target.value) })}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-300">Contrast</label>
            <span className="text-sm font-mono text-neon">{settings.contrast.toFixed(1)}x</span>
          </div>
          <input
            id="slider-contrast"
            type="range" min={0.1} max={5.0} step={0.1}
            value={settings.contrast}
            className="slider-track"
            onChange={(e) => setSettings({ contrast: Number(e.target.value) })}
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm text-zinc-300">Invert luminosity</label>
          <button
            id="btn-invert"
            onClick={() => setSettings({ invert: !settings.invert })}
            className={`w-12 h-6 rounded-full transition-colors duration-200 relative
              ${settings.invert ? 'bg-accent' : 'bg-dark-600'}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200
              ${settings.invert ? 'left-7' : 'left-1'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm text-zinc-300 flex items-center gap-2">
            <span>Color mode</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neon/20 text-neon font-mono uppercase tracking-wider">new</span>
          </label>
          <button
            id="btn-color-mode"
            onClick={() => setSettings({ colorMode: !settings.colorMode })}
            className={`w-12 h-6 rounded-full transition-colors duration-200 relative
              ${settings.colorMode ? 'bg-neon' : 'bg-dark-600'}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200
              ${settings.colorMode ? 'left-7' : 'left-1'}`} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-zinc-300">Character ramp</label>
          <div className="flex gap-2 flex-wrap">
            {RAMP_OPTIONS.map((ramp) => (
              <button
                key={ramp}
                id={`ramp-${ramp}`}
                onClick={() => setSettings({ charRamp: ramp })}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200
                  ${settings.charRamp === ramp
                    ? 'border-accent bg-accent/20 text-accent'
                    : 'border-white/10 text-zinc-400 hover:border-accent/40'}`}
              >
                {ramp}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        id="btn-convert"
        onClick={handleConvert}
        disabled={!fileRef.current || loading}
        className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            Converting...
          </>
        ) : (
          'Convert to ASCII'
        )}
      </button>

      {/* Output */}
      {asciiGrid && (
        <div className="glass-panel p-4 overflow-auto max-h-[60vh] ascii-output-container">
          {settings.colorMode && asciiColors ? (
            <pre className="font-mono leading-[1.1] whitespace-pre select-text overflow-auto" style={{ fontSize: 'clamp(4px, 0.7vw, 11px)', letterSpacing: '0.02em' }}>
              {asciiGrid.map((row, ri) => (
                <div key={ri} style={{ display: 'flex' }}>
                  {row.map((char, ci) => (
                    <span key={ci} style={{ color: asciiColors[ri]?.[ci] || '#00ff9f' }}>{char}</span>
                  ))}
                </div>
              ))}
            </pre>
          ) : (
            <pre className="ascii-display">
              {asciiGrid.map((row) => row.join('')).join('\n')}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
