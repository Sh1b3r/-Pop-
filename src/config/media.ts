/**
 * CDN Configuration for Media Assets
 *
 * Automatically fetches all heavy images, logos, and promotional graphics
 * from global cloud CDN (jsDelivr / GitHub), ensuring ZERO disk space is wasted on the local PC!
 */
export const MEDIA_BASE_URL = (
  import.meta.env.DEV ? '' : (import.meta.env.VITE_MEDIA_CDN_URL || '')
).replace(/\/$/, '');

/**
 * Resolves full asset URL.
 * Uses local public/ assets by default, or VITE_MEDIA_CDN_URL when configured.
 */
export function getAssetUrl(path: string): string {
  if (!path) return '';
  if (import.meta.env.DEV && path.startsWith('https://cdn.jsdelivr.net/gh/Sh1b3r/-Pop-@main/')) {
    return path.replace('https://cdn.jsdelivr.net/gh/Sh1b3r/-Pop-@main', '');
  }
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return MEDIA_BASE_URL ? `${MEDIA_BASE_URL}${cleanPath}` : cleanPath;
}

