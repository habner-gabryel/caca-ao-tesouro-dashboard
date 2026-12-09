import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { Label } from './ui/Label'
import { Button } from './ui/Button'
import type { FormState } from '../types'
import { qrPaths } from '../types'
import { validateMemeImageFile } from '../utils/memeImage'

export interface QrFormProps {
  initialData?: Partial<FormState>
  onSubmit: (formData: FormState) => void
  submitLabel?: string
  notice?: string
  loading?: boolean
  error?: string
}

export function QrForm({
  initialData,
  onSubmit,
  submitLabel = 'Gerar QR',
  notice,
  loading = false,
  error,
}: QrFormProps) {
  const [form, setForm] = useState<FormState>({
    tipo: 'dica',
    local: 'Pátio',
    nomeDica: '',
    dicaTexto: 'A pista está no ponto mais alto da área central.',
    caminho: '',
    memeFile: null,
    ativo: true,
    ...initialData,
  })
  const [fileError, setFileError] = useState<string>()

  const handleChange = <Field extends keyof FormState>(field: Field, value: FormState[Field]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0] ?? null
    const validationError = file ? validateMemeImageFile(file) : undefined
    if (validationError) event.currentTarget.value = ''
    setFileError(validationError)
    handleChange('memeFile', validationError ? null : file)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (form.tipo === 'meme') {
      const validationError = validateMemeImageFile(form.memeFile)
      if (validationError) {
        setFileError(validationError)
        return
      }
    }
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="tipo">Tipo</Label>
        <Select
          id="tipo"
          value={form.tipo}
          onChange={(e) => handleChange('tipo', e.target.value as 'dica' | 'meme')}
          options={[
            { value: 'dica', label: 'Dica' },
            { value: 'meme', label: 'Meme' },
          ]}
        />
      </div>

      {form.tipo === 'dica' ? (
        <>
          <Input
            label="Nome da Dica"
            id="nomeDica"
            value={form.nomeDica}
            onChange={(e) => handleChange('nomeDica', e.target.value)}
            placeholder="Ex.: Caminho do relógio"
            required
          />
          <Select
            id="caminho"
            label="Caminho"
            value={form.caminho}
            onChange={(e) => handleChange('caminho', e.target.value as FormState['caminho'])}
            options={qrPaths.map((caminho) => ({ value: caminho, label: caminho }))}
            placeholder="Selecione o caminho"
            required
          />
          <div>
            <Label htmlFor="dicaTexto">Texto da dica</Label>
            <textarea
              id="dicaTexto"
              className="input-field min-h-30 resize-y p-3 w-full"
              value={form.dicaTexto}
              onChange={(e) => handleChange('dicaTexto', e.target.value)}
              placeholder="Descreva a dica..."
            />
          </div>
        </>
      ) : (
        <div>
          <Label htmlFor="memeFile">Arquivo do meme</Label>
          <input
            id="memeFile"
            type="file"
            accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
            required
            aria-describedby="memeFileHelp"
            onChange={handleFileChange}
            className="input-field w-full"
          />
          <p id="memeFileHelp" className="mt-1 text-sm text-slate-500">
            JPG, JPEG, PNG ou GIF. Máximo de 5 MB.
          </p>
          {form.memeFile && (
            <p className="mt-1 text-sm text-slate-600">{form.memeFile.name}</p>
          )}
          {fileError && (
            <p className="error-text mt-2" role="alert">
              {fileError}
            </p>
          )}
        </div>
      )}

      <Input
        label="Local/descrição"
        id="local"
        value={form.local}
        onChange={(e) => handleChange('local', e.target.value)}
        placeholder="Pátio, Auditório, etc."
      />

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="ativo"
          checked={form.ativo}
          onChange={(e) => handleChange('ativo', e.target.checked)}
          className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
        />
        <Label htmlFor="ativo" className="mb-0 cursor-pointer text-nav-text">
          QR ativo
        </Label>
      </div>

      <Button type="submit" fullWidth size="lg" disabled={loading}>
        {submitLabel}
      </Button>

      {notice && <p className="success-text text-center">{notice}</p>}
      {error && <p className="error-text text-center" role="alert">{error}</p>}
    </form>
  )
}