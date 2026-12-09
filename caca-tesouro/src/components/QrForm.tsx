import { useState } from 'react'
import type { FormEvent } from 'react'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { Label } from './ui/Label'
import { Button } from './ui/Button'
import type { FormState } from '../types'
import { qrPaths } from '../types'
import type { MemeImageAsset } from '../utils/memeImages'

export interface QrFormProps {
  availableMemeImages: MemeImageAsset[]
  initialData?: Partial<FormState>
  onSubmit: (formData: FormState) => void
  submitLabel?: string
  notice?: string
  loading?: boolean
  error?: string
}

export function QrForm({
  availableMemeImages,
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
    memeImageKey: '',
    ativo: true,
    ...initialData,
  })
  const [imageError, setImageError] = useState<string>()
  const selectedMemeImageKey = availableMemeImages.some(
    (image) => image.key === form.memeImageKey,
  )
    ? form.memeImageKey
    : ''

  const handleChange = <Field extends keyof FormState>(field: Field, value: FormState[Field]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (form.tipo === 'meme') {
      if (!selectedMemeImageKey) {
        setImageError('Selecione uma imagem disponível para o meme.')
        return
      }
    }
    setImageError(undefined)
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
        <fieldset aria-describedby="memeImageHelp">
          <legend className="label-field mb-1 block text-sm font-medium text-slate-700">
            Imagem do meme <span className="text-red-500" aria-hidden="true">*</span>
          </legend>
          {availableMemeImages.length > 0 ? (
            <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto overscroll-contain sm:grid-cols-3">
              {availableMemeImages.map((image) => (
                <label
                  key={image.key}
                  className={`cursor-pointer overflow-hidden rounded-xl border p-2 ${
                    selectedMemeImageKey === image.key
                      ? 'border-indigo-600 ring-2 ring-indigo-200'
                      : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="memeImageKey"
                    value={image.key}
                    checked={selectedMemeImageKey === image.key}
                    required
                    onChange={(event) => handleChange('memeImageKey', event.currentTarget.value)}
                    className="mb-2 h-4 w-4 accent-indigo-600"
                  />
                  <img
                    src={image.src}
                    alt={`Prévia de ${image.key}`}
                    className="aspect-square w-full rounded-lg object-contain"
                  />
                  <span className="mt-2 block truncate text-xs text-slate-600">{image.key}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600" role="status">
              Nenhuma imagem disponível. Adicione arquivos em <code>src/assets/memes/</code> e
              publique novamente.
            </p>
          )}
          <p id="memeImageHelp" className="mt-1 text-sm text-slate-500">
            JPG, JPEG, PNG ou GIF. Arquivos já associados por chave a um QR não aparecem aqui.
          </p>
          {imageError && (
            <p className="error-text mt-2" role="alert">
              {imageError}
            </p>
          )}
        </fieldset>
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