import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import { LOCALITIES, HYD_CENTER } from '../lib/localities'

function createLocalityIcon(name, count, isActive) {
  const bg = isActive ? '#f59e0b' : 'rgba(99,102,241,0.92)'
  const border = isActive ? 'rgba(251,191,36,0.7)' : 'rgba(165,180,252,0.5)'
  const label = count > 0 ? `${name} · ${count}` : name
  return L.divIcon({
    className: '',
    html: `<div style="
      background:${bg};
      border:1.5px solid ${border};
      border-radius:8px;
      color:#fff;
      font-size:11px;
      font-weight:600;
      font-family:system-ui,sans-serif;
      padding:4px 9px;
      white-space:nowrap;
      cursor:pointer;
      backdrop-filter:blur(4px);
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
      transition:all 0.15s;
      transform:translate(-50%,-50%);
      display:inline-block;
    ">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}

function Markers({ counts, activeLocality, onSelect }) {
  return LOCALITIES.map((loc) => (
    <Marker
      key={loc.name}
      position={[loc.lat, loc.lng]}
      icon={createLocalityIcon(loc.name, counts[loc.name] ?? 0, activeLocality === loc.name)}
      eventHandlers={{ click: () => onSelect(loc) }}
    />
  ))
}

function FlyTo({ target }) {
  const map = useMap()
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], target.zoom ?? 15, { duration: 0.9 })
    }
  }, [target, map])
  return null
}

function SearchPin({ place }) {
  if (!place) return null
  const icon = L.divIcon({
    className: '',
    html: `<div style="
      background:rgba(245,158,11,0.95);
      border:2px solid rgba(251,191,36,0.8);
      border-radius:8px;
      color:#fff;
      font-size:11px;
      font-weight:700;
      font-family:system-ui,sans-serif;
      padding:4px 9px;
      white-space:nowrap;
      box-shadow:0 2px 10px rgba(0,0,0,0.5);
      transform:translate(-50%,-100%) translateY(-6px);
      display:inline-block;
    ">📍 ${place.name}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
  return <Marker position={[place.lat, place.lng]} icon={icon} />
}

export default function HydMap({ activeLocality, onSelectLocality, counts, flyTarget, searchedPlace }) {
  const selectedObj = LOCALITIES.find(l => l.name === activeLocality)
  const localityTarget = selectedObj
    ? { lat: selectedObj.lat, lng: selectedObj.lng, zoom: 14 }
    : null

  return (
    <MapContainer
      center={HYD_CENTER}
      zoom={12}
      style={{ width: '100%', height: '100%' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        subdomains="abcd"
        maxZoom={20}
      />
      <Markers counts={counts} activeLocality={activeLocality} onSelect={l => onSelectLocality(l.name)} />
      <SearchPin place={searchedPlace} />
      {flyTarget && <FlyTo target={flyTarget} />}
      {localityTarget && <FlyTo target={localityTarget} />}
    </MapContainer>
  )
}
