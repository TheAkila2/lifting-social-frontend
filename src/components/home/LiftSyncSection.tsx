'use client'

import { motion } from 'framer-motion'
import { Trophy, Activity, Monitor } from 'lucide-react'

const FEATURES = [
  { icon: Trophy, label: 'Full competition setup' },
  { icon: Activity, label: 'Live judging & Sinclair scoring' },
  { icon: Monitor, label: 'Venue broadcast screens' },
]

export default function LiftSyncSection() {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="rounded-3xl border border-zinc-100 shadow-soft bg-white px-5 py-8 sm:px-10 sm:py-12 md:px-14 md:py-14">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="order-2 md:order-1 relative w-full aspect-video rounded-2xl overflow-hidden shadow-card-hover bg-zinc-100"
            >
              <iframe
                src="https://www.youtube.com/embed/yshNW9FsQ1I"
                title="LiftSync - Future of Weightlifting Competition Management | Official Introduction by Akila Jayakody"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="order-1 md:order-2 text-center md:text-left flex flex-col justify-center items-center md:items-start"
            >
              <span className="text-xs font-semibold tracking-widest uppercase text-[#407bff]">
                A LiftingSocial product
              </span>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900 mt-1.5 mb-3">
                Run a real competition, start to finish
              </h2>
              <p className="text-sm sm:text-base text-zinc-500 mx-auto md:mx-0 mb-6">
                LiftSync is Olympic weightlifting competition management software, built for competition organizers,
                technical officials, and federations - weigh-ins, live judging, and venue broadcast screens from one
                desktop app, fully offline.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-7 sm:mb-8 mx-auto md:mx-0">
                {FEATURES.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-2.5 p-3 rounded-xl bg-zinc-50 border border-zinc-100 text-left"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#407bff]/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#407bff]" />
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-zinc-700 leading-snug">{label}</span>
                  </div>
                ))}
              </div>

              <a
                href="https://liftsync.theliftingsocial.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#407bff] hover:bg-[#2f63e0] text-white text-sm font-semibold transition-colors"
              >
                Visit LiftSync
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
