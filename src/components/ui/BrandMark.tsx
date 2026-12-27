export function BrandMark() {
  return (
    <svg className="brand-icon" viewBox="0 0 46 32" aria-hidden="true" fill="currentColor">
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${9 + i * 7.8} 1h5.1l-9 30H${i * 7.8}z`} />
      ))}
    </svg>
  )
}
