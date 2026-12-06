'use client'

import { motion } from 'framer-motion'
import {
  Beaker, FlaskConical, DollarSign, Package, Megaphone,
  Rocket, TrendingUp, CheckCircle2, CircleDot, Circle,
  ChevronRight, Award, Printer, ShieldCheck
} from 'lucide-react'
import type { TreeNode, StepStatus } from '@/lib/tree-data'

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  submitted: FlaskConical,
  benchtop: Beaker,
  decision_flavor: CircleDot,
  costing: DollarSign,
  decision_profile: CircleDot,
  decision_brand: CircleDot,
  procurement: Package,
  parallel_marketing: Megaphone,
  pilot: Beaker,
  formula_approval: ShieldCheck,
  design_print: Printer,
  launch: Rocket,
  reorder_gate: TrendingUp,
}

const STATUS_COLORS: Record<StepStatus, string> = {
  done: 'bg-emerald-500/20 border-emerald-500 text-emerald-400',
  in_progress: 'bg-blue-500/20 border-blue-500 text-blue-400',
  not_started: 'bg-secondary border-border text-muted-foreground',
}

const STATUS_LABELS: Record<StepStatus, string> = {
  done: 'Complete',
  in_progress: 'In Progress',
  not_started: 'Not Started',
}

interface TreeNodeCardProps {
  node: TreeNode
  status: StepStatus
  isDecision: boolean
  isDecisionMade: boolean
  isActive: boolean
  chosenLabel?: string
  blockedReason?: string
  onClick: () => void
}

export function TreeNodeCard({
  node,
  status,
  isDecision,
  isDecisionMade,
  isActive,
  chosenLabel,
  blockedReason,
  onClick,
}: TreeNodeCardProps) {
  const Icon = ICON_MAP[node?.id ?? ''] ?? Circle
  const effectiveStatus = status ?? 'not_started'
  const isParallel = node?.type === 'parallel'
  const isMilestone = node?.type === 'milestone'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="relative"
    >
      <button
        onClick={onClick}
        disabled={isDecision && !!blockedReason}
        data-node-id={node.id}
        className={`
          w-full text-left rounded-xl border-2 p-4 transition-all duration-200
          hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-ring
          ${blockedReason ? 'border-border bg-secondary/40 cursor-default' : isDecision && !isDecisionMade
            ? 'border-amber-500 bg-amber-500/10 animate-pulse-amber cursor-pointer'
            : isDecision && isDecisionMade
              ? 'border-emerald-500 bg-emerald-500/10'
              : isParallel
                ? 'border-blue-400/50 bg-blue-500/5 border-dashed'
                : isMilestone
                  ? 'border-primary/50 bg-primary/5'
                  : STATUS_COLORS[effectiveStatus]
          }
        `}
      >
        <div className="flex items-start gap-3">
          <div
            className={`
              flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
              ${isDecision
                ? isDecisionMade ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                : isMilestone
                  ? 'bg-primary/20 text-primary'
                  : isParallel
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-secondary text-muted-foreground'
              }
            `}
          >
            {isDecisionMade
              ? <CheckCircle2 className="w-5 h-5" />
              : <Icon className="w-5 h-5" />
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-bold text-sm leading-tight text-foreground">
                {node?.label ?? 'Unknown Step'}
              </h3>
              {isDecision && !isDecisionMade && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                  {blockedReason ? 'Waiting on profile' : 'Decision Needed'}
                </span>
              )}
              {isParallel && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400">
                  Parallel
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {node?.description ?? ''}
            </p>
            {blockedReason && <p className="text-xs text-amber-400 mt-2">{blockedReason}</p>}
            {isDecisionMade && chosenLabel && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
                <ChevronRight className="w-3 h-3" />
                <span className="font-semibold">Chosen: {chosenLabel}</span>
              </div>
            )}
            {!isDecision && (
              <div className="mt-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_COLORS[effectiveStatus]}`}>
                  {STATUS_LABELS[effectiveStatus]}
                </span>
              </div>
            )}
          </div>
        </div>
      </button>
    </motion.div>
  )
}
