import { Pool } from 'pg';
const { createSlugWithHash } = require('../../utils/slugify');

const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_LsmpxowXf8T5@ep-bitter-smoke-aew7d3nn-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
});

export default async function handler(req, res) {
  const { category, exceptId } = req.query;

  if (!category) return res.status(400).json({ error: 'No category provided' });

  try {
    let products;
    if (exceptId) {
      const { rows } = await pool.query(
        `SELECT id, title, category, introduction, pricing, access_type
         FROM urunler
         WHERE category = $1 AND id != $2
         LIMIT 10`,
        [category, Number(exceptId)]
      );
      products = rows;
    } else {
      const { rows } = await pool.query(
        `SELECT id, title, category, introduction, pricing, access_type
         FROM urunler
         WHERE category = $1
         LIMIT 10`,
        [category]
      );
      products = rows;
    }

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
