import { useState } from 'react'
import { upvoteSubmission } from '../lib/supabase'

const TYPE_META = {
  rental: { label: 'Rental', color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: '🏠' },
  project_rating: { label: 'Project', color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: '🏢' },
  location_rating: { label: 'Locality', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: '📍' },
  development: { label: 'Development', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', icon: '🚧' },
}

function voterKey() {
  let h = localStorage.getItem('hyd_voter')
  if (!h) { h = Math.random().toString(36).slice(2); localStorage.setItem('hyd_voter', h) }
  return h
}

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const hr = Math.floor(m / 60)
  if (hr < 24) return `${hr}h ago`
  return `${Math.floor(hr / 24)}d ago`
}

export default function FeedCard({ item, onUpvoted }) {
  const meta = TYPE_META[item.type] ?? TYPE_META.development
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleUpvote() {
    if (voted || loading) return
    setLoading(true)
    try {
      await upvoteSubmission(item.id, voterKey())
      setVoted(true)
      onUpvoted?.(item.id)
    } catch {}
    setLoading(false)
  }

  return (
    <div style={{
      background: '#13131f',
      border: '1px solid #1e1e30',
      borderRadius: 12,
      padding: '14px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
        <span style={{
          background: meta.bg,
          color: meta.color,
          fontSize: 11,
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: 6,
          letterSpacing: 0.3,
        }}>
          {meta.icon} {meta.label}
        </span>
        <span style={{ fontSize: 11, color: '#4b5563' }}>{timeAgo(item.created_at)}</span>
      </div>

      {item.project_name && (
        <div style={{ fontSize: 13, fontWeight: 600, color: '#c4c4d4' }}>{item.project_name}</div>
      )}

      {item.type === 'rental' && item.rent && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#e5e5e5' }}>
            ₹{item.rent.toLocaleString('en-IN')}/mo
          </span>
          {item.bhk && <span style={{ fontSize: 12, color: '#6366f1', background: 'rgba(99,102,241,0.1)', padding: '2px 8px', borderRadius: 5, alignSelf: 'center' }}>{item.bhk}</span>}
          {item.deposit && <span style={{ fontSize: 12, color: '#9ca3af', alignSelf: 'center' }}>Deposit ₹{item.deposit.toLocaleString('en-IN')}</span>}
          {item.furnishing && <span style={{ fontSize: 12, color: '#9ca3af', alignSelf: 'center', textTransform: 'capitalize' }}>{item.furnishing}</span>}
        </div>
      )}

      {item.description && (
        <p style={{ fontSize: 13, color: '#9ca3af', margin: 0, lineHeight: 1.6 }}>{item.description}</p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: 2 }}>
        <button
          onClick={handleUpvote}
          disabled={voted || loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: voted ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${voted ? 'rgba(99,102,241,0.4)' : '#2a2a3e'}`,
            borderRadius: 7,
            color: voted ? '#818cf8' : '#6b7280',
            fontSize: 12, fontWeight: 600,
            padding: '4px 10px',
            cursor: voted ? 'default' : 'pointer',
            transition: 'all 0.15s',
          }}
        >
          <span style={{ fontSize: 13 }}>▲</span>
          {item.upvotes + (voted ? 1 : 0)}
        </button>
      </div>
    </div>
  )
}
