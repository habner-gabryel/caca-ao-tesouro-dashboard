const MAX_MEME_IMAGE_SIZE = 5 * 1024 * 1024

const MIME_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
}

function getImageMetadata(file: File): { extension: string; contentType: string } | undefined {
  const extensionStart = file.name.lastIndexOf('.')
  if (extensionStart <= 0) return undefined

  const extension = file.name.slice(extensionStart + 1).toLowerCase()
  const contentType = MIME_TYPES[extension]

  if (!contentType || (file.type && file.type.toLowerCase() !== contentType)) {
    return undefined
  }

  return { extension, contentType }
}

export function validateMemeImageFile(file: File | null): string | undefined {
  if (!file) return 'Selecione uma imagem para o meme.'
  if (file.size > MAX_MEME_IMAGE_SIZE) return 'O arquivo deve ter no máximo 5 MB.'
  if (!getImageMetadata(file)) return 'Formato inválido. Envie JPG, JPEG, PNG ou GIF.'
}

export function getMemeImageMetadata(file: File): { extension: string; contentType: string } {
  const error = validateMemeImageFile(file)
  if (error) throw new Error(error)

  const metadata = getImageMetadata(file)
  if (!metadata) throw new Error('Formato de imagem inválido.')
  return metadata
}
