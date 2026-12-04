import { doc, runTransaction, type Firestore } from 'firebase/firestore'
import type { QrDocument } from '../types'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const HASH_LENGTH = 13
const ACCEPTED_BYTE_LIMIT = Math.floor(256 / CHARS.length) * CHARS.length

export function gerarHash(): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('A geração do QR Code requer um gerador criptográfico seguro.')
  }

  let hash = ''
  while (hash.length < HASH_LENGTH) {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(HASH_LENGTH - hash.length))
    for (const byte of bytes) {
      if (byte < ACCEPTED_BYTE_LIMIT) {
        hash += CHARS[byte % CHARS.length]
      }
    }
  }

  return hash
}

export function isHashQRCode(value: string): boolean {
  return /^[A-Za-z0-9]{13,}$/.test(value)
}

export async function criarQRCode(
  db: Firestore | null,
  data: Omit<QrDocument, 'id'>,
  existingIds: ReadonlySet<string>,
): Promise<QrDocument> {
  for (;;) {
    const qr: QrDocument = { ...data, id: gerarHash() }
    if (existingIds.has(qr.id)) continue
    if (!db) return qr

    const saved = await runTransaction(db, async (transaction) => {
      const qrRef = doc(db, 'qrCodes', qr.id)
      const publicRef = doc(db, 'qrPublic', qr.id)
      const [qrSnapshot, publicSnapshot] = await Promise.all([
        transaction.get(qrRef),
        transaction.get(publicRef),
      ])

      if (qrSnapshot.exists() || publicSnapshot.exists()) return false

      transaction.set(qrRef, qr)
      transaction.set(publicRef, {
        tipo: qr.tipo,
        ...(qr.tipo === 'dica'
          ? { nomeDica: qr.nomeDica, caminho: qr.caminho }
          : { memeUrl: qr.memeUrl }),
        ativo: qr.ativo,
      })
      return true
    })

    if (saved) return qr
  }
}
