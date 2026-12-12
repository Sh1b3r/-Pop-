const IMG_BASE = 'https://images.hobbydb.com/processed_uploads/catalog_item_photo/catalog_item_photo/image/';

export default async function handler(req, res) {
  const rel = typeof req.query.p === 'string' ? req.query.p.trim() : '';
  if (!rel || rel.includes('..') || rel.startsWith('http') || rel.startsWith('/')) {
    return res.status(400).send('Invalid image path');
  }

  try {
    const upstream = await fetch(`${IMG_BASE}${rel}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!upstream.ok) {
      return res.status(upstream.status).send('Image not found');
    }

    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    const buffer = Buffer.from(await upstream.arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    return res.status(200).send(buffer);
  } catch {
    return res.status(502).send('Upstream image fetch failed');
  }
}
