'use client'

import { motion } from 'framer-motion'

interface FlowConnectorProps {
  isActive?: boolean
  isDashed?: boolean
  label?: string
}

export function FlowConnector({ isActive, isDashed, label }: FlowConnectorProps) {
  return (
    <div className="flex flex-col items-center py-1">
      <div className="relative">
        <div
          className={`
            w-0.5 h-8 mx-auto
            ${isDashed ? 'border-l-2 border-dashed' : ''}
            ${isActive
              ? isDashed ? 'border-blue-400/60' : 'bg-primary/60'
              : isDashed ? 'border-muted-foreground/20' : 'bg-muted-foreground/20'
            }
            ${!isDashed ? '' : 'bg-transparent'}
          `}
        />
        {!isDashed && isActive && (
          <motion.div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-2 rounded-full bg-primary"
            animate={{ y: [0, 24, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>
      {label && (
        <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-0.5">
          {label}
        </span>
      )}
      <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-muted-foreground/20" />
    </div>
  )
}
