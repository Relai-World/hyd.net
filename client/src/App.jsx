import { useState, useEffect, Suspense, lazy } from 'react'
import { getStats } from './lib/supabase'
import LocalityPanel from './components/LocalityPanel'
import SubmitForm from './components/SubmitForm'
import SearchBar from './components/SearchBar'

const HydMap = lazy(() => import('./components/HydMap'))

export default function App() {
  const [activeLocality, setActiveLocality] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState({ locality: '', projectName: '', type: 'rental' })
  const [newItem, setNewItem] = useState(null)
  const [stats, setStats] = useState(0)
  const [counts, setCounts] = useState({})
  const [flyTarget, setFlyTarget] = useState(null)
  const [searchedPlace, setSearchedPlace] = useState(null)

  useEffect(() => {
    getStats().then(setStats).catch(() => {})
  }, [])

  function openForm(locality, projectName = '', type = 'rental') {
    setFormState({ locality: locality || activeLocality || '', projectName, type })
    setShowForm(true)
  }

  function handlePlaceSelect(place) {
    setSearchedPlace(place)
    setFlyTarget({ lat: place.lat, lng: place.lng, zoom: 16 })
    // Auto-open form pre-filled with project name + inferred locality
    setFormState({ locality: place.locality, projectName: place.name, type: 'project_rating' })
    setShowForm(true)
    setActiveLocality(place.locality || null)
  }

  function handleSuccess(item, locality) {
    setShowForm(false)
    setStats(s => s + 1)
    setNewItem(item)
    setCounts(prev => ({ ...prev, [locality]: (prev[locality] ?? 0) + 1 }))
    setActiveLocality(locality)
  }

  return (
    <>
      {/* Topbar */}
      <header style={{
        height: 52,
        background: '#0d0d14',
        borderBottom: '1px solid #1e1e30',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        flexShrink: 0,
        zIndex: 1000,
        gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 17, fontWeight: 800, color: '#e5e5e5', letterSpacing: -0.5 }}>
            hyd<span style={{ color: '#6366f1' }}>.net</span>
          </span>
          <span style={{ fontSize: 11, color: '#374151', background: '#1a1a2e', padding: '2px 8px', borderRadius: 5, border: '1px solid #2a2a3e' }}>
            community · hyderabad
          </span>
        </div>

        {/* Search — centre of topbar */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <SearchBar onPlaceSelect={handlePlaceSelect} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: '#4b5563' }}>
            <span style={{ color: '#6366f1', fontWeight: 600 }}>{stats.toLocaleString('en-IN')}</span> insights
          </span>
          <button
            onClick={() => openForm('')}
            style={{
              background: '#6366f1',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              padding: '7px 16px',
              cursor: 'pointer',
            }}
          >
            + Share insight
          </button>
        </div>
      </header>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          {!activeLocality && !searchedPlace && (
            <div style={{
              position: 'absolute',
              bottom: 32, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(13,13,20,0.9)',
              border: '1px solid #2a2a3e',
              borderRadius: 10,
              padding: '8px 16px',
              fontSize: 12,
              color: '#6b7280',
              zIndex: 500,
              pointerEvents: 'none',
              backdropFilter: 'blur(6px)',
              whiteSpace: 'nowrap',
            }}>
              Search a project above or tap a locality to explore
            </div>
          )}

          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#4b5563', fontSize: 13 }}>
              Loading map…
            </div>
          }>
            <HydMap
              activeLocality={activeLocality}
              onSelectLocality={setActiveLocality}
              counts={counts}
              flyTarget={flyTarget}
              searchedPlace={searchedPlace}
            />
          </Suspense>
        </div>

        <LocalityPanel
          locality={activeLocality}
          onClose={() => { setActiveLocality(null); setSearchedPlace(null) }}
          onSubmit={openForm}
          newItem={newItem}
        />
      </div>

      {showForm && (
        <SubmitForm
          initialLocality={formState.locality}
          initialProjectName={formState.projectName}
          initialType={formState.type}
          onClose={() => setShowForm(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  )
}
