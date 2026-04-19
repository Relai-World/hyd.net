import { useEffect, useRef, useState, useCallback } from 'react'
import { setOptions, importLibrary } from '@googlemaps/js-api-loader'
import { LOCALITIES } from '../lib/localities'

// Block clearly non-residential places; everything else is allowed
const NON_RE_TERMS = [
  'hospital', 'clinic', 'medical', 'pharmacy', 'diagnostic', 'labs',
  'school', 'college', 'university', 'institute', 'academy', 'coaching',
  'mall', 'cinema', 'theatre', 'multiplex', 'pvr', 'inox',
  'restaurant', 'hotel', 'cafe', 'dhaba', 'biryani', 'bakery', 'sweets',
  'bank', 'atm', 'finance', 'insurance',
  'petrol', 'fuel', 'cng', 'bunk',
  'salon', 'spa', 'gym', 'fitness',
  'temple', 'church', 'mosque', 'gurudwara',
  'police', 'airport', 'bus stand', 'railway',
  'supermarket', 'grocery', 'store', 'shop', 'market',
  'office', 'tech park', 'it park', 'software', 'solutions', 'pvt ltd', 'limited',
]

function isRealEstate(mainText = '') {
  const lower = mainText.toLowerCase()
  return !NON_RE_TERMS.some(k => lower.includes(k))
}

function nearestLocality(lat, lng) {
  let min = Infinity, nearest = null
  for (const loc of LOCALITIES) {
    const d = (loc.lat - lat) ** 2 + (loc.lng - lng) ** 2
    if (d < min) { min = d; nearest = loc }
  }
  return nearest?.name ?? ''
}

const HYD_BOUNDS = { north: 17.70, south: 17.15, east: 78.80, west: 78.20 }

let svcAC = null
let svcPlaces = null
let mapDiv = null

export default function SearchBar({ onPlaceSelect }) {
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_KEY
    if (!key) return
    setOptions({ key, version: 'weekly' })
    importLibrary('places').then(() => {
      const g = window.google
      svcAC = new g.maps.places.AutocompleteService()
      mapDiv = document.createElement('div')
      const fakeMap = new g.maps.Map(mapDiv, { center: { lat: 17.42, lng: 78.48 }, zoom: 12 })
      svcPlaces = new g.maps.places.PlacesService(fakeMap)
      setReady(true)
    }).catch(() => {})
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handle(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const search = useCallback((text) => {
    if (!ready || !svcAC || text.length < 2) { setResults([]); return }
    setLoading(true)
    svcAC.getPlacePredictions(
      {
        input: text,
        componentRestrictions: { country: 'in' },
        locationRestriction: HYD_BOUNDS,
        types: ['establishment'],
      },
      (predictions, status) => {
        setLoading(false)
        if (status !== window.google.maps.places.PlacesServiceStatus.OK || !predictions) {
          setResults([])
          return
        }
        const filtered = predictions.filter(p =>
          isRealEstate(p.structured_formatting?.main_text ?? p.description)
        )
        setResults(filtered)
        setOpen(filtered.length > 0)
      }
    )
  }, [ready])

  function handleChange(e) {
    const val = e.target.value
    setQuery(val)
    clearTimeout(debounceRef.current)
    if (!val.trim()) { setResults([]); setOpen(false); return }
    debounceRef.current = setTimeout(() => search(val), 300)
  }

  function handleSelect(prediction) {
    setQuery(prediction.structured_formatting?.main_text ?? prediction.description)
    setOpen(false)
    setResults([])

    svcPlaces.getDetails(
      { placeId: prediction.place_id, fields: ['name', 'geometry', 'formatted_address'] },
      (place, status) => {
        if (status !== window.google.maps.places.PlacesServiceStatus.OK || !place?.geometry) return
        const lat = place.geometry.location.lat()
        const lng = place.geometry.location.lng()
        onPlaceSelect({
          name: place.name,
          lat,
          lng,
          address: place.formatted_address ?? '',
          locality: nearestLocality(lat, lng),
        })
      }
    )
  }

  if (!import.meta.env.VITE_GOOGLE_MAPS_KEY) return null

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: 300 }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <span style={{ position: 'absolute', left: 10, color: '#4b5563', fontSize: 13, pointerEvents: 'none' }}>
          {loading ? '⏳' : '🔍'}
        </span>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={ready ? 'Search residential project…' : 'Loading search…'}
          disabled={!ready}
          style={{
            width: '100%',
            background: '#1a1a2e',
            border: '1px solid #2a2a3e',
            borderRadius: open && results.length ? '8px 8px 0 0' : 8,
            color: '#e5e5e5',
            fontSize: 13,
            padding: '7px 28px 7px 30px',
            outline: 'none',
            transition: 'border-color 0.15s',
          }}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = open ? '#6366f1' : '#2a2a3e'}
        />
        {query && (
          <button
            onMouseDown={e => e.preventDefault()}
            onClick={() => { setQuery(''); setResults([]); setOpen(false) }}
            style={{ position: 'absolute', right: 8, background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
          >✕</button>
        )}
      </div>

      {open && results.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 2000,
          background: '#1a1a2e',
          border: '1px solid #6366f1',
          borderTop: 'none',
          borderRadius: '0 0 8px 8px',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}>
          {results.map((p, i) => (
            <div
              key={p.place_id}
              onMouseDown={e => e.preventDefault()}
              onClick={() => handleSelect(p)}
              style={{
                padding: '9px 12px',
                cursor: 'pointer',
                borderTop: i > 0 ? '1px solid #1e1e30' : 'none',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ fontSize: 13, color: '#e5e5e5', fontWeight: 500 }}>
                {p.structured_formatting?.main_text ?? p.description}
              </div>
              {p.structured_formatting?.secondary_text && (
                <div style={{ fontSize: 11, color: '#4b5563', marginTop: 2 }}>
                  {p.structured_formatting.secondary_text}
                </div>
              )}
            </div>
          ))}
          <div style={{ padding: '5px 12px', textAlign: 'right', fontSize: 10, color: '#374151', borderTop: '1px solid #1e1e30' }}>
            powered by Google
          </div>
        </div>
      )}

      {query.length >= 2 && !loading && results.length === 0 && open === false && ready && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 2000,
          background: '#1a1a2e', border: '1px solid #2a2a3e', borderTop: 'none',
          borderRadius: '0 0 8px 8px', padding: '10px 12px',
          fontSize: 12, color: '#6b7280',
        }}>
          No projects found. Try a specific project name like "My Home Bhooja" or "DSR Greenscape".
        </div>
      )}
    </div>
  )
}
