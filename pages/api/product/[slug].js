const { Pool } = require('pg')
const { createSlugWithHash } = require('../../../utils/slugify')

// Connection string artık .env'den geliyor!
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export default async function handler(req, res) {
  const { slug } = req.query

  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: 'No slug provided' })
  }

  // Slug sonunda --HASH olmalı
  const match = slug.match(/^(.*)--([0-9a-fA-F]+)$/)
  if (!match) {
    return res.status(400).json({ error: 'Invalid slug format' })
  }

  const id = parseInt(match[2], 16)

  try {
    // PostgreSQL'den ürünü çek
    const { rows } = await pool.query('SELECT * FROM urunler WHERE id = $1', [id])
    const product = rows[0]

    if (!product) {
      return res.status(404).json({ error: 'Product not found' })
    }

    // LOG buraya!
    console.log('GELEN SLUG:', slug)
    console.log('DB TITLE:', product.title)
    console.log('DB ID:', product.id)
    console.log('YENI SLUG:', createSlugWithHash(product.title, product.id))
    // console.log(product)

    // Ürünün slug'ını tekrar oluştur, gelen slug ile karşılaştır
    const generatedSlug = createSlugWithHash(product.title, product.id)
    if (generatedSlug !== slug) {
      return res.status(404).json({ error: 'Slug and product do not match' })
    }

    // Tüm ürün detaylarını döndür
    return res.status(200).json(product)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Database error' })
  }
}
