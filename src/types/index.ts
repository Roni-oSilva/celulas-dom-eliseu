export type CellStatus = 'active' | 'inactive'

export interface Cell {
  id: string
  name: string
  description: string | null
  neighborhood: string
  address: string | null
  reference_point: string | null
  latitude: number | null // null = localização a confirmar (não aparece no mapa)
  longitude: number | null
  location_approx: boolean // pino no meio da rua, sem o número exato
  leader_name: string | null
  leader_whatsapp: string | null
  whatsapp_public: boolean
  meeting_day: number // 0 = domingo ... 6 = sábado
  meeting_time: string // HH:MM ou HH:MM:SS
  target_audience: string | null
  age_group: string | null
  extra_info: string | null
  participants_count: number | null
  cover_image: string | null
  status: CellStatus
  created_at: string
  updated_at: string
}

export type CellInput = Omit<Cell, 'id' | 'created_at' | 'updated_at'>

export interface Church {
  id: string
  name: string
  address: string | null
  description: string | null
  latitude: number | null
  longitude: number | null
  phone: string | null
  whatsapp: string | null
  instagram: string | null
  service_times: string | null
  logo_url: string | null
}

export type AnalyticsEvent = 'map_view' | 'cell_view' | 'contact_click' | 'route_click' | 'search' | 'nearby'

export interface AnalyticsSummary {
  map_view: number
  cell_view: number
  contact_click: number
  route_click: number
  search: number
  nearby: number
  last30: { date: string; count: number }[]
  topCells: { cell_id: string; count: number }[]
}

export interface LatLng { lat: number; lng: number }
