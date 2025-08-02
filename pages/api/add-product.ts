import type { NextApiRequest, NextApiResponse } from 'next'
import { Pool } from 'pg'

// Bağlantı stringi sadece env'den okunuyor!
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const data = req.body

  // Zorunlu alan kontrolü
  if (!data.title || !data.category) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  try {
    // Tabloyu oluştur (varsa tekrar oluşturmaz)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS urunler (
        id SERIAL PRIMARY KEY,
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
    `)

    // Insert sorgusu (Postgres'de $1, $2 vs kullanılır)
    const insertQuery = `
      INSERT INTO urunler (
        title, category, introduction, target_audience,
        pros, cons, pricing, access_type, core_features,
        not_for, output_types, justification, link, tags,
        linkguncellendigimi
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
      )
    `

    const values = [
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
      data.linkguncellendigimi ?? 'false'
    ]

    await pool.query(insertQuery, values)

    return res.status(200).json({ ok: true, message: 'Product inserted!' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Database error' })
  }
}
