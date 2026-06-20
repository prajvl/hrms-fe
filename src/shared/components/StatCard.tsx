import { type LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: number
  trendLabel?: string
  subtitle?: string
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info' | 'purple'
  className?: string
  iconBg?: string
}

const variantMap = {
  default: { icon: 'bg-primary-50 text-primary', text: 'text-primary' },
  success: { icon: 'bg-green-50 text-green-600', text: 'text-green-600' },
  danger:  { icon: 'bg-red-50 text-red-500',     text: 'text-red-500'  },
  warning: { icon: 'bg-amber-50 text-amber-600',  text: 'text-amber-600'},
  info:    { icon: 'bg-blue-50 text-blue-600',    text: 'text-blue-600' },
  purple:  { icon: 'bg-primary-50 text-primary',  text: 'text-primary'  },
}

export function StatCard({ title, value, icon: Icon, trend, trendLabel, subtitle, variant = 'default', className }: StatCardProps) {
  const colors = variantMap[variant]
  const isPositive = trend !== undefined && trend >= 0

  return (
    <div className={cn('card flex flex-col gap-3', className)}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</p>
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colors.icon)}>
          <Icon size={20} />
        </div>
      </div>

      <div>
        <p className="text-3xl font-bold text-gray-900 leading-none">{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>

      {trend !== undefined && (
        <div className={cn('flex items-center gap-1 text-xs font-semibold', isPositive ? 'text-green-600' : 'text-red-500')}>
          {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          <span>{isPositive ? '+' : ''}{trend}%</span>
          {trendLabel && <span className="text-gray-400 font-normal">{trendLabel}</span>}
        </div>
      )}
    </div>
  )
}
