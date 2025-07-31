import { Pool } from 'pg';
const { createSlugWithHash } = require('../../utils/slugify');

const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_LsmpxowXf8T5@ep-bitter-smoke-aew7d3nn-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
});

export default async function handler(req, res) {
  try {
    // linkguncellendigimi alanı dahil hepsini çekiyoruz
    const { rows: products } = await pool.query(`
      SELECT id, title, category, introduction, pricing, access_type, linkguncellendigimi
      FROM urunler
    `);

    const productsWithSlugs = products.map(product => ({
      ...product,
      slug: createSlugWithHash(product.title, product.id)
    }));

    return res.status(200).json(productsWithSlugs);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Database error' });
  }
}
