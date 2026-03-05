// api/csv.js – Vercel Serverless Function

const files = new Map(); // memória do processo (suficiente pro seu uso leve)

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { filename, content } = req.body || {};

    if (!filename || !content) {
      return res.status(400).json({ error: 'Missing filename or content' });
    }

    const safeName = String(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    // Guarda o conteúdo em memória
    files.set(id, {
      filename: safeName,
      content,
      createdAt: Date.now(),
    });

    // URL de download aponta para GET na própria função
    const url = `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers.host}/api/csv?id=${encodeURIComponent(id)}`;

    return res.status(201).json({ url, id, filename: safeName });
  }

  if (req.method === 'GET') {
    const { id } = req.query || {};
    if (!id || !files.has(id)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const file = files.get(id);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.filename}"`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return res.status(200).send(file.content);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
