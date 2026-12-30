import HBarList from './HBarList'
import { computeStats } from '../statsUtils'
import { prettyDay, prettyTime, duration } from '../format'

// Counts only: computeStats never returns a name.

function Range({ r }) {
  return r ? <>{prettyDay(r.from)} – {prettyDay(r.to)}</> : <>no data yet</>
}

// Summary numbers as a ruled ledger card (Mason/hub style).
function LedgerRow({ num, label, sub, gold }) {
  return (
    <tr>
      <th scope="row">{label}{sub && <span>{sub}</span>}</th>
      <td className={gold ? 'serif gold' : 'serif'}>{num}</td>
    </tr>
  )
}

export default function StatsPage({ bookings, status }) {
  const s = computeStats(bookings)
  const cs = s.countyStay
  const pct = n => (cs.n ? `${((n / cs.n) * 100).toFixed(0)}%` : '—')

  return (
    <div className="stats-page">
      <section className="lede" aria-label="Statistics">
        <p className="serif">Jail Statistics</p>
      </section>

      <div className="stats-section-title">Overview</div>
      <div className="ledger-card"><table className="ledger"><tbody>
        <LedgerRow num={s.inCustody} label="In custody now" sub={`as of ${prettyTime(status.countyLastModified?.roster) ?? '—'}`} gold />
        <LedgerRow num={s.released.total} label="Releases recorded" sub={<Range r={s.released.range} />} />
        <LedgerRow num={cs.n ? duration(cs.medianMs) : '—'} label="Median stay" sub={`n = ${cs.n}, county release times only`} />
        <LedgerRow num={pct(cs.within24h)} label="Out within 24 hours" sub={`${cs.within24h} of ${cs.n}, county release times only`} />
      </tbody></table></div>
      <ul className="caveats">
        <li>Tracking began {s.tracking ? prettyDay(s.tracking.from) : '—'}. The {s.launchCohort} people already listed then are included, with stays counted from their real booking time.</li>
        <li>Stays are counted from the county's booking time to release. Only people who already left are counted; current long holds are not in these numbers.</li>
        <li>Median and "within 24 hours" use only releases matched to the county's own release time ({s.released.county} of {s.released.total}). The rest ({s.released.detected}) are times we noticed someone gone, accurate to about an hour.</li>
        <li>"In custody" is everyone on the county roster; the county does not say who is on work release or home detention.</li>
      </ul>

      <div className="stats-section-title">Length of stay (county release times, n = {cs.n})</div>
      <HBarList items={s.bucketsCounty} />
      <div className="stats-section-title">Length of stay (noticed-gone times, approximate, n = {s.released.detected})</div>
      <HBarList items={s.bucketsDetected} />

      <div className="stats-section-title">Bail type, per charge (n = {s.chargeCount} charges)</div>
      <div className="stats-card-note">Bail set, not posted. "Same Case" charges carry $0 because the bail is on another charge of the same case.</div>
      <HBarList items={s.bondTypes} />

      <div className="stats-section-title">Court, per charge (n = {s.chargeCount})</div>
      <div className="stats-card-note">County court codes; meanings not yet confirmed.</div>
      <HBarList items={s.courts} />

      <div className="stats-section-title">Arresting agency, per charge (n = {s.chargeCount})</div>
      <HBarList items={s.arrestAgencies} />

      <ul className="caveats">
        <li>{s.shortStaysFromBookingsPage} booking(s) were booked and released between two hourly checks and were seen only on the county's recent-bookings list.</li>
        <li>{s.reversals} release(s) were reversed after the person reappeared on the roster.</li>
      </ul>
    </div>
  )
}
