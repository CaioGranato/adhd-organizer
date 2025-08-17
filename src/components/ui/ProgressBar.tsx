import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/cn'

interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  showValue?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'rainbow'
  animated?: boolean
  label?: string
}

const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(({
  className,
  value,
  max = 100,
  showValue = false,
  size = 'md',
  variant = 'default',
  animated = false,
  label,
  ...props
}, ref) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  
  const containerClasses = [
    'w-full bg-gray-200 rounded-full overflow-hidden',
    'shadow-inner'
  ]

  const sizes = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  }

  const variants = {
    default: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    danger: 'bg-red-600',
    rainbow: 'bg-gradient-to-r from-purple-500 via-pink-500 to-red-500'
  }

  const progressClasses = [
    'h-full transition-all duration-500 ease-out',
    'relative overflow-hidden',
    variants[variant],
    animated && 'animate-pulse'
  ]

  return (
    <div className="w-full space-y-2">
      {(label || showValue) && (
        <div className="flex justify-between items-center">
          {label && (
            <span className="text-sm font-medium text-gray-700">{label}</span>
          )}
          {showValue && (
            <span className="text-sm text-gray-600">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      
      <div
        ref={ref}
        className={cn(containerClasses, sizes[size], className)}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        {...props}
      >
        <div
          className={cn(progressClasses)}
          style={{ width: `${percentage}%` }}
        >
          {animated && (
            <div className="absolute inset-0 bg-white/20 animate-pulse" />
          )}
          
          {/* Shine effect for visual appeal */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 animate-shimmer" />
        </div>
      </div>
    </div>
  )
})

ProgressBar.displayName = 'ProgressBar'

export default ProgressBar