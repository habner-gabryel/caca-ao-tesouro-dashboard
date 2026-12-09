import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from '../firebase'
import { parseQrDocument, parseTeam } from '../firestoreData'
import type { QrDocument, Team } from '../types'
import { getMemeImageUrl } from '../utils/memeImages'
import { TeamSelect } from '../components/TeamSelect'
import { Button } from '../components/ui/Button'
import { isHashQRCode } from '../utils/generateQRHash'
import Garrafa from '../components/imagens/garrafa'
import Polvo from '../components/imagens/polvo'
import RosaVentos from '../components/imagens/rosa-ventos'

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
      return baseStyle + ' text-yellow-600 bg-yellow-50 border-yellow-200'
    default:
      return baseStyle + ' text-pink-600 bg-pink-50 border-pink-200'
  }
}

function BadgePath({ children }: { children: React.ReactNode }) {
  return (
    <span className="badge-path mt-3">{children}</span>
  )
}

function TeamConfirmed({ teamName, teamId }: { teamName: string; teamId: string }) {
  return (
    <div className="team-confirmed" role="status" aria-live="polite">
      <span>Registrado para</span>
      <span className={getTeamColorClass(teamId)}>{teamName}</span>
    </div>
  )
}

function HintCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="hint-card p-5 sm:p-6" role="region" aria-labelledby="hint-title">
      <p className="section-kicker">A DICA DA SUA EQUIPE</p>
      <h2 id="hint-title" className="hint-title">{title}</h2>
      <p className="hint-text">{children}</p>
    </div>
  )
}

function FooterNote({ children }: { children: React.ReactNode }) {
  return <p className="footer-note">{children}</p>
}

function SeaHeader({ caminho, tipo }: { caminho?: string; tipo: 'dica' | 'meme' }) {
  return (
    <header className="sea-header relative min-h-52 overflow-hidden rounded-t-card">
      <div className="relative z-10 flex min-h-52 flex-col items-center justify-end p-6 text-center text-cream">
        <p className="text-brass text-xs font-bold tracking-widest uppercase mb-2">
          EXPEDIÇÃO · TESOURO DAS EJS
        </p>
        <h1 className="max-w-[90%] text-2xl font-bold tracking-tight sm:text-3xl">
          Uma nova pista aguarda sua tripulação.
        </h1>
        <p className="mt-2 max-w-[32ch] text-sm text-cream/80">
          Siga as dicas com seu time e encontre o tesouro antes que os outros times o encontrem.
        </p>
        {tipo === 'dica' && caminho && (
          <BadgePath>{caminho}</BadgePath>
        )}
      </div>
    </header>
  )
}

function InvalidQr() {
  return (
    <main className="page-treasure relative isolate flex min-h-dvh items-center justify-center overflow-hidden p-6">
      <article className="card-parchment w-full max-w-md animate-pop text-center p-8">
        <div className="text-5xl mb-4" aria-hidden="true">🧭</div>
        <p className="text-trail text-xs font-bold tracking-widest uppercase mb-2">QR INVÁLIDO</p>
        <h1 className="text-2xl font-bold text-ink mb-3">Este código não está ativo.</h1>
        <p className="text-ink-muted">Verifique o QR ou solicite nova etapa ao organizador.</p>
      </article>
    </main>
  )
}

interface QrLoadResult {
  qrId: string
  qr?: QrDocument
  error: string
}

interface TeamLoadResult {
  qrId: string
  teams: Team[]
  error: string
}

