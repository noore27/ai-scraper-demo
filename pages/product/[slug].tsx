import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import styles from "../../styles/ProductDetail.module.css";

// Renkler (ana sayfadakiyle aynı)
const categoryColors: Record<string, string> = {
  'Text Generator': '#673ab7',
  'Image Generator': '#00bcd4',
  'Video Generator': '#c62828',
  'Audio Generator': '#ff9800',
  'Coding Assistant': '#3949ab',
  'SEO Tool': '#43a047',
  'Chatbot / Conversational Assistant': '#00897b',
  'Automation & Integration': '#ffb300',
  'Data Analysis Tool': '#795548',
  'Education Assistant': '#4caf50',
  'Presentation/Slides Tool': '#f06292',
  'Marketing Tool': '#6d4c41',
  'Writing & Language Checking': '#ec407a',
  'Social Media Manager': '#00acc1',
  'Translation Tool': '#7e57c2',
  'Meeting / Note-taking Tool': '#ff7043',
  'CRM / Customer Management': '#1976d2',
  'Email Assistant': '#009688',
  'Image Editing': '#fbc02d',
  'Web Design Tool': '#388e3c',
  'Code Review & Testing': '#0288d1',
  'Content Planner': '#ff8f00',
  'Project Management': '#8d6e63',
  'Finance & Accounting Tool': '#689f38',
  'Survey & Forms Tool': '#5e35b1',
  'Server / Infrastructure Management': '#00838f',
  'Healthcare & Medical Assistant': '#e53935',
  'Game & Entertainment Tool': '#d81b60',
  'Security & Penetration Testing': '#607d8b',
  'Virtual Assistant / Personal Assistant': '#43a047',
  'default': '#9e9e9e'
};
const accessColors: Record<string, string> = {
  'Open': '#43a047',
  'Login Required': '#ffb300',
  'Invite Only': '#e53935',
  'default': '#9e9e9e'
};
const pricingColors: Record<string, string> = {
  'free': '#388e3c',
  'freemium': '#1976d2',
  'paid': '#ffc400ff',
  'default': '#bdbdbd'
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
  logo_link?: string;
  linkguncellendigimi: string | boolean;
  slug?: string;
};

function getShortIntro(intro: string): string {
  if (!intro) return '';
  const sentences = intro.split('.').map(s => s.trim()).filter(Boolean);
  let preview = sentences.slice(0, 2).join('. ') + (sentences.length > 2 ? '...' : '.');
  if (preview.length > 120) {
    preview = preview.slice(0, 120).replace(/\s+\S*$/, '') + '...';
  }
  return preview;
}

function normalizeCategoryKey(cat: string) {
  if (!cat) return '';
  return cat.trim();
}

