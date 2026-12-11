import { useEffect, useState } from 'react'

function getEnd() {
  try {
    const saved = Number(sessionStorage.getItem('sw:sale-end'))
    if (saved > Date.now()) return saved
    const next = Date.now() + (3 * 60 + 25) * 60_000
    sessionStorage.setItem('sw:sale-end', String(next))
    return next
  } catch {
    return Date.now() + 3 * 3600_000
  }
}

const pad = (n) => String(n).padStart(2, '0')

export default function Countdown() {
  const [end] = useState(getEnd)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const left = Math.max(0, Math.floor((end - now) / 1000))
  const parts = [
    ['hrs', Math.floor(left / 3600)],
    ['min', Math.floor((left % 3600) / 60)],
    ['sec', left % 60],
  ]

  return (
    <div className="countdown" role="timer" aria-label="Time left in the sale">
      {parts.map(([label, value]) => (
        <div key={label}>
          <strong>{pad(value)}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
