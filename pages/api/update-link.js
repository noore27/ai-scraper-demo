// pages/api/update-link.js
import { Pool } from 'pg'

// PostgreSQL bağlantısı .env dosyasından okunuyor
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { id, newLink } = req.body
  if (!id || !newLink) {
    return res.status(400).json({ error: 'Missing data' })
  }

  try {
    await pool.query(
      `
      UPDATE urunler
      SET link = $1, linkguncellendigimi = 'true'
      WHERE id = $2
      `,
      [newLink, id]
    )

    return res.status(200).json({ success: true })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Database error' })
  }
}
