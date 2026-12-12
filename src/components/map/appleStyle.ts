import type { StyleSpecification, LayerSpecification } from 'maplibre-gl'

/**
 * Estilo do mapa no visual do Apple Maps, montado em cima do estilo gratuito
 * “Liberty” do OpenFreeMap (sem chave de API).
 * Removemos o que polui ou está errado na região (ex.: aeroporto, pontos de interesse).
 */
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'

const C = {
  land: '#F5F2EA',
  residential: '#F1EDE4',
  park: '#D3EAC2',
  wood: '#CDE5BC',
  water: '#A9D4F5',
  building: '#E7E2D8',
  buildingLine: '#DCD5C8',
  roadCasing: '#E2DDD2',
  road: '#FFFFFF',
  major: '#FFE9A8',
  majorCasing: '#F0CF78',
  text: '#5E5951',
  halo: '#FFFFFF',
}

const REMOVE = [/^natural_earth$/, /^aeroway/, /^airport$/, /^poi_/, /^building-3d$/, /one_way_arrow/, /^road_area_pattern$/, /hatching$/, /^label_country/, /^label_state/, /^park_outline$/, /shield/]

function paint(l: LayerSpecification, key: string, value: unknown) {
  const p = ((l as { paint?: Record<string, unknown> }).paint ??= {})
  p[key] = value
}

function restyle(l: LayerSpecification) {
  const id = l.id
  if (l.type === 'background') paint(l, 'background-color', C.land)
  else if (id === 'park' || id === 'landcover_grass' || id === 'landuse_pitch' || id === 'landuse_cemetery') { paint(l, 'fill-color', C.park); paint(l, 'fill-opacity', 1) }
  else if (id === 'landcover_wood' || id === 'landcover_wetland') { paint(l, 'fill-color', C.wood); paint(l, 'fill-opacity', 0.9) }
  else if (id === 'landuse_residential') { paint(l, 'fill-color', C.residential); paint(l, 'fill-opacity', 1) }
  else if (id === 'landuse_school' || id === 'landuse_hospital') paint(l, 'fill-color', '#EFE9F2')
  else if (id === 'water') paint(l, 'fill-color', C.water)
  else if (id.startsWith('waterway')) l.type === 'line' && paint(l, 'line-color', C.water)
  else if (id === 'building') { paint(l, 'fill-color', C.building); paint(l, 'fill-outline-color', C.buildingLine) }
  else if (l.type === 'line' && /(road|bridge|tunnel)_/.test(id)) {
    const major = /trunk_primary|motorway/.test(id)
    if (/casing/.test(id)) paint(l, 'line-color', major ? C.majorCasing : C.roadCasing)
    else if (/rail/.test(id)) paint(l, 'line-color', '#D6D1C7')
    else if (/path_pedestrian/.test(id)) paint(l, 'line-color', '#FFFFFF')
    else paint(l, 'line-color', major ? C.major : C.road)
  } else if (l.type === 'symbol') {
    paint(l, 'text-color', C.text)
    paint(l, 'text-halo-color', C.halo)
    paint(l, 'text-halo-width', 1.4)
  }
}

let cache: Promise<StyleSpecification> | null = null

export function loadAppleStyle(): Promise<StyleSpecification> {
  cache ??= fetch(STYLE_URL)
    .then((r) => {
      if (!r.ok) throw new Error('style')
      return r.json() as Promise<StyleSpecification>
    })
    .then((s) => {
      s.layers = s.layers.filter((l) => !REMOVE.some((re) => re.test(l.id)))
      s.layers.forEach(restyle)
      delete (s.sources as Record<string, unknown>).ne2_shaded
      return s
    })
    .catch((e) => { cache = null; throw e })
  return cache
}
