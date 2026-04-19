import { useState } from 'react'
import { addSubmission } from '../lib/supabase'
import { LOCALITIES } from '../lib/localities'

const TYPES = [
  { value: 'rental', label: '🏠 Rental Data', desc: 'Share rent, deposit & furnishing details' },
  { value: 'project_rating', label: '🏢 Project Rating', desc: 'Rate a specific society or project' },
  { value: 'location_rating', label: '📍 Locality Review', desc: 'Share your experience of the area' },
  { value: 'development', label: '🚧 New Development', desc: 'Report upcoming projects, infra, metro, etc.' },
]

const BHK_OPTIONS = ['Studio', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '4+ BHK']
const FURNISHING_OPTIONS = ['Furnished', 'Semi-Furnished', 'Unfurnished']

const input = {
  background: '#0d0d14',
  border: '1px solid #2a2a3e',
  borderRadius: 8,
  color: '#e5e5e5',
  padding: '9px 12px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
}

const label = { fontSize: 12, color: '#6b7280', marginBottom: 4, display: 'block', fontWeight: 500 }

export default function SubmitForm({ initialLocality, initialProjectName = '', initialType = 'rental', onClose, onSuccess }) {
  const [type, setType] = useState(initialType)
  const [locality, setLocality] = useState(initialLocality || '')
  const [projectName, setProjectName] = useState(initialProjectName)
  const [bhk, setBhk] = useState('')
  const [rent, setRent] = useState('')
  const [deposit, setDeposit] = useState('')
  const [furnishing, setFurnishing] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!locality) return setError('Please select a locality.')
    if (!description.trim()) return setError('Please add some description.')
    setError('')
    setLoading(true)
    try {
      const payload = {
        type,
        locality_name: locality,
        project_name: projectName || null,
        description: description.trim(),
        bhk: type === 'rental' ? bhk || null : null,
        rent: type === 'rental' && rent ? parseInt(rent) : null,
        deposit: type === 'rental' && deposit ? parseInt(deposit) : null,
        furnishing: type === 'rental' ? furnishing || null : null,
        upvotes: 0,
      }
      const result = await addSubmission(payload)
      onSuccess?.(result, locality)
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
      backdropFilter: 'blur(4px)',
    }} onClick={onClose}>
      <div style={{
        background: '#13131f',
        border: '1px solid #1e1e30',
        borderRadius: 16,
        width: '100%',
        maxWidth: 520,
        maxHeight: '90dvh',
        overflowY: 'auto',
        padding: '24px',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#e5e5e5' }}>Share your insight</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 4 }}>✕</button>
        </div>

        {/* Type picker */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
          {TYPES.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              style={{
                background: type === t.value ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                border: `1.5px solid ${type === t.value ? '#6366f1' : '#2a2a3e'}`,
                borderRadius: 10,
                color: type === t.value ? '#a5b4fc' : '#6b7280',
                padding: '10px 12px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600 }}>{t.label}</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{t.desc}</div>
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Locality */}
          <div>
            <label style={label}>Locality *</label>
            <select value={locality} onChange={e => setLocality(e.target.value)} style={{ ...input, appearance: 'none' }} required>
              <option value="">Select locality</option>
              {LOCALITIES.sort((a, b) => a.name.localeCompare(b.name)).map(l => (
                <option key={l.name} value={l.name}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Project name — for rental + project_rating */}
          {(type === 'rental' || type === 'project_rating') && (
            <div>
              <label style={label}>Project / Society name {type === 'project_rating' ? '*' : ''}</label>
              <input
                type="text"
                placeholder="e.g. Aparna Sarovar, My Home Bhooja"
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                style={input}
                required={type === 'project_rating'}
              />
            </div>
          )}

          {/* Rental-specific fields */}
          {type === 'rental' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={label}>BHK type</label>
                  <select value={bhk} onChange={e => setBhk(e.target.value)} style={{ ...input, appearance: 'none' }}>
                    <option value="">Select</option>
                    {BHK_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label style={label}>Furnishing</label>
                  <select value={furnishing} onChange={e => setFurnishing(e.target.value)} style={{ ...input, appearance: 'none' }}>
                    <option value="">Select</option>
                    {FURNISHING_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={label}>Monthly rent (₹)</label>
                  <input type="number" placeholder="25000" value={rent} onChange={e => setRent(e.target.value)} style={input} min={0} />
                </div>
                <div>
                  <label style={label}>Deposit (₹)</label>
                  <input type="number" placeholder="75000" value={deposit} onChange={e => setDeposit(e.target.value)} style={input} min={0} />
                </div>
              </div>
            </>
          )}

          {/* Description */}
          <div>
            <label style={label}>
              {type === 'rental' ? 'Additional notes' :
               type === 'project_rating' ? 'Your experience *' :
               type === 'location_rating' ? 'What\'s it like to live here? *' :
               'What\'s coming up? *'}
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={
                type === 'rental' ? 'Parking, maintenance, broker or direct, anything relevant...' :
                type === 'project_rating' ? 'Maintenance quality, builder responsiveness, amenities, issues...' :
                type === 'location_rating' ? 'Connectivity, safety, noise, flooding, walkability, upcoming changes...' :
                'New IT park, metro station, flyover, township project, school...'
              }
              rows={4}
              style={{ ...input, resize: 'vertical', lineHeight: 1.6 }}
              required
            />
          </div>

          {error && <p style={{ color: '#f87171', fontSize: 12, margin: 0 }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#2a2a3e' : '#6366f1',
              border: 'none',
              borderRadius: 10,
              color: '#fff',
              fontSize: 14,
              fontWeight: 600,
              padding: '11px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
              marginTop: 4,
            }}
          >
            {loading ? 'Submitting…' : 'Submit insight'}
          </button>
        </form>
      </div>
    </div>
  )
}
