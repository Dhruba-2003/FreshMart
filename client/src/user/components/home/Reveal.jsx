import { useEffect, useRef, useState } from 'react'

/**
 * Keeps scroll motion small and optional: content remains fully usable when a
 * visitor asks the operating system to reduce motion.
 */
export default function Reveal({ as: Tag = 'section', children, className = '', stagger = false }) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (!node || prefersReducedMotion || !('IntersectionObserver' in window)) {
      setIsVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -9%', threshold: 0.08 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={`reveal ${isVisible ? 'reveal--visible' : ''} ${stagger ? 'reveal--stagger' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}
