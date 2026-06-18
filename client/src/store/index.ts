import { create } from 'zustand'

export type TabId = 'image' | 'text' | '3d'
export type GenerationMode = 'silhouette' | 'ai_portrait'

export interface ConvertSettings {
  cols: number
  contrast: number
  invert: boolean
  charRamp: string
  colorMode: boolean
}

export interface GlyphState {
  // Active tab
  activeTab: TabId
  setActiveTab: (tab: TabId) => void

  // Image-to-ASCII
  settings: ConvertSettings
  setSettings: (patch: Partial<ConvertSettings>) => void
  asciiGrid: string[][] | null
  setAsciiGrid: (grid: string[][] | null) => void
  asciiColors: string[][] | null
  setAsciiColors: (colors: string[][] | null) => void
  imagePreviewUrl: string | null
  setImagePreviewUrl: (url: string | null) => void

  // Text-to-ASCII
  textInput: string
  setTextInput: (text: string) => void
  generationMode: GenerationMode
  setGenerationMode: (mode: GenerationMode) => void
  parseResult: {
    subject: string
    charRamp: string
    lines: string[]
    colors: string[][] | null
    source: string
    imageUrl: string | null
  } | null
  setParseResult: (result: GlyphState['parseResult']) => void

  // Loading / error
  loading: boolean
  setLoading: (v: boolean) => void
  error: string | null
  setError: (v: string | null) => void

  // Copied toast
  copied: boolean
  setCopied: (v: boolean) => void
}

export const useGlyphStore = create<GlyphState>((set) => ({
  activeTab: 'image',
  setActiveTab: (tab) => set({ activeTab: tab, error: null }),

  settings: { cols: 120, contrast: 1.0, invert: false, charRamp: 'default', colorMode: false },
  setSettings: (patch) =>
    set((s) => ({ settings: { ...s.settings, ...patch } })),

  asciiGrid: null,
  setAsciiGrid: (grid) => set({ asciiGrid: grid }),

  asciiColors: null,
  setAsciiColors: (colors) => set({ asciiColors: colors }),

  imagePreviewUrl: null,
  setImagePreviewUrl: (url) => set({ imagePreviewUrl: url }),

  textInput: '',
  setTextInput: (text) => set({ textInput: text }),

  generationMode: 'ai_portrait',
  setGenerationMode: (mode) => set({ generationMode: mode }),

  parseResult: null,
  setParseResult: (result) => set({ parseResult: result }),

  loading: false,
  setLoading: (v) => set({ loading: v }),

  error: null,
  setError: (v) => set({ error: v }),

  copied: false,
  setCopied: (v) => set({ copied: v }),
}))
