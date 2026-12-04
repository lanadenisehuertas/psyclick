/*
 * Rolling digits: each digit is a column of 0-9 that slides to its value, so a
 * changing number rolls like a counter instead of swapping text.
 */
export function Odometer({ value, className = '' }: { value: string; className?: string }) {
  const chars = value.split('')
  return (
    <span className={`odo ${className}`} role="text" aria-label={value}>
      {chars.map((c, i) => {
        const key = chars.length - i
        if (!/\d/.test(c)) return <span key={key} className="odo-sym" aria-hidden="true">{c}</span>
        return (
          <span key={key} className="odo-col" aria-hidden="true">
            <span className="odo-strip" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
              {'0123456789'.split('').map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
