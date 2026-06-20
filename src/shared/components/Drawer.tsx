import { X } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '@/shared/lib/utils'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  width?: string
}

export function Drawer({ open, onClose, title, description, children, footer, width = 'max-w-lg' }: DrawerProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <div className={cn('relative bg-white h-full shadow-dropdown flex flex-col w-full animate-slide-in', width)}>
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-gray-100">
              <div>
                {title && <h3 className="text-lg font-bold text-gray-900">{title}</h3>}
                {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors flex-shrink-0">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="p-6 border-t border-gray-100 bg-gray-50">{footer}</div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