// SimilarProducts Component
function SimilarProducts({
  currentId,
  currentCategory,
}: {
  currentId: number;
  currentCategory: string;
}) {
  const [similar, setSimilar] = useState<Product[]>([]);
  const [other, setOther] = useState<Product[]>([]);
  const [otherLoading, setOtherLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Aynı kategoriden ürünleri çek
    fetch(
      `/api/products-by-category?category=${encodeURIComponent(currentCategory)}&exclude=${currentId}&limit=20`
    )
      .then((res) => res.json())
      .then((arr) => {
        if (isMounted) setSimilar(arr);
      });

    // Her zaman diğer kategorilerden en az 25 ürün çek
    fetch(
      `/api/products-from-other-categories?category=${encodeURIComponent(currentCategory)}&exclude=${currentId}&limit=40`
    )
      .then((res) => res.json())
      .then((arr) => {
        if (isMounted) {
          setOther(arr.slice(0, 25));
          setOtherLoading(false);
        }
      });

    return () => { isMounted = false; };
  }, [currentId, currentCategory]);

  // Eğer hiç veri yoksa hiç gösterme
  if (similar.length === 0 && (other.length === 0 || otherLoading)) return null;

  return (
    <div>
      {/* Aynı kategoriden ürünler varsa göster */}
      {similar.length > 0 && (
        <>
          <h2 className={styles.similarTitle}>
            Other Tools in <span style={{ color: categoryColors[currentCategory] || "#6646e0" }}>{currentCategory}</span>
          </h2>
          <div className={styles.relatedGrid}>
            {similar.map((prod) => {
              const catKey = normalizeCategoryKey(prod.category);
              const color =
                categoryColors[catKey] ||
                categoryColors[catKey.trim()] ||
                categoryColors[catKey.replace(/\s+/g, ' ')] ||
                categoryColors.default;

              return (
                <a
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  className={styles.relatedCard}
                  style={{ borderColor: color, boxShadow: "0 2px 12px 0 #e5e9f2" }}
                >
                  <div className={styles.relatedBar} style={{ background: color }}>
                    {prod.category}
                  </div>
                  <div className={styles.relatedTitle}>{prod.title}</div>
                  <div className={styles.relatedBadgeRow}>
                    <span
                      className={styles.badgeMini}
                      style={{ background: accessColors[prod.access_type] || accessColors.default }}
                    >
                      {prod.access_type}
                    </span>
                    <span
                      className={styles.badgeMini}
                      style={{ background: pricingColors[prod.pricing.toLowerCase()] || pricingColors.default }}
                    >
                      {prod.pricing.charAt(0).toUpperCase() + prod.pricing.slice(1)}
                    </span>
                  </div>
                  <div className={styles.relatedIntro}>
                    {getShortIntro(prod.introduction)}
                  </div>
                </a>
              );
            })}
          </div>
        </>
      )}
      {/* Her durumda, diğer kategorilerden ürünler (minimum 25) */}
      {other.length > 0 && (
        <>
          <h2 className={styles.similarTitle} style={{ marginTop: 34 }}>
            Explore Other Categories
          </h2>
          <div className={styles.relatedGrid}>
            {other.map((prod) => {
              const catKey = normalizeCategoryKey(prod.category);
              const color =
                categoryColors[catKey] ||
                categoryColors[catKey.trim()] ||
                categoryColors[catKey.replace(/\s+/g, ' ')] ||
                categoryColors.default;

              return (
                <a
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  className={styles.relatedCard}
                  style={{
                    borderColor: color,
                    boxShadow: "0 2px 18px 0 #e3e6ee",
                    transition: "box-shadow 0.2s",
                  }}
                >
                  <div className={styles.relatedBar} style={{ background: color }}>
                    {prod.category}
                  </div>
                  <div className={styles.relatedTitle}>{prod.title}</div>
                  <div className={styles.relatedBadgeRow}>
                    <span
                      className={styles.badgeMini}
                      style={{ background: accessColors[prod.access_type] || accessColors.default }}
                    >
                      {prod.access_type}
                    </span>
                    <span
                      className={styles.badgeMini}
                      style={{ background: pricingColors[prod.pricing.toLowerCase()] || pricingColors.default }}
                    >
                      {prod.pricing.charAt(0).toUpperCase() + prod.pricing.slice(1)}
                    </span>
                  </div>
                  <div className={styles.relatedIntro}>
                    {getShortIntro(prod.introduction)}
                  </div>
                </a>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminProductDetail() {
  const router = useRouter();
  const { slug } = router.query;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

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
        setLoading(false);
      })
      .catch(() => {
        setProduct(null);
        setLoading(false);
      });
  }, [slug]);

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (!product) return <div className={styles.notfound}>Product not found.</div>;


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
    <div className={styles.detailContainer}>
      <div className={styles.headerRow}>
        {product.logo_link && (
          <img
            src={product.logo_link}
            alt={`${product.title} logo`}
            className={styles.logoInline}
          />
        )}
        <h1 className={styles.productTitle} style={{ margin: 0 }}>{product.title}</h1>
      </div>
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
          style={{ background: pricingColors[product.pricing.toLowerCase()] || pricingColors.default }}
        >
          {product.pricing.charAt(0).toUpperCase() + product.pricing.slice(1)}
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

      {/* Benzer ve diğer ürünler */}
      <SimilarProducts currentId={product.id} currentCategory={product.category} />
    </div>
  );
}
