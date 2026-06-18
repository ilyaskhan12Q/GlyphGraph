import { useCallback, useRef } from 'react'
import { useGlyphStore } from '../store'

function gridToText(grid: string[][]): string {
  return grid.map((r) => r.join('')).join('\n')
}

export function ExportControls() {
  const { asciiGrid, parseResult, activeTab, copied, setCopied } = useGlyphStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const getActiveText = useCallback((): string | null => {
    if (activeTab === 'image' && asciiGrid) return gridToText(asciiGrid)
    if (activeTab === 'text' && parseResult?.lines?.length) return parseResult.lines.join('\n')
    return null
  }, [activeTab, asciiGrid, parseResult])

  const getActiveColors = useCallback((): string[][] | null => {
    if (activeTab === 'image') {
      const store = useGlyphStore.getState()
      return store.asciiColors
    }
    if (activeTab === 'text' && parseResult?.colors) return parseResult.colors
    return null
  }, [activeTab, parseResult])

  const handleCopy = useCallback(async () => {
    const text = getActiveText()
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [getActiveText, setCopied])

  const handleDownloadTxt = useCallback(() => {
    const text = getActiveText()
    if (!text) return
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'glyphgraph-output.txt'
    a.click()
    URL.revokeObjectURL(url)
  }, [getActiveText])

  const handleDownloadPng = useCallback(() => {
    const text = getActiveText()
    if (!text) return
    const colors = getActiveColors()
    const lines = text.split('\n')
    const fontSize = 11
    const lineHeight = 13
    const charWidth = 7
    const padding = 16

    const maxCols = Math.max(...lines.map((l) => l.length))
    const width = maxCols * charWidth + padding * 2
    const height = lines.length * lineHeight + padding * 2

    const canvas = canvasRef.current!
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#050507'
    ctx.fillRect(0, 0, width, height)
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`

    if (colors) {
      // Render with per-character colors
      lines.forEach((line, i) => {
        Array.from(line).forEach((char, j) => {
          ctx.fillStyle = colors[i]?.[j] || '#00ff9f'
          ctx.fillText(char, padding + j * charWidth, padding + i * lineHeight + fontSize)
        })
      })
    } else {
      ctx.fillStyle = '#00ff9f'
      lines.forEach((line, i) => {
        ctx.fillText(line, padding, padding + i * lineHeight + fontSize)
      })
    }

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'glyphgraph-output.png'
      a.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }, [getActiveText, getActiveColors])

  const hasContent = Boolean(getActiveText())

  return (
    <div className="flex flex-wrap gap-3 items-center justify-end pt-2">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <button
        id="btn-copy"
        onClick={handleCopy}
        disabled={!hasContent}
        className="btn-ghost text-sm disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {copied ? (
          <>
            <svg className="w-4 h-4 text-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Copied!
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
            </svg>
            Copy
          </>
        )}
      </button>
      <button
        id="btn-download-txt"
        onClick={handleDownloadTxt}
        disabled={!hasContent}
        className="btn-ghost text-sm disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        .txt
      </button>
      <button
        id="btn-download-png"
        onClick={handleDownloadPng}
        disabled={!hasContent}
        className="btn-primary text-sm disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
        </svg>
        .png
      </button>
    </div>
  )
}
