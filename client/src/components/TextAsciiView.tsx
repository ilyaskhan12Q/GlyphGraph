import { useState } from 'react'
import { useGlyphStore } from '../store'
import type { GenerationMode } from '../store'
import { parseText } from '../api/client'

const EXAMPLE_PROMPTS = [
  'a wolf howling at the moon',
  'a sports car from side view',
  'a human face portrait',
  'a dragon breathing fire',
  'a guitar in detailed view',
  'a rocket launching into space',
  'an astronaut floating in space',
  'a skull with roses',
]

const RAMP_OPTIONS = ['default', 'detailed', 'block', 'slash'] as const

export function TextAsciiView() {
  const {
    textInput, setTextInput, parseResult, setParseResult,
    generationMode, setGenerationMode,
    settings, setSettings,
    loading, setLoading, setError,
  } = useGlyphStore()

  const [localError, setLocalError] = useState<string | null>(null)

  const handleParse = async () => {
    if (!textInput.trim()) return
    setLoading(true)
    setLocalError(null)
    setError(null)
    try {
      const result = await parseText(
        textInput.trim(),
        generationMode,
        settings.cols,
        settings.contrast,
        settings.charRamp,
      )
      setParseResult({
        subject: result.subject,
        charRamp: result.char_ramp,
        lines: result.lines,
        colors: result.colors,
        source: result.source,
        imageUrl: result.image_url,
      })
    } catch (e: unknown) {
      setLocalError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mode selector */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
          </svg>
          Generation Mode
        </label>
        <div className="flex gap-2">
          {([
            { id: 'ai_portrait' as GenerationMode, label: 'AI Portrait', desc: 'Generate image → ASCII', badge: 'Recommended' },
            { id: 'silhouette' as GenerationMode, label: 'Silhouette', desc: 'Library lookup', badge: null },
          ]).map((mode) => (
            <button
              key={mode.id}
              onClick={() => setGenerationMode(mode.id)}
              className={`flex-1 p-3 rounded-xl border transition-all duration-300 text-left
                ${generationMode === mode.id
                  ? 'border-accent bg-accent/10 shadow-glow'
                  : 'border-white/10 hover:border-accent/30 hover:bg-white/[0.02]'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-semibold ${generationMode === mode.id ? 'text-accent-light' : 'text-zinc-300'}`}>{mode.label}</span>
                {mode.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neon/20 text-neon font-mono uppercase tracking-wider">{mode.badge}</span>
                )}
              </div>
              <p className="text-xs text-zinc-500">{mode.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Input area */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">
          {generationMode === 'ai_portrait' ? 'Describe anything you want as ASCII' : 'Describe your ASCII art'}
        </label>
        <div className="relative">
          <textarea
            id="text-ai-input"
            rows={3}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleParse() } }}
            placeholder={generationMode === 'ai_portrait'
              ? "e.g. a wolf howling at the moon, a sports car, a human face..."
              : "e.g. a standing bear made of slashes"}
            className="input-field resize-none pr-12"
          />
          <button
            onClick={handleParse}
            disabled={!textInput.trim() || loading}
            className="absolute right-2 bottom-2 w-8 h-8 rounded-lg bg-accent flex items-center justify-center
                       hover:bg-accent-light transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => setTextInput(p)}
            className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-zinc-500
                       hover:border-accent/40 hover:text-zinc-300 hover:bg-accent/5 transition-all duration-200"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Controls for AI Portrait mode */}
      {generationMode === 'ai_portrait' && (
        <div className="glass-panel p-5 flex flex-col gap-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
            </svg>
            Output Controls
          </h3>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm text-zinc-300">Resolution</label>
              <span className="text-sm font-mono text-neon">{settings.cols} cols</span>
            </div>
            <input
              type="range" min={30} max={200} step={5}
              value={settings.cols}
              className="slider-track"
              onChange={(e) => setSettings({ cols: Number(e.target.value) })}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-zinc-300">Character ramp</label>
            <div className="flex gap-2 flex-wrap">
              {RAMP_OPTIONS.map((ramp) => (
                <button
                  key={ramp}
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
      )}

      <button
        id="btn-parse"
        onClick={handleParse}
        disabled={!textInput.trim() || loading}
        className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            {generationMode === 'ai_portrait' ? 'Generating portrait...' : 'Generating...'}
          </>
        ) : (
          generationMode === 'ai_portrait' ? '✨ Generate ASCII Portrait' : 'Generate ASCII'
        )}
      </button>

      {localError && (
        <div className="glass-panel p-4 border-red-500/30 text-red-400 text-sm flex items-start gap-3">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <span>{localError}</span>
        </div>
      )}

      {/* Result */}
      {parseResult && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <span>Subject: <span className="text-zinc-200 font-medium">{parseResult.subject}</span></span>
            <span>Ramp: <span className="text-zinc-200 font-mono">{parseResult.charRamp}</span></span>
            <span className={`ml-auto text-xs px-2.5 py-1 rounded-full border font-medium
              ${parseResult.source === 'ai_portrait'
                ? 'border-neon/40 text-neon bg-neon/10'
                : parseResult.source === 'openai'
                  ? 'border-accent/40 text-accent bg-accent/10'
                  : 'border-zinc-600 text-zinc-500'}`}>
              {parseResult.source === 'ai_portrait' ? '🎨 AI Portrait' : parseResult.source === 'openai' ? '🤖 AI' : '📚 Library'}
            </span>
          </div>
          
          <div className="glass-panel p-5 overflow-auto max-h-[60vh]">
            {parseResult.lines.length > 0 ? (
              parseResult.colors ? (
                <pre className="font-mono leading-[1.1] whitespace-pre select-text overflow-auto" style={{ fontSize: 'clamp(4px, 0.7vw, 11px)', letterSpacing: '0.02em' }}>
                  {parseResult.lines.map((line, ri) => (
                    <div key={ri} style={{ display: 'flex' }}>
                      {Array.from(line).map((char, ci) => (
                        <span key={ci} style={{ color: parseResult.colors?.[ri]?.[ci] || '#00ff9f' }}>{char}</span>
                      ))}
                    </div>
                  ))}
                </pre>
              ) : (
                <pre className="ascii-display">
                  {parseResult.lines.join('\n')}
                </pre>
              )
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center gap-2">
                <span className="text-3xl font-mono text-zinc-600 mb-2">?</span>
                <p className="text-zinc-300 font-medium">No matching ASCII art found.</p>
                <p className="text-sm text-zinc-500 max-w-sm">
                  Try switching to <strong>AI Portrait</strong> mode to generate ASCII art from any text description, or try example prompts above.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
