'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import { motion } from 'framer-motion'
import { FaCopy, FaCheck, FaKey } from 'react-icons/fa'

interface ActivationCode {
  code: string
  expires_at: string
}

export default function LiftSyncCodePage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [activationCode, setActivationCode] = useState<ActivationCode | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/dashboard/liftsync')
    }
  }, [authLoading, user, router])

  useEffect(() => {
    if (user) handleGenerate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/liftsync/self-serve/generate-code')
      setActivationCode(response.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate an activation code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (!activationCode) return
    navigator.clipboard.writeText(activationCode.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-white pt-20 sm:pt-28 pb-12 flex items-center justify-center">
        <div className="text-zinc-500 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pt-20 sm:pt-28 pb-12 sm:pb-16">
      <div className="container mx-auto px-4 max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#407bff]/10 flex items-center justify-center mx-auto mb-4">
            <FaKey className="text-[#407bff] text-xl" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mb-2">LiftSync Activation Code</h1>
          <p className="text-sm text-zinc-500">
            Generate a 10-day activation code for the LiftSync desktop app, signed in as {user.email}.
          </p>
        </motion.div>

        <div className="rounded-2xl border border-zinc-100 shadow-soft p-6 sm:p-8 text-center">
          {activationCode ? (
            <>
              <p className="text-xs font-semibold tracking-widest uppercase text-zinc-400 mb-2">Your code</p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <code className="text-xl sm:text-2xl font-mono font-bold text-zinc-900 tracking-wider">
                  {activationCode.code}
                </code>
                <button
                  onClick={handleCopy}
                  className="w-9 h-9 rounded-lg bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors shrink-0"
                  title="Copy code"
                >
                  {copied ? <FaCheck className="text-green-600 text-sm" /> : <FaCopy className="text-zinc-600 text-sm" />}
                </button>
              </div>
              <p className="text-xs text-zinc-400 mb-6">
                Valid until {new Date(activationCode.expires_at).toLocaleDateString()} - enter this in LiftSync's
                activation screen.
              </p>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="text-sm text-[#407bff] hover:underline disabled:opacity-50"
              >
                {loading ? 'Refreshing...' : 'Get a fresh code'}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-zinc-500 mb-6">
                Click below to generate your activation code. It's valid for 10 days and renewable any time.
              </p>
              {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#407bff] hover:bg-[#2f63e0] text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Activation Code'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