export function PublicQrPage() {
  const { qrId = '' } = useParams()
  const [qrResult, setQrResult] = useState<QrLoadResult>()
  const [teamResult, setTeamResult] = useState<TeamLoadResult>()
  const [teamSelection, setTeamSelection] = useState({ qrId: '', teamId: '' })
  const [registeredQrId, setRegisteredQrId] = useState('')
  const [submitError, setSubmitError] = useState({ qrId: '', message: '' })
  const [savingQrId, setSavingQrId] = useState('')
  const validId = isHashQRCode(qrId)
  const currentQrResult = qrResult?.qrId === qrId ? qrResult : undefined
  const currentTeamResult = teamResult?.qrId === qrId ? teamResult : undefined
  const qr = currentQrResult?.qr
  const memeImageSrc = qr ? getMemeImageUrl(qr.memeImageKey) ?? qr.memeImageUrl : undefined
  const teams = currentTeamResult?.teams ?? []
  const qrError = !db
    ? 'Firebase não está configurado.'
    : currentQrResult?.error ?? ''
  const teamsError = currentTeamResult?.error ?? ''
  const loading = Boolean(db) && validId && (!currentQrResult || !currentTeamResult)
  const selectedTeam = teamSelection.qrId === qrId ? teamSelection.teamId : ''
  const registered = registeredQrId === qrId
  const errorMessage = submitError.qrId === qrId ? submitError.message : ''
  const saving = savingQrId === qrId

  useEffect(() => {
    if (!db || !validId) return

    const stopQr = onSnapshot(
      doc(db, 'qrPublic', qrId),
      (snapshot) => {
        try {
          setQrResult({
            qrId,
            qr: snapshot.exists() ? parseQrDocument(snapshot.id, snapshot.data()) : undefined,
            error: '',
          })
        } catch (error) {
          setQrResult({
            qrId,
            error: error instanceof Error ? error.message : 'Falha ao carregar o QR Code.',
          })
        }
      },
      (error) => {
        setQrResult({ qrId, error: `Falha ao carregar o QR Code: ${error.message}` })
      },
    )
    const stopTeams = onSnapshot(
      query(collection(db, 'equipes'), where('ativo', '==', true)),
      (snapshot) => {
        try {
          setTeamResult({
            qrId,
            teams: snapshot.docs.map((item) => parseTeam(item.id, item.data())),
            error: '',
          })
        } catch (error) {
          setTeamResult({
            qrId,
            teams: [],
            error: error instanceof Error ? error.message : 'Falha ao carregar equipes.',
          })
        }
      },
      (error) => {
        setTeamResult({ qrId, teams: [], error: `Falha ao carregar equipes: ${error.message}` })
      },
    )

    return () => {
      stopQr()
      stopTeams()
    }
  }, [qrId, validId])

  const handleRegister = async () => {
    if (!selectedTeam || !qr) {
      setSubmitError({ qrId, message: 'Selecione uma equipe válida para continuar.' })
      return
    }

    const team = teams.find((item) => item.id === selectedTeam && item.ativo)
    if (!team) {
      setSubmitError({ qrId, message: 'Equipe não encontrada.' })
      return
    }

    setSubmitError({ qrId, message: '' })
    if (!db) {
      setSubmitError({ qrId, message: 'Firebase não está configurado.' })
      return
    }

    setSavingQrId(qrId)
    try {
      await addDoc(collection(db, 'acessos'), {
        qrId: qr.id,
        equipeId: team.id,
        equipeNome: team.nome,
        origem: 'qr',
        timestamp: serverTimestamp(),
      })
      setRegisteredQrId(qrId)
    } catch (error) {
      const details = error instanceof Error ? ` ${error.message}` : ''
      setSubmitError({ qrId, message: `Não foi possível registrar o acesso.${details}` })
    } finally {
      setSavingQrId('')
    }
  }

  const team = teams.find((item) => item.id === selectedTeam)

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6 text-slate-600">
        Carregando QR Code...
      </main>
    )
  }

  if (qrError || teamsError) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <p className="error-text text-center" role="alert">{qrError || teamsError}</p>
      </main>
    )
  }

  if (!qr || !qr.ativo) {
    return <InvalidQr />
  }

  return (
    <main className="page-treasure relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden p-4 sm:p-8">
      <div className="ondas" aria-hidden="true" />
      <RosaVentos />
      <Polvo />
      <Garrafa />
      <article className="card-parchment relative z-10 w-full max-w-lg overflow-hidden animate-pop">
        <SeaHeader caminho={qr.caminho} tipo={qr.tipo} />

        <section className="p-4 sm:p-6">
          {!registered ? (
            <div className="qr-panel p-5 sm:p-7">
              <p className="section-kicker">REGISTRO DA TRIPULAÇÃO</p>
              <h2 className="form-title">Quem encontrou a pista?</h2>
              <p className="form-description">
                Escolha sua equipe para revelar a mensagem encontrada.
              </p>

              <TeamSelect
                teams={teams}
                value={selectedTeam}
                onChange={(teamId) => setTeamSelection({ qrId, teamId })}
                error={errorMessage}
                label="Sua equipe"
              />
              {teams.length === 0 && (
                <p className="mt-3 text-center text-sm text-trail" role="alert">
                  Nenhuma equipe ativa está configurada.
                </p>
              )}

              <Button
                type="button"
                variant="reveal"
                size="lg"
                className="mt-5"
                onClick={handleRegister}
                disabled={!selectedTeam || saving}
              >
                {saving ? 'Registrando...' : 'Revelar pista'}
              </Button>

              <p className="form-note">A dica aparece depois do registro.</p>

              {errorMessage && (
                <p className="mt-3 text-center text-sm text-trail" role="alert">
                  {errorMessage}
                </p>
              )}
            </div>
          ) : (
            <div className="qr-panel space-y-5 p-5 sm:p-7">
              {team && (
                <TeamConfirmed teamName={team.nome} teamId={team.id} />
              )}

              {errorMessage && (
                <p className="sync-warning" role="alert">
                  {errorMessage}
                </p>
              )}

              {qr.tipo === 'dica' ? (
                <HintCard title={qr.nomeDica || 'Dica do mapa'}>
                  {qr.dicaTexto || <em className="text-ink-muted">Sem texto</em>}
                </HintCard>
              ) : (
                <div className="hint-card meme-image-frame" role="region" aria-label="Meme da pista">
                  {memeImageSrc ? (
                    <img
                      src={memeImageSrc}
                      alt="Meme da pista"
                      className="meme-image"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-5 text-center text-ink-muted">
                      Imagem não disponível no momento.
                    </div>
                  )}
                </div>
              )}

              <FooterNote>
                Leiam juntos. Observem o lugar. Boa caçada.
              </FooterNote>
            </div>
          )}
        </section>
      </article>
    </main>
  )
}