'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { Eye, AlertCircle } from 'lucide-react'
import { MOCKUP_IMAGES } from '@/lib/tree-data'

interface MockupSectionProps {
  brandChoice: string | undefined
  profileChoice: string | undefined
}

const ALL_MOCKUPS = [
  { brand: 'mannie_punch', profile: 'option_a', label: 'Mannie Punch · Creatine + Multi' },
  { brand: 'knockout_punch', profile: 'option_a', label: 'Knockout Punch · Creatine + Multi' },
  { brand: 'mannie_punch', profile: 'option_b', label: 'Mannie Punch · Creatine + Urolithin A + CoQ10' },
  { brand: 'knockout_punch', profile: 'option_b', label: 'Knockout Punch · Creatine + Urolithin A + CoQ10' },
]

export function MockupSection({ brandChoice, profileChoice }: MockupSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const displayMockups = ALL_MOCKUPS.filter((mockup) => {
    if (brandChoice && mockup.brand !== brandChoice) return false
    return !profileChoice || mockup.profile === profileChoice
  })

  return (
    <motion.section id="packaging-teasers" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" /> Packaging Concept Teasers
          </h3>
          <p className="text-sm text-muted-foreground mt-2">Everyday wellness. A healthier-life mindset, beyond sport.</p>
        </div>
        <span className="text-xs text-primary bg-primary/10 px-3 py-2 rounded-lg">
          {!profileChoice ? 'Exploration only · choose an active profile first' : !brandChoice ? 'Profile selected · compare both name options' : 'Filtered to your profile and name'}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Black-and-orange accents and the red, blue and yellow MP emblem reference your supplied visuals. Welcoming everyday settings replace boxing imagery. Names, flavors and artwork remain subject to approval.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {displayMockups.map((mockup) => {
          const src = MOCKUP_IMAGES[mockup.brand][mockup.profile]
          return (
            <article key={src} data-mockup-profile={mockup.profile} data-mockup-brand={mockup.brand} className="rounded-xl border border-border bg-secondary/30 overflow-hidden">
              <div className="relative aspect-[4/3] bg-muted">
                {failedImages[src] ? <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Concept image could not load.</p> : (
                  <Image src={src} alt={`${mockup.label} everyday-wellness pouch and sachet concept`} fill className="object-contain" sizes="(max-width: 768px) 100vw, 560px" onError={() => { console.error('Packaging concept image failed to load:', src); setFailedImages((previous) => ({ ...previous, [src]: true })) }} />
                )}
              </div>
              <div className="p-4 flex flex-wrap gap-2 items-center justify-between">
                <p className="text-sm font-semibold text-foreground">{mockup.label}</p>
                <span className="text-[10px] uppercase tracking-wider text-amber-400">Display concept only</span>
              </div>
            </article>
          )
        })}
      </div>
      <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
        <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-muted-foreground"><span className="font-semibold text-amber-400">Concept Only.</span> AI-generated visual direction, including a stylized rendering of the supplied emblem; not final logo artwork or print-ready packaging. Fruit and gummy colors are illustrative, not approved flavors. Final artwork requires formula, flavor, name and proof approval.</p>
      </div>
    </motion.section>
  )
}
