'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, AlertCircle, Package, Palette, Globe, Megaphone } from 'lucide-react'
import { DECISIONS, FORMULA_A, FORMULA_B } from '@/lib/tree-data'

interface ImpactPanelProps {
  decisions: Record<string, string>
}

export function ImpactPanel({ decisions }: ImpactPanelProps) {
  const safeDecisions = decisions ?? {}
  const flavorChoice = safeDecisions['decision_flavor']
  const profileChoice = safeDecisions['decision_profile']
  const brandChoice = safeDecisions['decision_brand']

  const decisionCount = Object.keys(safeDecisions)?.length ?? 0
  if (decisionCount === 0) return null

  const getActiveImpacts = () => {
    const impacts: Array<{ icon: React.ComponentType<any>; category: string; text: string }> = []

    if (profileChoice) {
      const profileDecision = DECISIONS?.find((d: any) => d?.nodeId === 'decision_profile')
      const chosen = profileDecision?.options?.find((o: any) => o?.id === profileChoice)
      if (chosen) {
        (chosen.impacts ?? []).forEach((impact: string) => {
          impacts.push({ icon: Package, category: 'Profile', text: impact })
        })
      }
    }

    if (flavorChoice) {
      const flavorDecision = DECISIONS?.find((d: any) => d?.nodeId === 'decision_flavor')
      const chosen = flavorDecision?.options?.find((o: any) => o?.id === flavorChoice)
      if (chosen) {
        (chosen.impacts ?? []).forEach((impact: string) => {
          impacts.push({ icon: Palette, category: 'Flavor', text: impact })
        })
      }
    }

    if (brandChoice) {
      const brandDecision = DECISIONS?.find((d: any) => d?.nodeId === 'decision_brand')
      const chosen = brandDecision?.options?.find((o: any) => o?.id === brandChoice)
      if (chosen) {
        (chosen.impacts ?? []).forEach((impact: string) => {
          impacts.push({ icon: brandChoice === 'mannie_punch' ? Megaphone : Globe, category: 'Brand', text: impact })
        })
      }
    }

    return impacts
  }

  const impacts = getActiveImpacts()

  // Show formula details based on profile choice
  const showFormulaA = profileChoice === 'option_a'
  const showFormulaB = profileChoice === 'option_b'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-primary" />
          Downstream Impact
        </h3>

        <div className="space-y-2">
          {impacts.map((item: any, i: number) => {
            const ItemIcon = item?.icon ?? ArrowRight
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50"
              >
                <ItemIcon className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    {item?.category ?? ''}
                  </span>
                  <p className="text-sm text-foreground">{item?.text ?? ''}</p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Formula detail tables */}
        {(showFormulaA || showFormulaB) && (
          <div className="space-y-3 mt-4">
            <h4 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">
              Active Ingredients (per serving)
            </h4>
            {showFormulaA && (
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
                  Option A: {FORMULA_A?.name ?? ''}
                </div>
                <div className="divide-y divide-border">
                  {(FORMULA_A?.actives ?? []).map((a: any, i: number) => (
                    <div key={i} className="flex justify-between px-3 py-1.5 text-xs">
                      <span className="text-foreground">{a?.name ?? ''}</span>
                      <span className="text-muted-foreground font-mono">{a?.amount ?? ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {showFormulaB && (
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="bg-accent/10 px-3 py-2 text-xs font-bold text-accent">
                  Option B: {FORMULA_B?.name ?? ''}
                </div>
                <div className="divide-y divide-border">
                  {(FORMULA_B?.actives ?? []).map((a: any, i: number) => (
                    <div key={i} className="flex justify-between px-3 py-1.5 text-xs">
                      <span className="text-foreground">{a?.name ?? ''}</span>
                      <span className="text-muted-foreground font-mono">{a?.amount ?? ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
