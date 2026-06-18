import { useGlyphStore } from './store'
import type { TabId } from './store'
import { ImageAsciiView } from './components/ImageAsciiView'
import { TextAsciiView } from './components/TextAsciiView'
import { ThreeDAsciiViewport } from './components/ThreeDAsciiViewport'
import { ExportControls } from './components/ExportControls'

const TABS: { id: TabId; label: string; icon: JSX.Element }[] = [
  {
    id: 'image', label: 'Image → ASCII',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" /></svg>
  },
  {
    id: 'text', label: 'Text → ASCII',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" /></svg>
  },
  {
    id: '3d', label: '3D ASCII',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>
  },
]

function App() {
  const { activeTab, setActiveTab, error } = useGlyphStore()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/5 bg-dark-900/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-neon flex items-center justify-center shadow-glow">
              <span className="font-mono font-bold text-white text-sm">G</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-lg tracking-tight text-gradient leading-tight">GlyphGraph</span>
              <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">v2.0</span>
            </div>
          </div>
          <nav className="flex items-center gap-1 bg-dark-800/80 rounded-xl p-1" aria-label="Main navigation">
            {TABS.map((t) => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                className={`tab-btn flex items-center gap-2 ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.icon}
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero banner */}
      <div className="relative overflow-hidden border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs px-2.5 py-1 rounded-full border border-neon/30 text-neon bg-neon/10 font-mono uppercase tracking-wider">
              ✨ AI-Powered
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full border border-accent/30 text-accent bg-accent/10 font-mono uppercase tracking-wider">
              Color Mode
            </span>
          </div>
          <h1 className="text-5xl font-bold text-gradient mb-3">
            ASCII Art Generator
          </h1>
          <p className="text-zinc-400 max-w-xl text-lg leading-relaxed">
            Type anything — a name, a description, an idea — or upload an image.
            Watch it transform into stunning character-based art instantly.
          </p>
        </div>
        {/* Decorative ASCII background */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-[40%] h-full overflow-hidden opacity-[0.06] pointer-events-none"
        >
          <pre className="font-mono text-neon text-[6px] leading-[1.1] whitespace-pre select-none animate-pulse-slow">
            {`@%#*+=-:. @%#*+=-:. @%#*+=-:.
%#*+=-:. @%#*+=-:. @%#*+=-:. @
#*+=-:. @%#*+=-:. @%#*+=-:. @%
*+=-:. @%#*+=-:. @%#*+=-:. @%#
+=-:. @%#*+=-:. @%#*+=-:. @%#*
=-:. @%#*+=-:. @%#*+=-:. @%#*+
-:. @%#*+=-:. @%#*+=-:. @%#*+=
:. @%#*+=-:. @%#*+=-:. @%#*+=-`.repeat(5)}
          </pre>
        </div>
        {/* Gradient orbs */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-accent/20 rounded-full blur-[100px] pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-10 -right-20 w-40 h-40 bg-neon/10 rounded-full blur-[80px] pointer-events-none" aria-hidden="true" />
      </div>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-8 w-full flex-1">
        {error && (
          <div className="mb-6 glass-panel p-4 border-red-500/30 text-red-400 text-sm flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="glass-panel p-6 sm:p-8">
          {activeTab === 'image' && <ImageAsciiView />}
          {activeTab === 'text'  && <TextAsciiView />}
          {activeTab === '3d'    && <ThreeDAsciiViewport />}
        </div>

        {/* Export controls shown below Image and Text tabs */}
        {activeTab !== '3d' && (
          <div className="mt-4">
            <ExportControls />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-zinc-600">
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-accent to-neon flex items-center justify-center">
              <span className="font-mono font-bold text-white text-[8px]">G</span>
            </div>
            GlyphGraph — MIT License
          </span>
          <span className="font-mono text-zinc-500">v2.0.0</span>
        </div>
      </footer>
    </div>
  )
}

export default App
