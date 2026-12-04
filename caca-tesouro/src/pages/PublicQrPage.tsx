import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { addDoc, collection } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase'
import type { QrDocument, Team, AccessRecord } from '../types'
import { TeamSelect } from '../components/TeamSelect'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { isHashQRCode } from '../utils/generateQRHash'

interface PublicQrPageProps {
  qrPublic: QrDocument[]
  teams: Team[]
  setAccesses: React.Dispatch<React.SetStateAction<AccessRecord[]>>
}

const getTeamColorClass = (teamName: string) => {
  const baseStyle = 'px-2 py-1 rounded-full text-sm font-semibold border'
  switch (teamName.toLowerCase()) {
    case 'equipe-1':
      return baseStyle + ' text-blue-600 bg-blue-50 border-blue-200'
    case 'equipe-2':
      return baseStyle + ' text-red-600 bg-red-50 border-red-200'
    case 'equipe-3':
      return baseStyle + ' text-green-600 bg-green-50 border-green-200'
    case 'equipe-4':
      return baseStyle + ' text-orange-600 bg-orange-50 border-orange-200'
    default:
      return baseStyle + ' text-slate-600 bg-slate-50 border-slate-200'
  }
}

export function PublicQrPage({ qrPublic, teams, setAccesses }: PublicQrPageProps) {
  const { qrId = '' } = useParams()
  const [selectedTeam, setSelectedTeam] = useState('')
  const [registered, setRegistered] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const qr = useMemo(
    () => isHashQRCode(qrId) ? qrPublic.find((item) => item.id === qrId && item.ativo) : undefined,
    [qrId, qrPublic],
  )

  const handleRegister = async () => {
    if (!selectedTeam || !qr) {
      setErrorMessage('Selecione uma equipe válida para continuar.')
      return
    }

    const team = teams.find((item) => item.id === selectedTeam)
    if (!team) {
      setErrorMessage('Equipe não encontrada.')
      return
    }

    const access: AccessRecord = {
      id: `acc-${Date.now()}`,
      qrId: qr.id,
      equipeId: team.id,
      equipeNome: team.nome,
      origem: 'qr',
      timestamp: new Date().toISOString(),
    }

    setAccesses((current) => [access, ...current])

    if (db && isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'acessos'), {
          qrId: access.qrId,
          equipeId: access.equipeId,
          equipeNome: access.equipeNome,
          origem: access.origem,
          timestamp: new Date(),
        })
      } catch {
        setErrorMessage('Acesso registrado localmente, mas a sincronização com o Firebase falhou.')
      }
    }

    setRegistered(true)
    setErrorMessage('')
  }

  const team = teams.find((t) => t.id === selectedTeam)

  if (!qr) {
    return (
      <main className="flex min-h-screen items-center justify-center page p-6 bg-slate-50">
        <Card padding="lg" className="w-full max-w-105 text-center">
          <p className="section-kicker mb-3 text-red-600">QR inválido</p>
          <h1 className="heading my-8 max-lg:my-5 max-lg:text-4xl text-3xl font-bold text-slate-900">
            Este código não está ativo.
          </h1>
          <p className="text-slate-600">Verifique o QR ou solicite nova etapa ao organizador.</p>
        </Card>
      </main>
    )
  }
  
  return (
    <main className="flex min-h-screen items-center justify-center page p-6 bg-slate-50">
      <Card padding="lg" className="w-full max-w-105">
        <p className="section-kicker mb-3 text-indigo-600">Caça ao Tesouro</p>
        <h1 className="heading my-8 max-lg:my-5 max-lg:text-4xl text-3xl font-bold text-slate-900">
          {qr.tipo === 'dica' ? qr.nomeDica || 'Dica' : qr.id}
        </h1>
        {qr.tipo === 'dica' && <p className="mb-4 text-sm font-mono text-slate-500">QR: {qr.id}</p>}

        {!registered ? (
          <>
            <TeamSelect
              teams={teams}
              value={selectedTeam}
              onChange={setSelectedTeam}
              error={errorMessage}
            />

            <Button
              type="button"
              fullWidth
              size="lg"
              className="mt-5"
              onClick={handleRegister}
              disabled={!selectedTeam}
            >
              Confirmar participação
            </Button>

            {errorMessage && <p className="error-text text-center mt-3" role="alert">{errorMessage}</p>}
          </>
        ) : (
          <div className="flex flex-col gap-3 pt-1">
            <p className="success-text text-center text-lg font-medium">Equipe:
              <span className={getTeamColorClass(selectedTeam)}>{team?.nome ?? selectedTeam}</span>
            </p>
            {qr.tipo === 'dica' ? (
              <div className="card-section p-4 text-center">
                <span className="mx-auto mb-3 block w-fit rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                  {qr.caminho ?? 'Caminho 01'}
                </span>
                <p className="font-bold text-slate-900 mb-2">{qr.nomeDica || 'Dica'}</p>
                <div className="text-2xl font-mono font-bold text-indigo-600">
                  {qr.dicaTexto ? qr.dicaTexto : <em className="text-slate-400">Sem texto</em>}
                </div>
              </div>
            ) : (
              <div className="card-section p-4">
                <p className="font-bold text-slate-900 mb-3">Meme liberado:</p>
                {qr.memeUrl ? (
                  <img
                    src={qr.memeUrl}
                    alt="Meme da pista"
                    className="block max-h-75 w-full rounded-2xl object-cover shadow-sm"
                  />
                ) : (
                  <p className="text-slate-500 text-center py-8">Imagem não disponível no momento.</p>
                )}
              </div>
            )}
          </div>
        )}
      </Card>
    </main>
  )
}