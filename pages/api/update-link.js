// pages/api/update-link.js
import Database from 'better-sqlite3';

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { id, newLink } = req.body;
  if (!id || !newLink) {
    return res.status(400).json({ error: "Missing data" });
  }
  const db = new Database('urunler.db');
  db.prepare(`
    UPDATE urunler 
    SET link = ?, linkguncellendigimi = 'true'
    WHERE id = ?
  `).run(newLink, id);
  res.status(200).json({ success: true });
}
