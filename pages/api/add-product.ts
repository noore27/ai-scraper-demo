import type { NextApiRequest, NextApiResponse } from 'next';
import Database from 'better-sqlite3';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  // POST edilen body'yi al
  const data = req.body;

  // Zorunlu alanları kontrol et
  if (!data.title || !data.category) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Veritabanına bağlan
  const db = new Database('urunler.db');

  // Tablo yoksa oluştur (ilk kez ekleme için)
  db.prepare(`
    CREATE TABLE IF NOT EXISTS urunler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      category TEXT,
      introduction TEXT,
      target_audience TEXT,
      pros TEXT,
      cons TEXT,
      pricing TEXT,
      access_type TEXT,
      core_features TEXT,
      not_for TEXT,
      output_types TEXT,
      justification TEXT,
      link TEXT,
      tags TEXT,
      linkguncellendigimi TEXT
    )
  `).run();

  // Veriyi ekle
  const stmt = db.prepare(`
    INSERT INTO urunler (
      title, category, introduction, target_audience,
      pros, cons, pricing, access_type, core_features,
      not_for, output_types, justification, link, tags,
      linkguncellendigimi
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    data.title,
    data.category,
    data.introduction,
    data.target_audience,
    data.pros,
    data.cons,
    data.pricing,
    data.access_type,
    data.core_features,
    data.not_for,
    data.output_types,
    data.justification,
    data.link,
    data.tags,
    data.linkguncellendigimi ?? "false" // null/undefined ise false yaz
  );

  res.status(200).json({ ok: true, message: "Product inserted!" });
}
