import type { NextApiRequest, NextApiResponse } from 'next';
import * as cookie from 'cookie';   

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const cookies = req.headers.cookie ? cookie.parse(req.headers.cookie) : {};
  if (cookies.admin_token === "ok") {
    return res.json({ ok: true });
  }
  res.json({ ok: false });
}
