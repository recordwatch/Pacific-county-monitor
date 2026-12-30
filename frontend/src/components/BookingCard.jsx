import { useState } from 'react'
import { prettyTime, duration } from '../format'
import { stayMs } from '../statsUtils'
import { displayName } from '../names'

function bail(c) {
  if (c.bondType === 'Same Case') return 'Same case (bail set on another charge)'
  const amount = c.bondAmount != null ? `$${c.bondAmount.toLocaleString('en-US')}` : c.bondAmountRaw
  if (c.bondType === 'Sentenced' || c.bondType === 'No Bail Allowed' || c.bondType === 'Bail Not Set') return c.bondType
  return [amount, c.bondType && `(${c.bondType})`].filter(Boolean).join(' ')
}

const Chevron = () => (
  <svg className="chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
)

// One person as a ruled row that opens to show details, as on Mason's roster
// page. Same fields as before; only the layout changed.
export default function BookingCard({ entry, now }) {
  const [open, setOpen] = useState(false)
  const released = entry.status === 'released'
  // Stays always start at the county's Booked At, never at firstSeen.
  const heldMs = released ? stayMs(entry) : Date.parse(now) - Date.parse(entry.bookedAt)
  const approx = released && entry.releaseSource !== 'county'
  const held = duration(heldMs)

  return (
    <details className="inmate-row" onToggle={e => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="inmate-name">{displayName(entry.name)}</span>
        <span className="inmate-meta">
          {held && <span className="inmate-held">{released ? 'Held' : 'Held so far'} {approx ? `about ${held}` : held}</span>}
          <span className="inmate-time">Booked {prettyTime(entry.bookedAt) ?? entry.bookedAtRaw}</span>
          <span className={`tag ${released ? 'tag-released' : 'tag-custody'}`}>{released ? 'Released' : 'In Custody'}</span>
        </span>
        <Chevron />
      </summary>

      {open && (
        <div className="inmate-details">
          <div className="detail-row">
            <span className="detail-label">Number</span>
            <span className="detail-value">#{entry.number}</span>
          </div>
          {released && (
            <div className="detail-row">
              <span className="detail-label">Released</span>
              <span className="detail-value">
                {entry.releaseSource === 'county' ? (
                  <>{prettyTime(entry.releasedAt)} (county release time)</>
                ) : (
                  <>
                    Left the roster between {prettyTime(entry.lastSeenInCustodyAt) ?? 'booking'} and {prettyTime(entry.detectedReleasedAt)}.
                    {' '}The county's release time wasn't matched, so the time held is approximate.
                  </>
                )}
              </span>
            </div>
          )}
          {entry.firstSeenOn === 'bookings' && (
            <div className="detail-row">
              <span className="detail-label">Note</span>
              <span className="detail-value">Booked and released between two hourly checks; seen only on the county's recent-bookings list.</span>
            </div>
          )}
          <div className="charges">
            <h4 className="detail-label">Charges ({entry.charges.length})</h4>
            {entry.charges.length === 0 && <div className="charge-row charge-sub">None listed by the county.</div>}
            {entry.charges.map((c, i) => (
              <div key={i} className="charge-row">
                <div className="charge-violation">{c.charge || 'Charge not listed'}</div>
                <div className="charge-sub">Bail: {bail(c)}</div>
                <div className="charge-sub">
                  {[c.court && `Court: ${c.court}`, c.caseNumber && `Case/Warrant #${c.caseNumber}`,
                    c.arrestAgency && `Arresting agency: ${c.arrestAgency}`,
                    c.arrestDateRaw && `Charge date: ${prettyTime(c.arrestDate) ?? c.arrestDateRaw}`].filter(Boolean).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </details>
  )
}
