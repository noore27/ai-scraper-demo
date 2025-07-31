import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { password } = req.body;

  if (password === process.env.ADMIN_PASSWORD) {
    // Set HttpOnly cookie (24 saat geçerli)
    res.setHeader(
      'Set-Cookie',
      `admin_token=ok; HttpOnly; Path=/; Max-Age=86400; SameSite=Strict`
    );
    return res.status(200).json({ ok: true });
  }
  res.status(401).json({ error: "Unauthorized" });
}
