'use client'

import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { motion, type MotionProps } from 'framer-motion'
import * as React from 'react'

import { cn } from '@/lib/utils'
import { LoaderCircle } from 'lucide-react'

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer overflow-hidden",
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-b from-primary via-primary to-primary/90 text-primary-foreground shadow-lg hover:shadow-xl before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/20 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
        destructive:
          'bg-gradient-to-b from-destructive via-destructive to-destructive/90 text-white shadow-lg hover:shadow-xl focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/20 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
        outline:
          'border bg-gradient-to-b from-background via-background to-background/95 hover:bg-gradient-to-b hover:from-primary hover:via-primary hover:to-primary/90 hover:text-white shadow-sm hover:shadow-lg text-primary before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/10 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
        secondary:
          'bg-gradient-to-b from-secondary via-secondary to-secondary/90 text-secondary-foreground shadow-sm hover:shadow-md before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/15 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
        ghost:
          'hover:bg-gradient-to-b hover:from-accent hover:via-accent hover:to-accent/90 hover:text-accent-foreground dark:hover:from-accent/50 dark:hover:via-accent/50 dark:hover:to-accent/40 before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/10 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

const Loading = () => {
  return (
    <motion.div
      className="flex items-center justify-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <LoaderCircle className="animate-spin" />
    </motion.div>
  )
}

// Ripple effect component
const Ripple = ({ x, y, size }: { x: number; y: number; size: number }) => {
  return (
    <motion.span
      className="pointer-events-none absolute rounded-full bg-white/30"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size
      }}
      initial={{ scale: 0, opacity: 1 }}
      animate={{ scale: 4, opacity: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    />
  )
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  asChild?: boolean
  isLoading?: boolean
  disableAnimation?: boolean
  disableRipple?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps & MotionProps>(
  (
    {
      className,
      variant,
      size,
      type = 'button',
      asChild = false,
      disabled = false,
      isLoading = false,
      disableAnimation = false,
      disableRipple = false,
      onClick,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = React.useState<Array<{ id: number; x: number; y: number; size: number }>>([])
    const buttonRef = React.useRef<HTMLButtonElement>(null)

    React.useImperativeHandle(ref, () => buttonRef.current!)

    const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disableRipple || disabled || isLoading) return

      const button = buttonRef.current
      if (!button) return

      const rect = button.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height)
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      const newRipple = {
        id: Date.now(),
        x,
        y,
        size
      }

      setRipples(prev => [...prev, newRipple])

      // Remove ripple after animation
      setTimeout(() => {
        setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id))
      }, 600)
    }

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      createRipple(event)
      onClick?.(event)
    }

    const Comp: any = asChild ? Slot : motion.button

    // Enhanced animation variants
    const animationVariants = {
      initial: { scale: 1 },
      hover: {
        scale: disableAnimation ? 1 : 1.02,
        transition: { duration: 0.2, ease: 'easeInOut' }
      },
      tap: {
        scale: disableAnimation ? 1 : 0.95,
        transition: { duration: 0.1, ease: 'easeInOut' }
      },
      disabled: {
        scale: 1,
        transition: { duration: 0.2 }
      }
    }

    // Animation props for motion.button
    const motionProps = disableAnimation
      ? {}
      : {
          variants: animationVariants,
          initial: 'initial',
          whileHover: disabled || isLoading ? 'disabled' : 'hover',
          whileTap: disabled || isLoading ? 'disabled' : 'tap',
          animate: isLoading ? { scale: 1 } : 'initial',
          transition: { duration: 0.2, ease: 'easeInOut' }
        }

    return (
      <Comp
        ref={buttonRef}
        disabled={disabled || isLoading}
        className={cn(`${(disabled || isLoading) && 'cursor-not-allowed'}`, buttonVariants({ variant, size, className }))}
        type={type}
        onClick={handleClick}
        {...(asChild ? {} : motionProps)}
        {...props}
      >
        {/* Shine effect */}
        {!disableAnimation && variant !== 'link' && (
          <motion.div
            className="absolute inset-0 translate-x-[-200%] -skew-x-12 bg-linear-to-r from-transparent via-white/20 to-transparent"
            animate={{
              translateX: ['200%', '-200%']
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 3,
              ease: 'easeInOut'
            }}
          />
        )}

        {/* Content */}
        <motion.span
          className="relative z-10 flex items-center gap-2"
          animate={isLoading ? { opacity: 0.7 } : { opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {props.children}
        </motion.span>

        {/* Loading spinner */}
        {isLoading && (
          <div className="relative z-10">
            <Loading />
          </div>
        )}

        {/* Ripple effects */}
        {ripples.map(ripple => (
          <Ripple key={ripple.id} x={ripple.x} y={ripple.y} size={ripple.size} />
        ))}
      </Comp>
    )
  }
)

Button.displayName = 'Button'

export { Button, buttonVariants }
