interface BurstProps {
  className?: string
}

export function Burst({ className = '' }: BurstProps) {
  return (
    <svg className={`burst ${className}`.trim()} viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x="89"
          y="1"
          width="22"
          height="198"
          fill="currentColor"
          transform={`rotate(${i * 30} 100 100)`}
        />
      ))}
    </svg>
  )
}
