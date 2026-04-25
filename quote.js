// api/quote.js
// Vercel serverless function — proxies Finnhub requests so the API key
// never touches the browser. Set FINNHUB_KEY in your Vercel environment variables.

export default async function handler(req, res) {
  // CORS — allow your own domain in production
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { symbol } = req.query;

  if (!symbol) {
    return res.status(400).json({ error: 'symbol is required' });
  }

  const apiKey = process.env.FINNHUB_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'FINNHUB_KEY not configured' });
  }

  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol.toUpperCase()}&token=${apiKey}`
    );

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Finnhub request failed' });
    }

    const data = await response.json();

    // Return clean price object
    return res.status(200).json({
      symbol: symbol.toUpperCase(),
      price: data.c,        // current price
      open: data.o,         // open
      high: data.h,         // day high
      low: data.l,          // day low
      prevClose: data.pc,   // previous close
      change: data.d,       // change
      changePct: data.dp,   // change percent
      timestamp: data.t,    // unix timestamp
    });

  } catch (err) {
    return res.status(500).json({ error: 'Internal error', detail: err.message });
  }
}
