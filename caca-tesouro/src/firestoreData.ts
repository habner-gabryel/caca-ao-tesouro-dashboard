import { Timestamp, type DocumentData } from 'firebase/firestore'
import { qrPaths, type AccessRecord, type QrDocument, type QrPath, type Team } from './types'

function isQrPath(value: unknown): value is QrPath {
  return typeof value === 'string' && (qrPaths as readonly string[]).includes(value)
}

export function parseQrDocument(id: string, data: DocumentData): QrDocument {
  if ((data.tipo !== 'dica' && data.tipo !== 'meme') || typeof data.ativo !== 'boolean') {
    throw new Error(`QR Code inválido no Firestore: ${id}`)
  }

  const qr: QrDocument = { id, tipo: data.tipo, ativo: data.ativo }

  if (typeof data.local === 'string') qr.local = data.local
  if (typeof data.nomeDica === 'string') qr.nomeDica = data.nomeDica
  if (typeof data.dicaTexto === 'string') qr.dicaTexto = data.dicaTexto
  if (typeof data.caminho === 'string') {
    if (!isQrPath(data.caminho)) throw new Error(`Caminho inválido no QR Code: ${id}`)
    qr.caminho = data.caminho
  }
  if (typeof data.memeImageKey === 'string' && data.memeImageKey.length > 0) {
    qr.memeImageKey = data.memeImageKey
  }
  if (typeof data.memeImageUrl === 'string') qr.memeImageUrl = data.memeImageUrl

  return qr
}

export function parseTeam(id: string, data: DocumentData): Team {
  if (typeof data.nome !== 'string' || typeof data.ativo !== 'boolean') {
    throw new Error(`Equipe inválida no Firestore: ${id}`)
  }

  return { id, nome: data.nome, ativo: data.ativo }
}

export function parseAccessRecord(id: string, data: DocumentData): AccessRecord {
  if (
    typeof data.qrId !== 'string' ||
    typeof data.equipeId !== 'string' ||
    typeof data.equipeNome !== 'string' ||
    (data.origem !== 'qr' && data.origem !== 'manual')
  ) {
    throw new Error(`Acesso inválido no Firestore: ${id}`)
  }

  const timestamp = data.timestamp
  if (!(timestamp instanceof Timestamp) && typeof timestamp !== 'string') {
    throw new Error(`Horário inválido no acesso: ${id}`)
  }

  return {
    id,
    qrId: data.qrId,
    equipeId: data.equipeId,
    equipeNome: data.equipeNome,
    origem: data.origem,
    timestamp: timestamp instanceof Timestamp ? timestamp.toDate().toISOString() : timestamp,
  }
}
