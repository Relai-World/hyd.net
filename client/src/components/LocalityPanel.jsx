import { useEffect, useState } from 'react'
import { getSubmissions } from '../lib/supabase'
import FeedCard from './FeedCard'

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'rental', label: '🏠 Rentals' },
  { value: 'project_rating', label: '🏢 Projects' },
  { value: 'location_rating', label: '📍 Locality' },
  { value: 'development', label: '🚧 Developments' },
]

export default function LocalityPanel({ locality, onClose, onSubmit, newItem }) {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('all')

  useEffect(() => {
    if (!locality) return
    setLoading(true)
    setTab('all')
    getSubmissions(locality)
      .then(setSubmissions)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [locality])

  useEffect(() => {
    if (newItem && newItem.locality_name === locality) {
      setSubmissions(prev => [newItem, ...prev])
    }
  }, [newItem])

  function handleUpvoted(id) {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, upvotes: s.upvotes + 1 } : s))
  }

  const filtered = tab === 'all' ? submissions : submissions.filter(s => s.type === tab)

  const counts = TABS.slice(1).reduce((acc, t) => {
    acc[t.value] = submissions.filter(s => s.type === t.value).length
    return acc
  }, {})

  if (!locality) return null

  return (
    <div style={{
      width: 360,
      flexShrink: 0,
      height: '100%',
      background: '#0f0f1a',
      borderLeft: '1px solid #1e1e30',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 0', borderBottom: '1px solid #1e1e30', paddingBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#e5e5e5' }}>{locality}</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#4b5563' }}>
              {submissions.length} insight{submissions.length !== 1 ? 's' : ''} from the community
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', fontSize: 18, padding: 4 }}>✕</button>
        </div>

        <button
          onClick={() => onSubmit(locality)}
          style={{
            width: '100%',
            background: 'rgba(99,102,241,0.15)',
            border: '1px dashed rgba(99,102,241,0.5)',
            borderRadius: 10,
            color: '#a5b4fc',
            fontSize: 13,
            fontWeight: 600,
            padding: '9px',
            cursor: 'pointer',
            marginBottom: 12,
            transition: 'all 0.15s',
          }}
        >
          + Share insight about {locality}
        </button>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {TABS.map(t => {
            const count = t.value === 'all' ? submissions.length : (counts[t.value] ?? 0)
            return (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                style={{
                  background: tab === t.value ? 'rgba(99,102,241,0.2)' : 'transparent',
                  border: `1px solid ${tab === t.value ? '#6366f1' : '#2a2a3e'}`,
                  borderRadius: 6,
                  color: tab === t.value ? '#a5b4fc' : '#6b7280',
                  fontSize: 11,
                  fontWeight: 500,
                  padding: '3px 8px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {t.label} {count > 0 && <span style={{ opacity: 0.7 }}>({count})</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Feed */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }} className="scrollbar-thin">
        {loading && (
          <div style={{ textAlign: 'center', color: '#4b5563', fontSize: 13, padding: 40 }}>Loading…</div>
        )}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <p style={{ color: '#4b5563', fontSize: 13 }}>No insights yet{tab !== 'all' ? ' in this category' : ''}.</p>
            <p style={{ color: '#374151', fontSize: 12, marginTop: 6 }}>Be the first to share something.</p>
          </div>
        )}
        {!loading && filtered.map(item => (
          <FeedCard key={item.id} item={item} onUpvoted={handleUpvoted} />
        ))}
      </div>
    </div>
  )
}
