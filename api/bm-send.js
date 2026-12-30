// Relays Umami tracker events (POST /bm/api/send) to Umami Cloud with the
// visitor's real IP and user agent. A plain vercel.json rewrite sends
// Vercel's own IP, so Umami split one visitor into several and located
// them wrongly. The destination is fixed, so this is not an open proxy.

const UMAMI_SEND_URL = 'https://cloud.umami.is/api/send'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body
  if (!body || typeof body !== 'object' || !body.payload) {
    return res.status(400).json({ error: 'Invalid event' })
  }

  // On Vercel the first x-forwarded-for entry is the visitor's public IP.
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  // Umami reads payload.ip when present, else the forwarded header.
  if (ip) body.payload.ip = ip

  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': req.headers['user-agent'] || ''
  }
  if (ip) headers['X-Forwarded-For'] = ip
  // The tracker's session cache token: without it every event is re-checked.
  if (req.headers['x-umami-cache']) headers['x-umami-cache'] = req.headers['x-umami-cache']

  try {
    const response = await fetch(UMAMI_SEND_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    })
    // The tracker backs off on 429 using Retry-After.
    const retryAfter = response.headers.get('retry-after')
    if (retryAfter) res.setHeader('Retry-After', retryAfter)
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json')
    return res.status(response.status).send(await response.text())
  } catch {
    return res.status(502).json({ error: 'Umami unreachable' })
  }
}
