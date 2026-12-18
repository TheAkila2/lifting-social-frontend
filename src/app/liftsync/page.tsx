'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Download,
  Apple,
  MonitorDown,
  Trophy,
  Users,
  Dumbbell,
  CalendarRange,
  Scale,
  Activity,
  Monitor,
  ShieldCheck,
  WifiOff,
} from 'lucide-react'
import { api } from '@/lib/api'

interface ReleaseAsset {
  url: string
  size: number
  name: string
}

interface LatestRelease {
  version: string | null
  publishedAt?: string
  notes: string
  mac: ReleaseAsset | null
  windows: ReleaseAsset | null
}

function formatSize(bytes?: number) {
  if (!bytes) return ''
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(0)} MB`
}

const FEATURES = [
  {
    icon: Trophy,
    title: 'Full competition setup',
    description:
      'Create competitions, define weight classes and age categories, manage teams and officials - everything an IWF-style meet needs before a single lifter steps on the platform.',
  },
  {
    icon: Dumbbell,
    title: 'Athlete & team management',
    description:
      'Register athletes with openers, body weight, coach and team details. Handle weight changes and withdrawals without breaking the lifting order.',
  },
  {
    icon: Scale,
    title: 'Digital weigh-in',
    description:
      'Record official body weight, validate against weight category, and lock in opening attempts - all from the weigh-in room, synced instantly to the competition floor.',
  },
  {
    icon: CalendarRange,
    title: 'Session scheduling',
    description:
      'Organize lifters into sessions by weight class and gender, track session status from scheduled to in-progress to completed.',
  },
  {
    icon: Activity,
    title: 'Technical Panel',
    description:
      'A real competition control room: live attempt grid, automatic lifting-order recommendation, referee decisions, attempt timers, and instant Sinclair-based rankings and medals - all recalculated the moment a lift is judged.',
  },
  {
    icon: Monitor,
    title: 'Venue broadcast screens',
    description:
      'Drive a second screen or projector with a live Scoreboard and an automatic "current lifter" Intro display - showing whoever is called to the platform, their attempt, and a live countdown clock, with no manual switching.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    description:
      'Separate accounts for admins, technical officials, and referees, so multiple laptops can run different parts of the same session at once.',
  },
  {
    icon: WifiOff,
    title: 'Built for the venue, not the cloud',
    description:
      "Every feature above runs on a single local database on the officials' own laptop - no internet connection needed mid-competition, so a flaky venue Wi-Fi never costs you a session.",
  },
]

export default function LiftSyncPage() {
  const [release, setRelease] = useState<LatestRelease | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/liftsync/latest-release')
      .then((res) => setRelease(res.data))
      .catch(() => setRelease({ version: null, notes: '', mac: null, windows: null }))
      .finally(() => setLoading(false))
  }, [])

  const hasRelease = !!release?.version

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-white py-14 sm:py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="inline-block text-xs font-semibold tracking-wide uppercase text-[#407bff] mb-3">
              Competition management software
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-zinc-900 mb-4 sm:mb-6">
              LiftSync
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-zinc-600 px-4 max-w-2xl mx-auto">
              Everything it takes to run an Olympic weightlifting competition - athlete registration, weigh-ins,
              live judging, Sinclair rankings, and venue broadcast screens - in one desktop app built for
              technical officials.
            </p>
            {hasRelease && (
              <p className="mt-4 text-xs text-zinc-400">
                Version {release!.version}
                {release!.publishedAt ? ` - ${new Date(release!.publishedAt).toLocaleDateString()}` : ''}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Download */}
      <section className="pb-14 sm:pb-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="max-w-2xl mx-auto"
          >
            {loading ? (
              <div className="text-center text-sm text-zinc-400 py-12">Checking for the latest version...</div>
            ) : !hasRelease ? (
              <div className="text-center text-sm text-zinc-400 py-12 border border-zinc-100 rounded-2xl">
                No build has been published yet. Check back soon.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                <a
                  href={release!.mac?.url}
                  className={`group flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 p-6 sm:p-8 transition-colors ${
                    release!.mac ? 'hover:border-[#407bff] hover:bg-[#407bff]/5' : 'opacity-40 pointer-events-none'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#407bff] text-white flex items-center justify-center">
                    <Apple size={20} />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-zinc-900">Download for Mac</div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      {release!.mac ? formatSize(release!.mac.size) : 'Not available'}
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#2f63e0] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download size={12} /> .dmg
                  </span>
                </a>

                <a
                  href={release!.windows?.url}
                  className={`group flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 p-6 sm:p-8 transition-colors ${
                    release!.windows ? 'hover:border-[#407bff] hover:bg-[#407bff]/5' : 'opacity-40 pointer-events-none'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#407bff] text-white flex items-center justify-center">
                    <MonitorDown size={20} />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-zinc-900">Download for Windows</div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      {release!.windows ? formatSize(release!.windows.size) : 'Not available'}
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#2f63e0] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download size={12} /> .exe
                  </span>
                </a>
              </div>
            )}

            {hasRelease && release!.notes && (
              <div className="mt-10 text-sm text-zinc-500 whitespace-pre-line border-t border-zinc-100 pt-6">
                <div className="font-semibold text-zinc-900 mb-2">What's new</div>
                {release!.notes}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-zinc-50 py-16 sm:py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-10 sm:mb-14"
          >
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 mb-3">
              Run a real competition, start to finish
            </h2>
            <p className="text-sm sm:text-base text-zinc-500">
              Built for technical officials, by people who've run national meets - not a scoreboard app with extra
              steps.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto">
            {FEATURES.map(({ icon: Icon, title, description }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-zinc-100 p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-[#407bff] text-white flex items-center justify-center mb-4">
                  <Icon size={18} />
                </div>
                <h3 className="font-semibold text-zinc-900 mb-1.5">{title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-16 sm:py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <Users size={28} className="mx-auto text-[#407bff] mb-4" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mb-3">
              Built for technical officials and federations
            </h2>
            <p className="text-sm sm:text-base text-zinc-500">
              Whether you're running a club meet or a national championship, LiftSync gives your technical team a
              single tool for weigh-in, judging, and live broadcast - with every result backed by automatic Sinclair
              scoring and official ranking rules.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
