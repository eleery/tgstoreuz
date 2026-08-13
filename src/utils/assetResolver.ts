import { BASE_URL } from '@/services/api'

/**
 * Resolves asset URLs against BASE_URL
 * @param path - The asset path (can be relative or absolute)
 * @returns The resolved absolute URL or null if path is invalid
 */
export function resolveAssetUrl(path: string | null | undefined): string | null {
  // Return null for missing/empty paths
  if (!path || path.trim() === '') {
    return null
  }

  const trimmedPath = path.trim()

  // Return as-is if already absolute (http/https/data/blob)
  if (
    trimmedPath.startsWith('http://') ||
    trimmedPath.startsWith('https://') ||
    trimmedPath.startsWith('data:') ||
    trimmedPath.startsWith('blob:')
  ) {
    return trimmedPath
  }

  // Handle storage paths (product images, logos, etc)
  // If path doesn't start with /storage/, prepend it
  let relativePath = trimmedPath
  if (!relativePath.startsWith('/storage/')) {
    // Remove leading slash if present to avoid double slashes
    const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath
    relativePath = `/storage/${cleanPath}`
  }

  // Join BASE_URL with storage path
  const baseUrl = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL

  return `${baseUrl}${relativePath}`
}

/**
 * Get a placeholder image URL
 * @returns A data URI for a placeholder image
 */
export function getPlaceholderImage(): string {
  // Simple gray placeholder SVG
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2YzZjRmNiIvPjwvc3ZnPg=='
}

/**
 * Resolve asset URL with fallback to placeholder
 * @param path - The asset path
 * @returns The resolved URL or placeholder if path is invalid
 */
export function resolveAssetUrlWithFallback(path: string | null | undefined): string {
  return resolveAssetUrl(path) ?? getPlaceholderImage()
}

type AssetPreset = 'thumb' | 'card' | 'gallery'

const ASSET_PRESETS: Record<AssetPreset, { w: number; q: number }> = {
  thumb: { w: 160, q: 70 },
  card: { w: 480, q: 75 },
  gallery: { w: 1080, q: 82 }
}

/**
 * Resolve asset URL and append lightweight transform hints for image delivery.
 * Backends/CDNs that support query transforms can downscale images;
 * others will safely ignore these params.
 */
export function resolveAssetUrlWithPreset(path: string | null | undefined, preset: AssetPreset): string {
  const resolved = resolveAssetUrl(path)
  if (!resolved) return getPlaceholderImage()
  if (resolved.startsWith('data:') || resolved.startsWith('blob:')) return resolved

  const params = ASSET_PRESETS[preset]
  const separator = resolved.includes('?') ? '&' : '?'
  return `${resolved}${separator}w=${params.w}&q=${params.q}&fit=cover`
}
