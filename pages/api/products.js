import Database from 'better-sqlite3';
const { createSlugWithHash } = require('../utils/slugify');

export default function handler(req, res) {
  const db = new Database('urunler.db', { readonly: true });

  // linkguncellendigimi alanını da çek!
  const products = db.prepare(`
    SELECT id, title, category, introduction, pricing, access_type, linkguncellendigimi
    FROM urunler
  `).all();

  const productsWithSlugs = products.map(product => ({
    ...product,
    slug: createSlugWithHash(product.title, product.id)
  }));

  res.status(200).json(productsWithSlugs);
}
