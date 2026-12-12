import { useEffect, useState, type ReactNode } from 'react'
import { MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import type { Map as LMap } from 'leaflet'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import 'maplibre-gl/dist/maplibre-gl.css'
import { setWorkerUrl } from 'maplibre-gl'
// o Vite empacota o worker do MapLibre num arquivo próprio e nos dá a URL dele
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { loadAppleStyle } from './appleStyle'
import { DEFAULT_ZOOM, DOM_ELISEU_CENTER, cn } from '@/lib/utils'
import type { LatLng } from '@/types'

function Expose({ onReady }: { onReady?: (m: LMap) => void }) {
  const map = useMap()
  useEffect(() => {
    onReady?.(map)
    // corrige renderização quando o container muda de tamanho (painel, barra lateral)
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map, onReady])
  return null
}

setWorkerUrl(workerUrl)

/** Mapa vetorial no estilo Apple (OpenFreeMap). Se não carregar, usa o OpenStreetMap. */
function AppleBase() {
  const map = useMap()
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    let layer: ReturnType<typeof maplibreGL> | null = null
    let alive = true
    loadAppleStyle()
      .then((style) => {
        if (!alive) return
        layer = maplibreGL({ style, interactive: false, attributionControl: false } as never)
        layer.addTo(map)
        map.attributionControl?.addAttribution('<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>')
      })
      .catch(() => alive && setFallback(true))
    return () => { alive = false; if (layer) map.removeLayer(layer) }
  }, [map])
  if (!fallback) return null
  return (
    <TileLayer
      className="map-tiles"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
  )
}

export function BaseMap({
  children, center = DOM_ELISEU_CENTER, zoom = DEFAULT_ZOOM, className, onReady, zoomControl = true, scrollWheelZoom = true,
}: {
  children?: ReactNode; center?: LatLng; zoom?: number; className?: string; onReady?: (m: LMap) => void; zoomControl?: boolean; scrollWheelZoom?: boolean
}) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      minZoom={11}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom={scrollWheelZoom}
      className={cn('h-full w-full', className)}
      attributionControl
    >
      <AppleBase />
      {zoomControl && <ZoomControl position="bottomright" />}
      <Expose onReady={onReady} />
      {children}
    </MapContainer>
  )
}
