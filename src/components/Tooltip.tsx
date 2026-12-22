import { useCallback, useId, useRef, useState, type ReactNode } from 'react'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
}

export function Tooltip({ content, children }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const tipId = useId()
  const wrapRef = useRef<HTMLSpanElement>(null)

  const show = pinned || open

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false)
        setOpen(false)
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setPinned((p) => !p)
      }
    },
    [],
  )

  return (
    <span
      ref={wrapRef}
      className="tooltip-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => !pinned && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false)
          setPinned(false)
        }
      }}
      onKeyDown={onKeyDown}
    >
      <span
        tabIndex={0}
        role="button"
        aria-describedby={show ? tipId : undefined}
        className="tooltip-trigger"
        onClick={() => setPinned((p) => !p)}
      >
        {children}
      </span>
      {show && (
        <span id={tipId} role="tooltip" className="tooltip-panel">
          {content}
        </span>
      )}
    </span>
  )
}