import { showTime } from '../format'

// The in-custody count and times, as the lede sentence under the masthead
// (same place Mason's roster page puts its lede). Same three facts as before.
export default function StatBar({ status }) {
  const n = status.inCustody
  return (
    <p className="serif">
      {n} {n === 1 ? 'person' : 'people'} in custody now.
      <span className="lede-sub">
        County roster as of {showTime(status.countyLastModified?.roster) ?? '—'} · Last checked {showTime(status.lastUpdated) ?? '—'}
      </span>
    </p>
  )
}
