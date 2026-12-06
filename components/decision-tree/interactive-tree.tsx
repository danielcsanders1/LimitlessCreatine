'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { TreeNodeCard } from './tree-node'
import { FlowConnector } from './flow-connector'
import { DecisionModal } from './decision-modal'
import { ImpactPanel } from './impact-panel'
import { SummaryPanel } from './summary-panel'
import { useTreeState } from '@/lib/use-tree-state'
import { NODES, DECISIONS } from '@/lib/tree-data'
import type { Decision } from '@/lib/tree-data'
import { Rocket, Zap } from 'lucide-react'

// Define the main pipeline and parallel track
const MAIN_PIPELINE = [
  'submitted', 'decision_profile', 'benchtop', 'decision_flavor', 'costing',
  'decision_brand', 'procurement',
  'pilot', 'formula_approval', 'design_print', 'launch', 'reorder_gate',
]
const PARALLEL_NODE = 'parallel_marketing'

export function InteractiveTree() {
  const {
    state, mounted, makeDecision, resetAll, unselectDecision, updateNote, storageError,
    isDecisionMade, getDecision,
  } = useTreeState()

  const [activeDecision, setActiveDecision] = useState<Decision | null>(null)

  const handleNodeClick = useCallback((nodeId: string) => {
    if (nodeId !== 'decision_profile' && !state.decisions.decision_profile) return
    const decision = DECISIONS?.find((d: any) => d?.nodeId === nodeId)
    if (decision) {
      setActiveDecision(decision)
    }
  }, [state.decisions.decision_profile])

  const handleChoose = useCallback((optionId: string) => {
    if (activeDecision?.nodeId) {
      makeDecision(activeDecision.nodeId, optionId)
    }
  }, [activeDecision, makeDecision])

  const handleCloseModal = useCallback(() => {
    setActiveDecision(null)
  }, [])

  const safeDecisions = state?.decisions ?? {}
  const safeStatuses = state?.stepStatuses ?? {}
  const profileChoice = safeDecisions.decision_profile
  const profileScope = profileChoice === 'option_a' ? 'Creatine + Multi' : profileChoice === 'option_b' ? 'Creatine + Urolithin A + CoQ10' : undefined

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const getNodeById = (id: string) => NODES?.find((n: any) => n?.id === id)
  const parallelNode = getNodeById(PARALLEL_NODE)

  const getChosenLabel = (nodeId: string): string | undefined => {
    const choice = getDecision(nodeId)
    if (!choice) return undefined
    const dec = DECISIONS?.find((d: any) => d?.nodeId === nodeId)
    return dec?.options?.find((o: any) => o?.id === choice)?.label
  }

  // Show parallel track branching from the brand decision
  const brandIndex = MAIN_PIPELINE.indexOf('decision_brand')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1200px] mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-base tracking-tight text-foreground">Launch Decision Tree</h1>
              <p className="text-xs text-muted-foreground">Gwella / DCStartup · Gummy Product Roadmap</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {Object.keys(safeDecisions)?.length ?? 0} of {DECISIONS?.length ?? 0} decided
            </span>
            <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:block">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                style={{ width: `${((Object.keys(safeDecisions)?.length ?? 0) / Math.max(DECISIONS?.length ?? 1, 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-[1200px] mx-auto px-4 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Everyday Wellness · Launch Roadmap</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-foreground">
            Better daily routines. <span className="text-primary">Start with the formula.</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            A wellness brand for everyday people pursuing a healthier life — not just boxers or athletes. Choose the active profile first; then review flavor, costing and packaging for that formula.
          </p>
          <div className="mt-5 p-4 rounded-xl bg-primary/5 border border-primary/20 text-sm">
            <p className="font-semibold text-foreground">Active profile → benchtop & flavor → costing → packaging & pilot</p>
            <p className="mt-2 text-muted-foreground">{profileScope ? `Current scope: ${profileScope}.` : 'Start at Decision 1. Flavor and name decisions unlock after a profile is chosen.'}</p>
            <p className="mt-2 text-xs text-muted-foreground">Changing the profile resets flavor approval and downstream readiness for review. Your chosen brand name is retained; label requirements update to the new formula.</p>
          </div>
        </motion.div>
      </div>

      {/* Main content */}
      <div className="max-w-[1200px] mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tree column */}
          <div className="lg:col-span-2">
            <div className="space-y-0">
              {MAIN_PIPELINE.map((nodeId: string, index: number) => {
                const baseNode = getNodeById(nodeId)
                if (!baseNode) return null
                const scoped = ['benchtop', 'decision_flavor', 'costing', 'procurement', 'pilot', 'formula_approval', 'design_print'].includes(nodeId)
                const node = scoped && profileScope ? { ...baseNode, description: `${baseNode.description} Scope: ${profileScope}.` } : baseNode

                const isDecision = node.type === 'decision'
                const decisionMade = isDecisionMade(nodeId)
                const status = safeStatuses[nodeId] ?? node?.status ?? 'not_started'
                const chosenLabel = getChosenLabel(nodeId)

                return (
                  <div key={nodeId}>
                    {index > 0 && (
                      <FlowConnector
                        isActive={status === 'done' || status === 'in_progress'}
                      />
                    )}

                    {/* Show parallel branch after brand decision */}
                    {index === brandIndex + 1 && parallelNode && (
                      <div className="mb-2">
                        <div className="flex items-stretch gap-3">
                          <div className="flex-1">
                            <TreeNodeCard
                              node={node}
                              status={status}
                              isDecision={isDecision}
                              isDecisionMade={decisionMade}
                              isActive={isDecision && !decisionMade}
                              chosenLabel={chosenLabel}
                              onClick={() => handleNodeClick(nodeId)}
                            />
                          </div>
                          <div className="flex flex-col items-center justify-center px-1">
                            <div className="w-8 h-0.5 bg-blue-400/30" />
                            <span className="text-[8px] text-blue-400/60 font-bold uppercase tracking-widest rotate-0 my-1">parallel</span>
                            <div className="w-8 h-0.5 bg-blue-400/30" />
                          </div>
                          <div className="flex-1">
                            <TreeNodeCard
                              node={parallelNode}
                              status={safeStatuses[PARALLEL_NODE] ?? 'not_started'}
                              isDecision={false}
                              isDecisionMade={false}
                              isActive={false}
                              onClick={() => {}}
                            />
                          </div>
                        </div>
                        {/* Continue connector from main pipeline only */}
                        <FlowConnector isActive={false} />
                        {/* Next node after parallel split handled by loop continuation */}
                        {(() => {
                          const nextIndex = index + 1
                          const nextId = MAIN_PIPELINE[nextIndex]
                          const nextNode = nextId ? getNodeById(nextId) : null
                          if (!nextNode) return null
                          const nextStatus = safeStatuses[nextId ?? ''] ?? nextNode?.status ?? 'not_started'
                          const nextIsDecision = nextNode?.type === 'decision'
                          const nextDecisionMade = nextId ? isDecisionMade(nextId) : false
                          const nextChosenLabel = nextId ? getChosenLabel(nextId) : undefined
                          // This renders the node after procurement inline
                          // but only if we haven't already rendered it in the loop
                          return null // Let the main loop handle it
                        })()}
                      </div>
                    )}

                    {/* Regular node (not part of parallel split) */}
                    {index !== brandIndex + 1 && (
                      <TreeNodeCard
                        node={node}
                        status={status}
                        isDecision={isDecision}
                        isDecisionMade={decisionMade}
                        isActive={isDecision && !decisionMade}
                        chosenLabel={chosenLabel}
                        blockedReason={isDecision && nodeId !== 'decision_profile' && !safeDecisions.decision_profile ? 'Select the active profile first to unlock this decision.' : undefined}
                        onClick={() => handleNodeClick(nodeId)}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-6">
            <SummaryPanel
              decisions={safeDecisions}
              notes={state.notes}
              onNoteChange={updateNote}
              onUnselect={unselectDecision}
              storageError={storageError}
              onReset={resetAll}
            />

            <div className="rounded-xl border border-border bg-card p-5">
              <ImpactPanel decisions={safeDecisions} />
              {Object.keys(safeDecisions)?.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">Make a decision to see downstream impacts</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Decision Modal */}
      {activeDecision && (
        <DecisionModal
          decision={activeDecision}
          currentChoice={getDecision(activeDecision?.nodeId ?? '')}
          onChoose={handleChoose}
          onUnselect={() => unselectDecision(activeDecision.nodeId)}
          note={state.notes[activeDecision.nodeId] ?? ''}
          onNoteChange={(note) => updateNote(activeDecision.nodeId, note)}
          storageError={storageError}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}
