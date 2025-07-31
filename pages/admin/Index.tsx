import { useEffect, useState } from "react";
import styles from "../../styles/HomePage.module.css";
import AdminAuth from "../../components/AdminAuth";

type Product = {
  id: number;
  title: string;
  category: string;
  pricing: string;
  introduction: string;
  access_type: string;
  slug: string;
  linkguncellendigimi: string | boolean;
};

const categoryColors: Record<string, string> = {
  "Text Generator": "#673ab7",
  "Image Generator": "#00bcd4",
  "Video Generator": "#c62828",
  "Audio Generator": "#ff9800",
  // ... diğer kategoriler ...
  "default": "#9e9e9e"
};

function getShortIntro(intro: string): string {
  if (!intro) return "";
  const sentences = intro.split(".").map((s) => s.trim()).filter(Boolean);
  let preview = sentences.slice(0, 2).join(". ") + (sentences.length > 2 ? "..." : ".");
  if (preview.length > 120) {
    preview = preview.slice(0, 120).replace(/\s+\S*$/, "") + "...";
  }
  return preview;
}

export default function AdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState("newest");
  const [linkFilter, setLinkFilter] = useState<"all" | "original" | "modified">("all");

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => {
        setProducts(data);
        setFiltered(data);
      });
  }, []);

  useEffect(() => {
    let data = [...products];

    // Link güncellendi mi filtresi
    if (linkFilter === "original") {
      data = data.filter(
        (p) => p.linkguncellendigimi === "false" || p.linkguncellendigimi === false
      );
    }
    if (linkFilter === "modified") {
      data = data.filter(
        (p) => p.linkguncellendigimi === "true" || p.linkguncellendigimi === true
      );
    }

    // Arama filtresi
    if (search.trim() !== "") {
      const s = search.trim().toLowerCase();
      data = data.filter(
        (p) => p.title.toLowerCase().includes(s) || p.category.toLowerCase().includes(s)
      );
    }

    // Sıralama
    if (sortOption === "newest") data = data.sort((a, b) => b.id - a.id);
    else if (sortOption === "oldest") data = data.sort((a, b) => a.id - b.id);

    setFiltered(data);
  }, [products, search, sortOption, linkFilter]);

  return (
    <AdminAuth>
      <div className={styles.container}>
        <h1 className={styles.title}>Admin Panel</h1>
        <div className={styles.topBar}>
          <input
            type="text"
            placeholder="Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className={styles.select}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
          <select
            value={linkFilter}
            onChange={(e) => setLinkFilter(e.target.value as any)}
            className={styles.select}
          >
            <option value="all">All Links</option>
            <option value="original">Original Link</option>
            <option value="modified">Modified Link (English)</option>
          </select>
        </div>
        <div className={styles.relatedGrid}>
          {filtered.map((product) => {
            const color = categoryColors[product.category] || categoryColors.default;
            // Tüm linkler: /admin/detail/[slug]
            const linkPath = `/admin/detail/${product.slug}`;
            const isModified =
              product.linkguncellendigimi === "true" || product.linkguncellendigimi === true;
            return (
              <a
                key={product.id}
                href={linkPath}
                className={styles.relatedCard}
                style={{ borderColor: color }}
              >
                <div className={styles.relatedBar} style={{ background: color }}>
                  {product.category}
                </div>
                <div className={styles.relatedTitle}>{product.title}</div>
                <div className={styles.relatedBadgeRow}>
                  <span className={styles.badgeMini}>{product.access_type}</span>
                  <span className={styles.badgeMini}>{product.pricing}</span>
                </div>
                <div className={styles.relatedIntro}>{getShortIntro(product.introduction)}</div>
                <div
                  style={{
                    marginTop: 12,
                    fontWeight: 600,
                    color: isModified ? "#378be6" : "#ca4141",
                    fontSize: ".98rem",
                  }}
                >
                  {isModified ? "Modified Link (English)" : "Original Link"}
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </AdminAuth>
  );
}
