import { DOM_ELISEU_CENTER } from './utils'
import type { LatLng } from '@/types'

export interface GeoResult { label: string; lat: number; lng: number }

/** Busca endereço via Nominatim (OpenStreetMap), priorizando Dom Eliseu – PA. */
export async function searchAddress(q: string, signal?: AbortSignal): Promise<GeoResult[]> {
  const query = /dom eliseu/i.test(q) ? q : `${q}, Dom Eliseu, Pará`
  const d = 0.25
  const viewbox = [DOM_ELISEU_CENTER.lng - d, DOM_ELISEU_CENTER.lat + d, DOM_ELISEU_CENTER.lng + d, DOM_ELISEU_CENTER.lat - d].join(',')
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=br&accept-language=pt-BR&viewbox=${viewbox}&q=${encodeURIComponent(query)}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('Serviço de busca de endereço indisponível no momento.')
  const data = (await res.json()) as { display_name: string; lat: string; lon: string }[]
  return data.map((r) => ({ label: r.display_name, lat: parseFloat(r.lat), lng: parseFloat(r.lon) }))
}

export function getCurrentPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('Seu dispositivo não oferece localização.'))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Você não autorizou o uso da localização. Sem problemas: escolha seu bairro manualmente.'
            : err.code === err.TIMEOUT
              ? 'Demorou demais para obter sua localização. Tente novamente.'
              : 'Não foi possível obter sua localização agora.'
        reject(new Error(msg))
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    )
  })
}
