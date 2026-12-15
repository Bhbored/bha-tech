import { Link } from 'react-router-dom'

export function Logo() {
  return (
    <Link to="/portal" aria-label="BHA Tech portal" className="inline-flex items-center gap-3 text-sm font-bold text-foreground">
      <img src="/bha-tech-logo.png" alt="" className="size-9 object-contain" />
      BHA Tech
    </Link>
  )
}
