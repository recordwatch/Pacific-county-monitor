import { useState, useEffect } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import ContactFooter from './components/ContactFooter'
import StatBar from './components/StatBar'
import BookingCard from './components/BookingCard'
import StatsPage from './components/StatsPage'
import { dayHeading } from './format'

function useData() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    Promise.all([
      fetch('./data/bookings.json').then(r => { if (!r.ok) throw new Error(`bookings.json: ${r.status}`); return r.json() }),
      fetch('./data/status.json').then(r => { if (!r.ok) throw new Error(`status.json: ${r.status}`); return r.json() }),
    ]).then(([bookings, status]) => setData({ bookings, status })).catch(e => setError(e.message))
  }, [])
  return { data, error }
}

const byTime = field => (a, b) => (Date.parse(b[field]) || 0) - (Date.parse(a[field]) || 0)

// The lede under the masthead: the in-custody sentence or a page title, and
// the name search where the page has one (Mason's roster page layout).
function Lede({ status, title, search, setSearch }) {
  return (
    <section className="lede" aria-label={title || 'Search'}>
      {title ? <p className="serif">{title}</p> : <StatBar status={status} />}
      {setSearch && (
        <>
          <label className="sr-only" htmlFor="name-search">Search by name</label>
          <input id="name-search" type="search" className="search-input" placeholder="Search by name..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </>
      )}
    </section>
  )
}

function List({ entries, groupBy, now, status, hideCount = false }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const shown = q ? entries.filter(e => e.name.toLowerCase().includes(q)) : entries
  const groups = []
  for (const e of shown) {
    const day = dayHeading(e[groupBy])
    if (groups.at(-1)?.day !== day) groups.push({ day, entries: [] })
    groups.at(-1).entries.push(e)
  }
  return (
    <>
      <Lede status={status} search={search} setSearch={setSearch} />
      {shown.length === 0 ? <div className="empty">No records match.</div> : (
        <div className="log">
          {(!hideCount || q) && <div className="log-count">{shown.length} record{shown.length !== 1 ? 's' : ''}</div>}
          {groups.map(g => (
            <section key={g.day}>
              <h2 className="date-label serif">{g.day}</h2>
              {g.entries.map(e => <BookingCard key={e.id} entry={e} now={now} />)}
            </section>
          ))}
        </div>
      )}
    </>
  )
}

function Page({ children }) {
  const { data, error } = useData()
  return (
    <div className="app">
      <Header />
      <main>
        {error ? <div className="empty">Couldn't load the data ({error}).</div>
          : !data ? <div className="loading">Loading records...</div>
          : children(data)}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Page>{({ bookings, status }) => (
          <List now={status.lastUpdated} status={status} groupBy="bookedAt" hideCount
            entries={Object.values(bookings).filter(b => b.status === 'in_custody').sort(byTime('bookedAt'))} />
        )}</Page>} />
        <Route path="/released" element={<Page>{({ bookings, status }) => (
          <List now={status.lastUpdated} status={status} groupBy="releasedAt"
            entries={Object.values(bookings).filter(b => b.status === 'released').sort(byTime('releasedAt'))} />
        )}</Page>} />
        <Route path="/stats" element={<Page>{({ bookings, status }) => <StatsPage bookings={bookings} status={status} />}</Page>} />
      </Routes>
      <ContactFooter />
    </HashRouter>
  )
}
