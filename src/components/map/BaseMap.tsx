import { useEffect, type ReactNode } from 'react'
import { MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import type { Map as LMap } from 'leaflet'
import { DEFAULT_ZOOM, DOM_ELISEU_CENTER, cn } from '@/lib/utils'
import type { LatLng } from '@/types'

function Expose({ onReady }: { onReady?: (m: LMap) => void }) {
  const map = useMap()
  useEffect(() => {
    onReady?.(map)
    // corrige renderização quando o container muda de tamanho (sheet, sidebar)
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map, onReady])
  return null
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
      <TileLayer
        className="map-tiles"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={20}
      />
      {zoomControl && <ZoomControl position="bottomright" />}
      <Expose onReady={onReady} />
      {children}
    </MapContainer>
  )
}
