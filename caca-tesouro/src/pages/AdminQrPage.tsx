import { useState } from 'react'
import { deleteObject, getDownloadURL, ref, uploadBytes, type StorageReference } from 'firebase/storage'
import { db, storage } from '../firebase'
import type { FormState, QrDocument } from '../types'
import { QrForm } from '../components/QrForm'
import { Card } from '../components/ui/Card'
import { criarQRCode } from '../utils/generateQRHash'
import { getMemeImageMetadata, validateMemeImageFile } from '../utils/memeImage'

interface AdminQrPageProps {
  qrCodes: QrDocument[]
}

export function AdminQrPage({ qrCodes }: AdminQrPageProps) {
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const handleSubmit = async (formData: FormState) => {
    setLoading(true)
    setError(undefined)
    setNotice('')
    let uploadedReference: StorageReference | undefined
    let shouldDeleteUploadedFile = false

    try {
      let qrData: Omit<QrDocument, 'id'>
      if (formData.tipo === 'dica') {
        if (!formData.nomeDica.trim()) {
          throw new Error('Informe o nome da dica.')
        }
        if (!formData.caminho) {
          throw new Error('Selecione o caminho da dica.')
        }

        qrData = {
          tipo: formData.tipo,
          local: formData.local,
          nomeDica: formData.nomeDica.trim(),
          dicaTexto: formData.dicaTexto,
          caminho: formData.caminho,
          ativo: formData.ativo,
        }
      } else {
        const fileError = validateMemeImageFile(formData.memeFile)
        if (fileError) throw new Error(fileError)
        if (!formData.memeFile) throw new Error('Selecione uma imagem para o meme.')
        if (!storage) throw new Error('Firebase Storage não está configurado.')

        const { extension, contentType } = getMemeImageMetadata(formData.memeFile)
        uploadedReference = ref(storage, `qr-memes/${crypto.randomUUID()}.${extension}`)
        await uploadBytes(uploadedReference, formData.memeFile, { contentType })
        shouldDeleteUploadedFile = true
        const memeImageUrl = await getDownloadURL(uploadedReference)

        qrData = {
          tipo: formData.tipo,
          local: formData.local,
          memeImageUrl,
          ativo: formData.ativo,
        }
      }
      if (!db) throw new Error('Firebase não está configurado.')
      await criarQRCode(db, qrData, new Set(qrCodes.map((qr) => qr.id)))

      shouldDeleteUploadedFile = false
      setNotice('QR salvo com sucesso.')
    } catch (err: unknown) {
      let message = err instanceof Error ? err.message : 'Erro ao salvar QR'
      if (shouldDeleteUploadedFile && uploadedReference) {
        try {
          await deleteObject(uploadedReference)
        } catch (cleanupError: unknown) {
          const cleanupMessage =
            cleanupError instanceof Error ? cleanupError.message : 'erro desconhecido'
          message += ` O arquivo enviado não pôde ser removido: ${cleanupMessage}`
        }
      }
      setError(message)
      setNotice('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <header className="mb-6 print:hidden">
        <div>
          <p className="section-kicker mb-3 text-indigo-600">Configuração</p>
          <h1 className="heading my-8 max-lg:my-5 max-lg:text-4xl text-4xl font-bold text-slate-900">
            QR Codes
          </h1>
        </div>
      </header>

      <Card padding="lg" className="max-w-xl print:hidden">
        <QrForm onSubmit={handleSubmit} notice={notice} loading={loading} error={error} />
      </Card>

      <section className="mt-8 print:hidden">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">QR Codes salvos</h2>
        {qrCodes.length === 0 ? (
          <Card padding="md">
            <p className="text-slate-500">Nenhum QR Code cadastrado.</p>
          </Card>
        ) : (
          <ul className="space-y-2">
            {qrCodes.map((qr) => (
              <li key={qr.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <span className="font-mono text-sm text-slate-700">{qr.id}</span>
                <span className="text-sm text-slate-500">{qr.ativo ? 'Ativo' : 'Inativo'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}