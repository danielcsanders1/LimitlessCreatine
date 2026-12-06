'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, AlertTriangle } from 'lucide-react'
import type { Decision, DecisionOption } from '@/lib/tree-data'

interface DecisionModalProps {
  decision: Decision | null
  currentChoice: string | undefined
  onChoose: (optionId: string) => void
  onUnselect: () => void
  note: string
  onNoteChange: (note: string) => void
  storageError: boolean
  onClose: () => void
}

export function DecisionModal({ decision, currentChoice, onChoose, onUnselect, note, onNoteChange, storageError, onClose }: DecisionModalProps) {
  if (!decision) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-border">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Decision Required</span>
              </div>
              <h2 className="font-display font-bold text-xl text-foreground">
                {decision?.question ?? ''}
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close decision"
              className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 pt-4">
            {currentChoice && <button type="button" onClick={onUnselect} className="text-sm text-primary font-semibold underline underline-offset-4">Unselect current choice</button>}
            <p className="mt-2 text-xs text-muted-foreground">Unselect returns this decision to pending and keeps your notes. Clearing the active profile also clears flavor approval; dependent readiness is reset.</p>
          </div>
          {/* Options */}
          <div className="p-6 space-y-4">
            {(decision?.options ?? []).map((option: DecisionOption) => {
              const isChosen = currentChoice === option?.id
              return (
                <motion.button
                  key={option?.id ?? 'unknown'}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => option?.id && onChoose(option.id)}
                  className={`
                    w-full text-left rounded-xl border-2 p-5 transition-all duration-200
                    ${isChosen
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-border bg-secondary/50 hover:border-primary/50 hover:bg-secondary'
                    }
                  `}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-display font-bold text-base text-foreground">
                        {option?.label ?? ''}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {option?.description ?? ''}
                      </p>
                    </div>
                    <div className={`
                      flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                      ${isChosen ? 'border-emerald-500 bg-emerald-500' : 'border-muted-foreground/30'}
                    `}>
                      {isChosen && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2.5 h-2.5 rounded-full bg-white"
                        />
                      )}
                    </div>
                  </div>

                  {/* Downstream impacts */}
                  <div className="mt-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-primary">
                      Downstream Impact
                    </div>
                    {(option?.impacts ?? []).map((impact: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <ArrowRight className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-primary" />
                        <span className="text-muted-foreground">{impact}</span>
                      </div>
                    ))}
                  </div>
                </motion.button>
              )
            })}
          </div>

          <div className="px-6 pb-6">
            <label htmlFor={`modal-note-${decision.nodeId}`} className="block text-sm font-semibold text-foreground">Decision notes</label>
            <textarea id={`modal-note-${decision.nodeId}`} value={note} onChange={(event) => onNoteChange(event.target.value)} rows={4} placeholder="Add rationale, questions or next steps…" className="mt-2 w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y" />
            <p className="mt-2 text-xs text-muted-foreground">Notes auto-save in this browser only, even without a selection.</p>
            {storageError && <p role="alert" className="mt-2 text-sm text-destructive">Unable to save locally. Copy your notes before leaving or reloading.</p>}
          </div>
          {/* Footer */}
          <div className="p-6 border-t border-border flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Confirm & Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
