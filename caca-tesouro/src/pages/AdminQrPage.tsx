import { useState } from 'react'
import { db } from '../firebase'
import type { QrDocument, FormState, AccessRecord } from '../types'
import { QrForm } from '../components/QrForm'
import { Card } from '../components/ui/Card'
import { criarQRCode } from '../utils/generateQRHash'

interface AdminQrPageProps {
  qrPublic: QrDocument[]
  setQrPublic: React.Dispatch<React.SetStateAction<QrDocument[]>>
  setAccesses: React.Dispatch<React.SetStateAction<AccessRecord[]>>
}

export function AdminQrPage({ qrPublic, setQrPublic, setAccesses }: AdminQrPageProps) {
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const handleSubmit = async (formData: FormState) => {
    setLoading(true)
    setError(undefined)
    setNotice('')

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
        qrData = {
          tipo: formData.tipo,
          local: formData.local,
          memeUrl: formData.memeUrl,
          ativo: formData.ativo,
        }
      }
      const nextQr = await criarQRCode(db, qrData, new Set(qrPublic.map((qr) => qr.id)))
      setQrPublic((current) => [nextQr, ...current])

      if (formData.tipo === 'dica') {
        const access: AccessRecord = {
          id: `manual-${Date.now()}`,
          qrId: nextQr.id,
          equipeId: 'equipe-1',
          equipeNome: 'Equipe Azul',
          origem: 'manual',
          timestamp: new Date().toISOString(),
        }
        setAccesses((current) => [access, ...current])
      }

      setNotice('QR salvo com sucesso.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar QR')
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
    </>
  )
}