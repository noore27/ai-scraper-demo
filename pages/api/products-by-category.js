import Database from 'better-sqlite3';
const { createSlugWithHash } = require('../utils/slugify');

export default function handler(req, res) {
  const { category, exceptId } = req.query;
  if (!category) return res.status(400).json({ error: 'No category provided' });

  const db = new Database('urunler.db', { readonly: true });

  let products;
  if (exceptId) {
    products = db.prepare(
      `SELECT id, title, category, introduction, pricing, access_type
       FROM urunler
       WHERE category = ? AND id != ?
       LIMIT 10`
    ).all(category, Number(exceptId));
  } else {
    products = db.prepare(
      `SELECT id, title, category, introduction, pricing, access_type
       FROM urunler
       WHERE category = ?
       LIMIT 10`
    ).all(category);
  }

  const productsWithSlugs = products.map(product => ({
    ...product,
    slug: createSlugWithHash(product.title, product.id)
  }));

  res.status(200).json(productsWithSlugs);
}
