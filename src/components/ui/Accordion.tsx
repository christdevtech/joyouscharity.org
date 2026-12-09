'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { AppIcon } from '@/components/Icons/AppIcon'
import { cn } from '@/lib/utils'

export interface AccordionItemData {
  id: string
  title: string
  content: string
  icon?: string | null
}

export const Accordion: React.FC<{ items: AccordionItemData[]; className?: string }> = ({
  items,
  className,
}) => {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null)

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item) => {
        const isOpen = openId === item.id
        return (
          <div
            key={item.id}
            className={cn(
              'overflow-hidden rounded-2xl border bg-white transition',
              isOpen ? 'border-[#A20019]/35 shadow-md' : 'border-neutral-200 hover:border-neutral-300',
            )}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <div className="flex items-center gap-3">
                {item.icon && (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#A20019]">
                    <AppIcon name={item.icon} size={18} />
                  </span>
                )}
                <span className="font-display text-base font-bold text-[#18141A]">
                  {item.title}
                </span>
              </div>
              <ChevronDown
                size={18}
                className={cn(
                  'shrink-0 text-neutral-500 transition-transform duration-200',
                  isOpen && 'rotate-180 text-[#A20019]',
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-neutral-100 px-5 py-4 text-sm leading-relaxed text-[#524B57] whitespace-pre-line">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

export default Accordion
