
import { useState } from 'react'
import {
  ArrowLeftRight,
  Copy,
  Languages,
  Loader2,
  Volume2,
  X,
  Check,
  Sparkles,
} from 'lucide-react'

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ta', name: 'Tamil' },
  { code: 'hi', name: 'Hindi' },
  { code: 'te', name: 'Telugu' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'kn', name: 'Kannada' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'es', name: 'Spanish' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
]

const API_URL = 'http://localhost:5000/translate'

export default function Translator() {
  const [sourceLanguage, setSourceLanguage] = useState('en')
  const [targetLanguage, setTargetLanguage] = useState('ta')
  const [inputText, setInputText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to translate.')
      return
    }

    if (sourceLanguage === targetLanguage) {
      setError('Please select two different languages.')
      return
    }

    setLoading(true)
    setError('')
    setTranslatedText('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: inputText,
          source: sourceLanguage,
          target: targetLanguage,
          format: 'text',
        }),
      })

      if (!response.ok) {
        throw new Error(
          `Translation service error (${response.status}). Check that LibreTranslate is running and supports these languages.`
        )
      }

      const data = await response.json()

      if (!data.translatedText) {
        throw new Error('No translation was returned. Please try again.')
      }

      setTranslatedText(data.translatedText)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSwapLanguages = () => {
    setSourceLanguage(targetLanguage)
    setTargetLanguage(sourceLanguage)
    setInputText(translatedText)
    setTranslatedText(inputText)
    setError('')
  }

  const handleCopy = async () => {
    if (!translatedText) return

    try {
      await navigator.clipboard.writeText(translatedText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy text. Please copy it manually.')
    }
  }

  const handleSpeak = () => {
    if (!translatedText || !('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(translatedText)
    speech.lang = targetLanguage
    speech.rate = 0.9

    window.speechSynthesis.speak(speech)
  }

  const handleClear = () => {
    setInputText('')
    setTranslatedText('')
    setError('')
  }

  return (
    <main className="min-h-screen bg-[#f6f7f9] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
            <Languages size={28} />
          </div>

          <h1 className="text-4xl font-bold tracking-tight">
            LinguaFlow
          </h1>

          <p className="mt-3 text-slate-500">
            Break language barriers. Communicate without limits.
          </p>
        </header>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Source language */}
            <div className="border-b border-slate-200 p-6 md:border-b-0 md:border-r">
              <div className="mb-5 flex items-center justify-between">
                <label
                  htmlFor="source-language"
                  className="text-sm font-semibold text-slate-600"
                >
                  Translate from
                </label>

                <select
                  id="source-language"
                  value={sourceLanguage}
                  onChange={(e) => setSourceLanguage(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  {LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value)
                  setError('')
                }}
                placeholder="Enter text you want to translate..."
                maxLength={5000}
                className="min-h-64 w-full resize-y border-0 bg-transparent text-lg leading-8 outline-none placeholder:text-slate-300"
              />

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {inputText.length}/5000 characters
                </span>

                <button
                  onClick={handleClear}
                  className="flex items-center gap-1 text-sm text-slate-400 transition hover:text-red-500"
                >
                  <X size={15} />
                  Clear
                </button>
              </div>
            </div>

            {/* Target language */}
            <div className="bg-slate-50/70 p-6">
              <div className="mb-5 flex items-center justify-between">
                <label
                  htmlFor="target-language"
                  className="text-sm font-semibold text-slate-600"
                >
                  Translate to
                </label>

                <select
                  id="target-language"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  {LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-h-64 whitespace-pre-wrap break-words text-lg leading-8 text-slate-700">
                {translatedText || (
                  <span className="text-slate-300">
                    Your translation will appear here...
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-3">
                <button
                  onClick={handleSpeak}
                  disabled={!translatedText}
                  aria-label="Listen to translation"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-100 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Volume2 size={19} />
                </button>

                <button
                  onClick={handleCopy}
                  disabled={!translatedText}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-500 transition hover:bg-blue-100 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* Swap languages */}
          <div className="flex justify-center border-y border-slate-200 bg-white py-3">
            <button
              onClick={handleSwapLanguages}
              className="flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-500 hover:text-blue-600"
            >
              <ArrowLeftRight size={17} />
              Swap languages
            </button>
          </div>

          {/* Translate action */}
          <div className="p-6">
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <button
              onClick={handleTranslate}
              disabled={loading || !inputText.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Translating...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  Translate Text
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Powered by LibreTranslate
            </p>
          </div>
        </section>

        <footer className="mt-8 text-center text-sm text-slate-400">
          LinguaFlow · Language without boundaries.
        </footer>
      </div>
    </main>
  )
}
