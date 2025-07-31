import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import styles from "../../../styles/ProductDetail.module.css";
import AdminAuth from "../../../components/AdminAuth"; // MUTLAKA!

// Renkler
const categoryColors: Record<string, string> = {
  "Text Generator": "#8e7dff",
  "Image Generator": "#21b6ff",
  "Video Generator": "#e57373",
  "Audio Generator": "#ffb74d",
  // ... diğer kategoriler ...
  "default": "#bbb"
};
const pricingColors: Record<string, string> = {
  Free: "#4caf50",
  Freemium: "#ffb300",
  Paid: "#e53935",
  default: "#607d8b",
};
const accessColors: Record<string, string> = {
  Open: "#388e3c",
  Closed: "#c62828",
  "Limited": "#ffa000",
  "Invite Only": "#3949ab",
  default: "#607d8b",
};

type Product = {
  id: number;
  title: string;
  category: string;
  introduction: string;
  target_audience?: string;
  pros?: string;
  cons?: string;
  pricing: string;
  access_type: string;
  core_features?: string;
  not_for?: string;
  output_types?: string;
  justification?: string;
  link?: string;
  tags?: string;
  linkguncellendigimi: string | boolean;
};

export default function AdminProductDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  // Link güncelleme için:
  const [editLink, setEditLink] = useState('');
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!slug) return;
    const theSlug = Array.isArray(slug) ? slug[0] : slug;

    fetch(`/api/product/${theSlug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setEditLink(data.link || '');
        setLoading(false);
      })
      .catch(() => {
        setProduct(null);
        setLoading(false);
      });
  }, [slug]);

  // Güncelleme fonksiyonu
  const handleUpdateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setUpdating(true);
    setSuccessMsg('');
    const res = await fetch('/api/update-link', {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: product.id, newLink: editLink })
    });
    if (res.ok) {
      setSuccessMsg("Link successfully updated!");
      setProduct({ ...product, link: editLink, linkguncellendigimi: 'true' });
    }
    setUpdating(false);
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (!product) return <div className={styles.notfound}>Product not found.</div>;

  // Etiketler ve renkler
  const statusText =
    product.linkguncellendigimi === "true" || product.linkguncellendigimi === true
      ? "Modified Link (English)"
      : "Original Link";
  const statusColor =
    product.linkguncellendigimi === "true" || product.linkguncellendigimi === true
      ? "#378be6"
      : "#ca4141";

  const tags: string[] = product.tags
    ? product.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    : [];

  function Section({ title, content }: { title: string; content?: string }) {
    if (!content) return null;
    return (
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{title}</div>
        <pre className={styles.pre}>{content}</pre>
      </div>
    );
  }

  return (
    <AdminAuth>
      <div className={styles.detailContainer}>
        <h1 className={styles.productTitle}>{product.title}</h1>
        <div className={styles.badgeRow}>
          <span
            className={styles.badge}
            style={{ background: categoryColors[product.category] || categoryColors.default }}
          >
            {product.category}
          </span>
          <span
            className={styles.badge}
            style={{ background: accessColors[product.access_type] || accessColors.default }}
          >
            {product.access_type}
          </span>
          <span
            className={styles.badge}
            style={{ background: pricingColors[product.pricing] || pricingColors.default }}
          >
            {product.pricing}
          </span>
          <span
            className={styles.badge}
            style={{ background: statusColor, marginLeft: 8 }}
          >
            {statusText}
          </span>
        </div>

        <Section title="Introduction" content={product.introduction} />
        <Section title="Target Audience" content={product.target_audience} />
        <Section title="Pros" content={product.pros} />
        <Section title="Cons" content={product.cons} />
        <Section title="Core Features" content={product.core_features} />
        <Section title="Not For" content={product.not_for} />
        <Section title="Output Types" content={product.output_types} />
        <Section title="Justification" content={product.justification} />

        {product.link && (
          <div className={styles.section}>
            <a
              href={product.link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.visitBtn}
              style={{ marginTop: 16, display: "inline-block" }}
            >
              Visit Website
            </a>
          </div>
        )}

        {/* Link Güncelleme Formu (Sadece Admin) */}
        <div style={{ marginTop: 36, padding: 20, background: "#f8fafc", borderRadius: 9 }}>
          <form onSubmit={handleUpdateLink} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ fontWeight: 600 }}>Update Product Link</label>
            <input
              type="text"
              value={editLink}
              onChange={e => setEditLink(e.target.value)}
              style={{ padding: 8, borderRadius: 5, border: '1px solid #ccc', fontSize: '1rem' }}
            />
            <button type="submit" disabled={updating}
              style={{
                background: "#378be6", color: "#fff", padding: "8px 18px",
                border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer"
              }}>
              {updating ? "Updating..." : "Update Link"}
            </button>
            {successMsg && <div style={{ color: "#43a047", fontWeight: 500 }}>{successMsg}</div>}
          </form>
        </div>

        {tags.length > 0 && (
          <div className={styles.section}>
            <div className={styles.tagRow}>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={styles.tagBadge}
                  style={{ background: "#b4adfc", color: "#232a4e" }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminAuth>
  );
}
