function slugify(title) {
  return title
    .toLowerCase()
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createSlugWithHash(title, id) {
  const hash = id.toString(16).padStart(6, '0'); // Örn: 00001a
  return `${slugify(title)}--${hash}`;
}

module.exports = {
  createSlugWithHash,
};
