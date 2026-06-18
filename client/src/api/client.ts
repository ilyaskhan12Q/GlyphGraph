const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export interface ConvertResult {
  grid: string[][]
  colors: string[][] | null
  rows: number
  cols: number
}

export interface ParseResult {
  subject: string
  char_ramp: string
  lines: string[]
  colors: string[][] | null
  source: string
  image_url: string | null
}

export async function convertImage(
  file: File,
  cols: number,
  contrast: number,
  invert: boolean,
  charRamp: string,
  returnColors: boolean = false,
): Promise<ConvertResult> {
  const form = new FormData()
  form.append('file', file)
  form.append('cols', String(cols))
  form.append('contrast', String(contrast))
  form.append('invert', String(invert))
  form.append('char_ramp', charRamp)
  form.append('return_colors', String(returnColors))

  const res = await fetch(`${API_BASE}/api/convert`, { method: 'POST', body: form })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail ?? `Server error ${res.status}`)
  }
  return res.json()
}

export async function parseText(
  text: string,
  mode: 'silhouette' | 'ai_portrait' = 'silhouette',
  cols: number = 80,
  contrast: number = 1.0,
  charRamp: string = 'default',
): Promise<ParseResult> {
  const res = await fetch(`${API_BASE}/api/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode, cols, contrast, char_ramp: charRamp }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail ?? `Server error ${res.status}`)
  }
  return res.json()
}

export async function fetchRamps(): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/api/ramps`)
  if (!res.ok) throw new Error('Failed to fetch ramps')
  const data = await res.json()
  return data.ramps
}
