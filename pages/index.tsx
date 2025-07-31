import { useEffect, useState } from 'react';
import styles from '../styles/HomePage.module.css';

type Product = {
  id: number;
  title: string;
  category: string;
  pricing: string;
  introduction: string;
  access_type: string;
  slug: string;
};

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

function getShortIntro(intro: string): string {
  if (!intro) return '';
  const sentences = intro.split('.').map(s => s.trim()).filter(Boolean);
  let preview = sentences.slice(0, 2).join('. ') + (sentences.length > 2 ? '...' : '.');
  if (preview.length > 120) {
    preview = preview.slice(0, 120).replace(/\s+\S*$/, '') + '...';
  }
  return preview;
}

const LS_KEY = 'filters_v2';

function normalizeCategoryKey(cat: string) {
  if (!cat) return '';
  return cat.trim();
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [sortOption, setSortOption] = useState('newest');

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAccess, setSelectedAccess] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);

  const [draftCategories, setDraftCategories] = useState<string[]>([]);
  const [draftAccess, setDraftAccess] = useState<string[]>([]);
  const [draftPricing, setDraftPricing] = useState<string[]>([]);

  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [allAccessTypes, setAllAccessTypes] = useState<string[]>([]);
  const [allPricingTypes, setAllPricingTypes] = useState<string[]>([]);

  const [showFilters, setShowFilters] = useState(false);

  // 1. İlk yüklemede filtreleri localStorage'dan yükle
  useEffect(() => {
    const data = localStorage.getItem(LS_KEY);
    if (data) {
      try {
        const obj = JSON.parse(data);
        setSelectedCategories(obj.selectedCategories || []);
        setSelectedAccess(obj.selectedAccess || []);
        setSelectedPricing(obj.selectedPricing || []);
      } catch {}
    }
  }, []);

  // 2. Filtreler değişirse localStorage'a kaydet ve filtrele
  useEffect(() => {
    localStorage.setItem(
      LS_KEY,
      JSON.stringify({
        selectedCategories,
        selectedAccess,
        selectedPricing
      })
    );
    filterAndSort(search, selectedCategories, selectedAccess, selectedPricing, sortOption);
    // eslint-disable-next-line
  }, [selectedCategories, selectedAccess, selectedPricing]);

  // 3. Ürünleri yükle
  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data: Product[]) => {
        setProducts(data);
        setFiltered(data);

        setAllCategories(Array.from(new Set(data.map((p) => p.category))) as string[]);
        setAllAccessTypes(Array.from(new Set(data.map((p) => p.access_type))) as string[]);
        setAllPricingTypes(Array.from(new Set(data.map((p) => p.pricing.toLowerCase()))) as string[]);
      });
  }, []);

  // 4. Ürünler değişirse (ör: sayfa geri gelince) mevcut filtrelere göre tekrar filtrele
  useEffect(() => {
    filterAndSort(search, selectedCategories, selectedAccess, selectedPricing, sortOption);
    // eslint-disable-next-line
  }, [products]);

  // 5. Arama veya sıralama değişirse tekrar filtrele
  useEffect(() => {
    filterAndSort(search, selectedCategories, selectedAccess, selectedPricing, sortOption);
    // eslint-disable-next-line
  }, [search, sortOption]);

  const normalize = (str: string): string => {
    return str
      .toLowerCase()
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u')
      .replace(/[^a-z0-9]/g, '');
  };

  const levenshteinDistance = (a: string, b: string): number => {
    const dp = Array.from({ length: a.length + 1 }, () =>
      Array(b.length + 1).fill(0)
    );
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[a.length][b.length];
  };

  const pricingOrder = (pricing: string): number => {
    switch (pricing.toLowerCase()) {
      case 'free':
        return 1;
      case 'freemium':
        return 2;
      case 'paid':
        return 3;
      default:
        return 4;
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    filterAndSort(value, selectedCategories, selectedAccess, selectedPricing, sortOption);
  };

  const handleSort = (option: string) => {
    setSortOption(option);
    filterAndSort(search, selectedCategories, selectedAccess, selectedPricing, option);
  };

  const toggleCheckbox = (value: string, list: string[], setter: (val: string[]) => void) => {
    if (list.includes(value)) {
      setter(list.filter((v) => v !== value));
    } else {
      setter([...list, value]);
    }
  };

  const applyFilters = () => {
    setSelectedCategories(draftCategories);
    setSelectedAccess(draftAccess);
    setSelectedPricing(draftPricing);
    setShowFilters(false);
  };

  const cancelFilters = () => {
    setDraftCategories(selectedCategories);
    setDraftAccess(selectedAccess);
    setDraftPricing(selectedPricing);
    setShowFilters(false);
  };

  const clearAllFilters = () => {
    setDraftCategories([]);
    setDraftAccess([]);
    setDraftPricing([]);
  };

  const openFilterMenu = () => {
    setDraftCategories(selectedCategories);
    setDraftAccess(selectedAccess);
    setDraftPricing(selectedPricing);
    setShowFilters(!showFilters);
  };

  const filterAndSort = (
    searchVal: string,
    categories: string[],
    access: string[],
    pricing: string[],
    sort: string
  ) => {
    const normSearch = normalize(searchVal);

    let result = products.filter((p) => {
      const matchesSearch =
        normalize(p.title).includes(normSearch) ||
        levenshteinDistance(normalize(p.title), normSearch) <= 3;

      const matchesCategory = categories.length === 0 || categories.includes(p.category);
      const matchesAccess = access.length === 0 || access.includes(p.access_type);
      const matchesPricing = pricing.length === 0 || pricing.includes(p.pricing.toLowerCase());

      return matchesSearch && matchesCategory && matchesAccess && matchesPricing;
    });

    setFiltered(sortProducts(result, sort));
  };

  const sortProducts = (data: Product[], option: string): Product[] => {
    switch (option) {
      case 'newest':
        return [...data].sort((a, b) => b.id - a.id);
      case 'oldest':
        return [...data].sort((a, b) => a.id - b.id);
      case 'free-to-paid':
        return [...data].sort((a, b) => pricingOrder(a.pricing) - pricingOrder(b.pricing));
      case 'paid-to-free':
        return [...data].sort((a, b) => pricingOrder(b.pricing) - pricingOrder(a.pricing));
      default:
        return data;
    }
  };

  // Aktif filtre var mı? (UI'da ünlem göstermek için)
  const hasActiveFilters =
    selectedCategories.length > 0 || selectedAccess.length > 0 || selectedPricing.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className={styles.searchInput}
        />
        <div className={styles.buttonGroup} style={{ position: "relative" }}>
          <button
            onClick={openFilterMenu}
            className={styles.filterButton}
            style={{ position: "relative" }}
          >
            Filters
            {hasActiveFilters && (
              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  transform: "translateX(-50%)",
                  top: -16,
                  fontSize: 18,
                  color: "#e91e63",
                  fontWeight: 900,
                  textShadow: "0 0 2px #fff",
                  pointerEvents: "none",
                }}
                title="Active filters"
              >
                &#x26A0;
              </span>
            )}
          </button>
          <select
            value={sortOption}
            onChange={(e) => handleSort(e.target.value)}
            className={styles.select}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="free-to-paid">Free → Paid</option>
            <option value="paid-to-free">Paid → Free</option>
          </select>
        </div>
      </div>

      {showFilters && (
        <div className={styles.filterBox}>
          <div className={styles.filterGrid}>
            <div>
              <h3 className={styles.filterTitle}>Category</h3>
              {allCategories.map((cat) => (
                <label key={cat} className={styles.filterLabel}>
                  <input
                    type="checkbox"
                    checked={draftCategories.includes(cat)}
                    onChange={() => toggleCheckbox(cat, draftCategories, setDraftCategories)}
                  />
                  {cat}
                </label>
              ))}
            </div>
            <div>
              <h3 className={styles.filterTitle}>Access Type</h3>
              {allAccessTypes.map((acc) => (
                <label key={acc} className={styles.filterLabel}>
                  <input
                    type="checkbox"
                    checked={draftAccess.includes(acc)}
                    onChange={() => toggleCheckbox(acc, draftAccess, setDraftAccess)}
                  />
                  {acc}
                </label>
              ))}
            </div>
            <div>
              <h3 className={styles.filterTitle}>Pricing</h3>
              {allPricingTypes.map((p) => (
                <label key={p} className={styles.filterLabel}>
                  <input
                    type="checkbox"
                    checked={draftPricing.includes(p)}
                    onChange={() => toggleCheckbox(p, draftPricing, setDraftPricing)}
                  />
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </label>
              ))}
            </div>
          </div>
          <div className={styles.filterActions}>
            <button
              onClick={clearAllFilters}
              className={styles.clearButton}
            >
              Clear All Filters
            </button>
            <button
              onClick={cancelFilters}
              className={styles.cancelButton}
            >
              Cancel
            </button>
            <button
              onClick={applyFilters}
              className={styles.applyButton}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      <div className={styles.relatedGrid}>
        {filtered.map((prod) => {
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
              style={{ borderColor: color }}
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
          )
        })}
      </div>
    </div>
  );
}
