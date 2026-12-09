export const qrPaths = ['Caminho 01', 'Caminho 02', 'Caminho 03'] as const

export type QrPath = (typeof qrPaths)[number]

export type FormState = {
  tipo: 'dica' | 'meme'
  local: string
  nomeDica: string
  dicaTexto: string
  caminho: QrPath | ''
  memeImageKey: string
  ativo: boolean
}

export const defaultForm: FormState = {
  tipo: 'dica',
  local: 'Pátio',
  nomeDica: '',
  dicaTexto: 'A pista está no ponto mais alto da área central.',
  caminho: '',
  memeImageKey: '',
  ativo: true,
}

export type QrDocument = {
  id: string
  tipo: 'dica' | 'meme'
  local?: string
  nomeDica?: string
  dicaTexto?: string
  caminho?: QrPath
  memeImageKey?: string
  memeImageUrl?: string
  ativo: boolean
}

export type Team = {
  id: string
  nome: string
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