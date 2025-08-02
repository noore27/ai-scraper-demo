import { Pool } from 'pg'
const { createSlugWithHash } = require('../../utils/slugify')

// Connection string .env'den çekiliyor!
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export default async function handler(req, res) {
  try {
    // Tüm ürünleri çekiyoruz
    const { rows: products } = await pool.query(`
      SELECT id, title, category, introduction, pricing, access_type, linkguncellendigimi
      FROM urunler
    `)

    const productsWithSlugs = products.map(product => ({
      ...product,
      slug: createSlugWithHash(product.title, product.id),
    }))

    return res.status(200).json(productsWithSlugs)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Database error' })
  }
}
