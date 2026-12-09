import type { QrPath } from './types'

export type Team = {
  id: string
  nome: string
  ativo: boolean
}

export type QrType = 'dica' | 'meme'

export type QrDocument = {
  id: string
  tipo: QrType
  local?: string
  canalRadio?: string
  nomeDica?: string
  dicaTexto?: string
  caminho?: QrPath
  memeImageUrl?: string
  ativo: boolean
}

export type AccessRecord = {
  id: string
  qrId: string
  equipeId: string
  equipeNome: string
  origem: 'qr' | 'manual'
  timestamp: string
}

export const initialTeams: Team[] = [
  { id: 'equipe-1', nome: 'Equipe Azul', ativo: true },
  { id: 'equipe-2', nome: 'Equipe Verde', ativo: true },
  { id: 'equipe-3', nome: 'Equipe Amarela', ativo: true },
  { id: 'equipe-4', nome: 'Equipe Vermelha', ativo: false },
]

export const initialQrPublic: QrDocument[] = [
  {
    id: 'aB3xY9zK2mP5q',
    tipo: 'dica',
    local: 'Praça central',
    canalRadio: 'Canal 2',
    nomeDica: 'O caminho do relógio',
    dicaTexto: 'Procure o ponto de luz azul e siga o caminho do relógio.',
    caminho: 'Caminho 01',
    ativo: true,
  },
  {
    id: 'N7cR4mV8pL2xQ',
    tipo: 'meme',
    local: 'Biblioteca',
    memeImageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    ativo: true,
  },
  {
    id: 't5Kp9Wc2Hn6Rb',
    tipo: 'dica',
    local: 'Auditório',
    canalRadio: 'Canal 4',
    nomeDica: 'A escultura mais alta',
    dicaTexto: 'A chave está sob a escultura mais alta.',
    caminho: 'Caminho 01',
    ativo: true,
  },
]

export const initialAccesses: AccessRecord[] = [
  {
    id: 'acc-1',
    qrId: 'aB3xY9zK2mP5q',
    equipeId: 'equipe-1',
    equipeNome: 'Equipe Azul',
    origem: 'qr',
    timestamp: '2026-11-11T19:15:00.000Z',
  },
  {
    id: 'acc-2',
    qrId: 'N7cR4mV8pL2xQ',
    equipeId: 'equipe-2',
    equipeNome: 'Equipe Verde',
    origem: 'manual',
    timestamp: '2026-11-11T19:20:00.000Z',
  },
]
