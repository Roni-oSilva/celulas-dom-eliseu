import { useMemo } from 'react'
import { Marker, Popup } from 'react-leaflet'
import { Navigation, Phone } from 'lucide-react'
import { churchIcon } from './icons'
import { directionsLink, formatPhone } from '@/lib/utils'
import { track } from '@/lib/api'
import type { Church } from '@/types'

export function ChurchMarker({ church }: { church: Church | null }) {
  const icon = useMemo(() => churchIcon(church?.logo_url), [church?.logo_url])
  if (!church || church.latitude == null || church.longitude == null) return null
  const pos = { lat: church.latitude, lng: church.longitude }
  return (
    <Marker position={[pos.lat, pos.lng]} icon={icon} zIndexOffset={1000} title={church.name} keyboard>
      <Popup closeButton maxWidth={280}>
        <div className="space-y-2 p-1 font-sans">
          <span className="inline-block rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Sede</span>
          <h3 className="font-display text-lg font-bold leading-tight text-ink-900">{church.name}</h3>
          {church.address && <p className="!m-0 text-sm text-ink-600">{church.address}</p>}
          {church.service_times && <p className="!m-0 whitespace-pre-line text-xs text-ink-500">{church.service_times}</p>}
          {church.description && <p className="!m-0 text-xs text-ink-500">{church.description}</p>}
          <div className="flex gap-2 pt-1">
            <a
              href={directionsLink(pos)}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('route_click')}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-3 py-2 text-xs font-semibold !text-white"
            >
              <Navigation className="h-3.5 w-3.5" /> Ver rota
            </a>
            {church.phone && (
              <a href={`tel:${church.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-2 text-xs font-semibold !text-ink-800">
                <Phone className="h-3.5 w-3.5" /> {formatPhone(church.phone)}
              </a>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  )
}
