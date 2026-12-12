import type { Cell, Church } from '@/types'
import { whatsappLink } from './utils'

/** Define para onde o botão "Quero participar" leva, respeitando a privacidade do líder. */
export function participateLink(cell: Cell, church: Church | null): { href: string; via: 'leader' | 'church' } | null {
  const msg = `Olá! Vi a célula "${cell.name}" (${cell.neighborhood}) no site Encontre sua Célula e quero participar. 🙂`
  if (cell.whatsapp_public && cell.leader_whatsapp) return { href: whatsappLink(cell.leader_whatsapp, msg), via: 'leader' }
  if (church?.whatsapp) return { href: whatsappLink(church.whatsapp, msg), via: 'church' }
  return null
}
