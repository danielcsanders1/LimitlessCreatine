'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, RotateCcw, ListChecks } from 'lucide-react'
import { DECISIONS } from '@/lib/tree-data'

interface SummaryPanelProps {
  decisions: Record<string, string>
  notes: Record<string, string>
  onNoteChange: (nodeId: string, note: string) => void
  onUnselect: (nodeId: string) => void
  storageError: boolean
  onReset: () => void
}

export function SummaryPanel({ decisions, notes, onNoteChange, onUnselect, storageError, onReset }: SummaryPanelProps) {
  const safeDecisions = decisions ?? {}
  const totalDecisions = DECISIONS?.length ?? 0
  const madeCount = Object.keys(safeDecisions)?.length ?? 0
  const pendingCount = totalDecisions - madeCount

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-primary" />
          Decision Summary
        </h3>
        <button
          onClick={() => { if (window.confirm('Reset all decisions and permanently clear their notes in this browser?')) onReset() }}
          className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{madeCount} of {totalDecisions} decisions made</span>
          <span className="font-mono text-primary">{Math.round((madeCount / Math.max(totalDecisions, 1)) * 100)}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(madeCount / Math.max(totalDecisions, 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
          />
        </div>
      </div>

      <p className="text-xs text-muted-foreground">Notes auto-save in this browser only and stay when you unselect a decision.</p>
      {storageError && <p role="alert" className="text-sm text-destructive">Unable to save locally. Copy your notes before leaving or reloading.</p>}
      {/* Decision list */}
      <div className="space-y-2">
        {(DECISIONS ?? []).map((d: any) => {
          const chosen = safeDecisions[d?.nodeId ?? '']
          const chosenOption = chosen ? d?.options?.find((o: any) => o?.id === chosen) : null

          return (
            <div
              key={d?.nodeId ?? 'unknown'}
              className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${
                chosen ? 'bg-emerald-500/10' : 'bg-amber-500/5'
              }`}
            >
              {chosen ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-foreground">
                  {d?.question ?? ''}
                </span>
                {chosenOption && (
                  <span className="block text-xs text-emerald-400 mt-0.5">
                    → {chosenOption?.label ?? ''}
                  </span>
                )}
                {!chosen && (
                  <span className="block text-xs text-amber-400/80 mt-0.5">
                    {d.nodeId !== 'decision_profile' && !safeDecisions.decision_profile ? 'Waiting on active profile' : 'Pending'}
                  </span>
                )}
                {chosen && (
                  <button type="button" onClick={() => onUnselect(d.nodeId)} aria-label={`Unselect ${chosenOption?.label ?? 'decision'}`} className="mt-2 text-xs font-semibold text-primary underline underline-offset-4">
                    Unselect
                  </button>
                )}
                <label htmlFor={`summary-note-${d.nodeId}`} className="block mt-3 text-xs font-semibold text-foreground">Decision notes</label>
                <textarea id={`summary-note-${d.nodeId}`} value={notes[d.nodeId] ?? ''} onChange={(event) => onNoteChange(d.nodeId, event.target.value)} rows={3} placeholder="Add rationale, questions or next steps…" className="mt-1 w-full rounded-lg border border-input bg-background p-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y" />
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
