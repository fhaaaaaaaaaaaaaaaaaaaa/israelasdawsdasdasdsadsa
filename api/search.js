export default async function handler(req, res) {
  const url = `${process.env.SINT_AWS_URL}/api/search?${new URLSearchParams(req.query)}`;
  try {
    const upstream = await fetch(url, {
      headers: {
        'X-Sint-Key': process.env.SINT_SECRET,
        'X-Forwarded-For': req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
      }
    });
    const data = await upstream.json();
    res.json(data);
  } catch {
    res.json({ results: [], error: 'שגיאת שרת' });
  }
}
