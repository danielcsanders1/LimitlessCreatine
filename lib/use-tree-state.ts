'use client'

import { useState, useEffect, useCallback } from 'react'
import { DECISIONS, type StepStatus } from './tree-data'

const STORAGE_KEY = 'gummy-decision-tree-state'

export interface TreeState {
  decisions: Record<string, string> // nodeId -> optionId
  stepStatuses: Record<string, StepStatus>
  notes: Record<string, string>
}

const DEFAULT_STATE: TreeState = {
  decisions: {},
  notes: {},
  stepStatuses: {
    submitted: 'done',
    benchtop: 'in_progress',
  },
}

function loadState(): TreeState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      const notes = Object.fromEntries(DECISIONS.flatMap(({ nodeId }) =>
        typeof parsed?.notes?.[nodeId] === 'string' ? [[nodeId, parsed.notes[nodeId]]] : []
      ))
      const decisions = Object.fromEntries(DECISIONS.flatMap((decision) => {
        const choice = parsed?.decisions?.[decision.nodeId]
        return decision.options.some((option) => option.id === choice) ? [[decision.nodeId, choice]] : []
      }))
      if (parsed?.decisions?.decision_profile && !decisions.decision_profile) {
        // Retire obsolete profiles and formula-specific approvals; retain the independent name.
        const retained: Record<string, string> = decisions.decision_brand ? { decision_brand: decisions.decision_brand } : {}
        return { decisions: retained, notes, stepStatuses: { ...DEFAULT_STATE.stepStatuses } }
      }
      return {
        decisions: decisions.decision_profile ? decisions : decisions.decision_brand ? { decision_brand: decisions.decision_brand } : {},
        notes,
        stepStatuses: { ...DEFAULT_STATE.stepStatuses, ...(parsed?.stepStatuses ?? {}) },
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_STATE
}

export function useTreeState() {
  const [state, setState] = useState<TreeState>(DEFAULT_STATE)
  const [mounted, setMounted] = useState(false)
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    setState(loadState())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        setStorageError(false)
      } catch (error) {
        console.error('Unable to save decision notes and choices in this browser', error)
        setStorageError(true)
      }
    }
  }, [state, mounted])

  const makeDecision = useCallback((nodeId: string, optionId: string) => {
    setState((prev: TreeState) => {
      const decision = DECISIONS.find((item) => item.nodeId === nodeId)
      if (!decision?.options.some((option) => option.id === optionId)) return prev
      if (nodeId !== 'decision_profile' && !prev.decisions.decision_profile) return prev
      if (prev.decisions[nodeId] === optionId) return prev
      const decisions = { ...prev.decisions, [nodeId]: optionId }
      const stepStatuses = { ...prev.stepStatuses }
      if (nodeId === 'decision_profile') {
        // Taste approval is formula-specific. Keep the independently chosen name.
        delete decisions.decision_flavor
        for (const id of ['costing', 'procurement', 'pilot', 'formula_approval', 'design_print', 'launch', 'reorder_gate', 'parallel_marketing']) {
          stepStatuses[id] = 'not_started'
        }
      }
      return { ...prev, decisions, stepStatuses }
    })
  }, [])

  const unselectDecision = useCallback((nodeId: string) => {
    setState((prev) => {
      if (!DECISIONS.some((decision) => decision.nodeId === nodeId) || !prev.decisions[nodeId]) return prev
      const decisions = { ...prev.decisions }
      const stepStatuses = { ...prev.stepStatuses }
      delete decisions[nodeId]
      if (nodeId === 'decision_profile') delete decisions.decision_flavor
      const affected = nodeId === 'decision_brand'
        ? ['procurement', 'design_print', 'launch', 'reorder_gate', 'parallel_marketing']
        : ['costing', 'procurement', 'pilot', 'formula_approval', 'design_print', 'launch', 'reorder_gate', 'parallel_marketing']
      for (const id of affected) stepStatuses[id] = 'not_started'
      return { ...prev, decisions, stepStatuses }
    })
  }, [])

  const updateNote = useCallback((nodeId: string, note: string) => {
    if (!DECISIONS.some((decision) => decision.nodeId === nodeId)) return
    setState((prev) => ({ ...prev, notes: { ...prev.notes, [nodeId]: note } }))
  }, [])

  const updateStepStatus = useCallback((nodeId: string, status: StepStatus) => {
    setState((prev: TreeState) => ({
      ...prev,
      stepStatuses: { ...prev.stepStatuses, [nodeId]: status },
    }))
  }, [])

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE)
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // ignore
      }
    }
  }, [])

  const isDecisionMade = useCallback((nodeId: string): boolean => {
    return !!(state?.decisions?.[nodeId])
  }, [state])

  const getDecision = useCallback((nodeId: string): string | undefined => {
    return state?.decisions?.[nodeId]
  }, [state])

  return {
    state,
    mounted,
    makeDecision,
    unselectDecision,
    updateNote,
    storageError,
    updateStepStatus,
    resetAll,
    isDecisionMade,
    getDecision,
  }
}
