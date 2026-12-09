import type { QrDocument } from '../types'

export interface MemeImageAsset {
  key: string
  src: string
}

const imageUrls = import.meta.glob<string>(
  '../assets/memes/*.{jpg,jpeg,png,gif,JPG,JPEG,PNG,GIF}',
  { eager: true, query: '?url', import: 'default' },
)

export const memeImageAssets: MemeImageAsset[] = Object.entries(imageUrls)
  .map(([path, src]) => ({
    key: path.slice(path.lastIndexOf('/') + 1),
    src,
  }))
  .sort((left, right) => left.key.localeCompare(right.key))

const memeImageUrls = new Map(memeImageAssets.map(({ key, src }) => [key, src]))

export function getAvailableMemeImages(
  qrCodes: readonly Pick<QrDocument, 'memeImageKey'>[],
): MemeImageAsset[] {
  const usedKeys = new Set(
    qrCodes
      .map((qr) => qr.memeImageKey)
      .filter((key): key is string => Boolean(key)),
  )

  return memeImageAssets.filter(({ key }) => !usedKeys.has(key))
}

export function getMemeImageUrl(key?: string): string | undefined {
  return key ? memeImageUrls.get(key) : undefined
}
