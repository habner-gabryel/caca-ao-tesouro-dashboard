import { useEffect, useState } from 'react'
import { collection, onSnapshot, type DocumentData } from 'firebase/firestore'
import { db } from '../firebase'
import { parseAccessRecord, parseQrDocument, parseTeam } from '../firestoreData'
import type { AccessRecord, QrDocument, Team } from '../types'

type Stream = 'qrCodes' | 'equipes' | 'acessos'

interface AdminDataState {
  identity: string
  qrCodes: QrDocument[]
  teams: Team[]
  accesses: AccessRecord[]
  loaded: Record<Stream, boolean>
  errors: Record<Stream, string>
}

function emptyState(identity: string): AdminDataState {
  return {
    identity,
    qrCodes: [],
    teams: [],
    accesses: [],
    loaded: { qrCodes: false, equipes: false, acessos: false },
    errors: { qrCodes: '', equipes: '', acessos: '' },
  }
}

export function useAdminData(enabled: boolean, identity: string) {
  const [state, setState] = useState(() => emptyState(''))

  useEffect(() => {
    if (!enabled || !identity || !db) return

    const update = (transform: (current: AdminDataState) => AdminDataState) => {
      setState((current) => transform(current.identity === identity ? current : emptyState(identity)))
    }
    const setStreamError = (stream: Stream, error: unknown) => {
      const message = error instanceof Error ? error.message : 'Erro desconhecido.'
      update((current) => ({
        ...current,
        loaded: { ...current.loaded, [stream]: true },
        errors: { ...current.errors, [stream]: `Falha ao carregar ${stream}: ${message}` },
      }))
    }
    const parseDocuments = <T,>(
      documents: Array<{ id: string; data: (options?: { serverTimestamps: 'estimate' }) => DocumentData }>,
      parser: (id: string, data: DocumentData) => T,
    ) => documents.map((document) => parser(document.id, document.data({ serverTimestamps: 'estimate' })))

    const stopQrCodes = onSnapshot(
      collection(db, 'qrCodes'),
      (snapshot) => {
        try {
          const qrCodes = parseDocuments(snapshot.docs, parseQrDocument)
          update((current) => ({
            ...current,
            qrCodes,
            loaded: { ...current.loaded, qrCodes: true },
            errors: { ...current.errors, qrCodes: '' },
          }))
        } catch (error) {
          setStreamError('qrCodes', error)
        }
      },
      (error) => setStreamError('qrCodes', error),
    )
    const stopTeams = onSnapshot(
      collection(db, 'equipes'),
      (snapshot) => {
        try {
          const teams = parseDocuments(snapshot.docs, parseTeam)
          update((current) => ({
            ...current,
            teams,
            loaded: { ...current.loaded, equipes: true },
            errors: { ...current.errors, equipes: '' },
          }))
        } catch (error) {
          setStreamError('equipes', error)
        }
      },
      (error) => setStreamError('equipes', error),
    )
    const stopAccesses = onSnapshot(
      collection(db, 'acessos'),
      (snapshot) => {
        try {
          const accesses = parseDocuments(snapshot.docs, parseAccessRecord)
          update((current) => ({
            ...current,
            accesses,
            loaded: { ...current.loaded, acessos: true },
            errors: { ...current.errors, acessos: '' },
          }))
        } catch (error) {
          setStreamError('acessos', error)
        }
      },
      (error) => setStreamError('acessos', error),
    )

    return () => {
      stopQrCodes()
      stopTeams()
      stopAccesses()
    }
  }, [enabled, identity])

  const current = enabled && state.identity === identity ? state : emptyState(identity)
  const loading = enabled && Boolean(db) && !Object.values(current.loaded).every(Boolean)
  const configurationError = enabled && !db ? 'Firebase não está configurado.' : ''

  return {
    qrCodes: current.qrCodes,
    teams: current.teams,
    accesses: current.accesses,
    loading,
    error: configurationError || Object.values(current.errors).filter(Boolean).join(' '),
  }
}
