import type { ComponentProps } from 'react'
import styles from './Button.module.css'

export function Button({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    />
  )
}
