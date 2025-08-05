import requests
import json
import time
import os
import re
from bs4 import BeautifulSoup
from datetime import datetime
GOOGLE_API_KEY = "your google API KEY"
GOOGLE_CX = "your google cx"

SEARCH_QUERIES = [
    "best paid AI tools",
    "top 20 AI tools",
    "top 50 AI tools",
    "AI tools comparison",
    "list of AI tools",
    "must have AI tools",
    "top free AI tools",
    "best AI tools for business",
    "best AI tools for productivity",
    "top AI software 2024",
    "AI tools roundup",
    "new AI tools list",
    "best AI tools for content creation",
    "best AI tools for developers",
    "AI tools review",
    "AI tools directory",
    "latest AI tools",
    "top AI apps 2024",
    "AI startup tools list",
    "AI tools every marketer needs",
   
]
BLOCKED_SITES = [
    "reddit.com", "linkedin.com", "instagram.com", "twitter.com", "facebook.com", "youtube.com",
    "tiktok.com", "vimeo.com",
    # BLOG SİTELERİ ÇIKARILDI
    "amazon.com", "ebay.com", "etsy.com", "shopify.com",
    "gumroad.com", "codecanyon.net", "themeforest.net", "envato.com", "clickbank.com", "appsumo.com",
    "capterra.com", "g2.com", "getapp.com", "crunchbase.com", "pitchground.com", "dealmirror.com", "stackcommerce.com",
    "ai-directory.ai", "aitools.fyi", "aitoolsclub.com", "ai.tools", "futurepedia.io",
    "coursera.org", "udemy.com", "edx.org", "khanacademy.org",
    "quora.com", "stackoverflow.com", "answers.com",
    "forum", "discuss", "boards", "community",
    "wikipedia.org", "britannica.com", "bing.com", "google.com", "yahoo.com", "duckduckgo.com",
    "slideshare.net", "pinterest.com", "fandom.com", "archive.org", "producthunt.com", "researchgate.net",
]

RESULT_COUNT = 10
STATE_FILE = "search_index_state.json"
VISITED_FILE = "visited_urls.json"
KELIME_LIMITI = 30

def load_visited():
    if os.path.exists(VISITED_FILE):
        with open(VISITED_FILE, "r") as f:
            return set(json.load(f))
    return set()

def save_visited(urls):
    visited = load_visited()
    visited.update(urls)
    with open(VISITED_FILE, "w") as f:
        json.dump(list(visited), f)

def get_next_query():
    if not os.path.exists(STATE_FILE):
        with open(STATE_FILE, "w") as f:
            json.dump({"index": 0}, f)
    with open(STATE_FILE, "r") as f:
        state = json.load(f)
    index = state["index"]
    query = SEARCH_QUERIES[index % len(SEARCH_QUERIES)]
    state["index"] = (index + 1) % len(SEARCH_QUERIES)
    with open(STATE_FILE, "w") as f:
        json.dump(state, f)
    return query

def google_search(query):
    blocked = " ".join([f"-site:{s}" for s in BLOCKED_SITES])
    full_query = f"{query} {blocked}"
    url = "https://www.googleapis.com/customsearch/v1"
    params = {
        "key": GOOGLE_API_KEY,
        "cx": GOOGLE_CX,
        "q": full_query,
        "num": RESULT_COUNT
    }
    print(f"[LOG] Google search: {query}")
    resp = requests.get(url, params=params)
    if resp.status_code != 200:
        print("[ERR]", resp.text)
        return []
    items = resp.json().get("items", [])
    return [item["link"] for item in items if "link" in item]

def scrape_site(url):
    try:
        headers = {'User-Agent': 'Mozilla/5.0'}
        res = requests.get(url, timeout=10, headers=headers)
        soup = BeautifulSoup(res.text, "html.parser")
        title = soup.title.text.strip() if soup.title else "No title"
        paragraphs = [p.get_text(strip=True) for p in soup.find_all("p") if p.get_text(strip=True)]
        return {
            "url": url,
            "title": title,
            "paragraphs": paragraphs
        }
    except Exception as e:
        print(f"[ERR] Scraping error for {url}: {e}")
        return None

def sanitize_filename(name):
    # Satır sonlarını, fazla boşlukları ve tüm yasak karakterleri temizle
    name = name.replace("\n", " ").replace("\r", " ")
    name = re.sub(r'[\\/*?:"<>|]', "_", name)
    name = re.sub(r'\s+', '_', name)
    return name.strip("_")

def save_single_result(data, query_label):
    folder = "data_single_sites"
    os.makedirs(folder, exist_ok=True)
    timestamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    safe_title = sanitize_filename(data['title'])[:80]  # 80 karakter sınırı, dosya adı taşmasın
    filename = f"{query_label}_{safe_title}_{timestamp}.json"
    path = os.path.join(folder, filename)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"[LOG] Saved: {path}")

def kelime_sayisi(paragraphs):
    toplam = 0
    for paragraf in paragraphs:
        toplam += len(paragraf.split())
    return toplam

def filtrele_ve_sil():
    DATA_FOLDER = "data_single_sites"
    if not os.path.exists(DATA_FOLDER):
        return
    dosyalar = [f for f in os.listdir(DATA_FOLDER) if f.endswith('.json')]
    silinen = 0
    for dosya in dosyalar:
        dosya_yolu = os.path.join(DATA_FOLDER, dosya)
        with open(dosya_yolu, "r", encoding="utf-8") as f:
            try:
                data = json.load(f)
            except Exception as e:
                print(f"[ERR] {dosya} read error: {e}")
                continue
        paragraphs = data.get("paragraphs", [])
        toplam_kelime = kelime_sayisi(paragraphs)
        if toplam_kelime < KELIME_LIMITI:
            os.remove(dosya_yolu)
            print(f"[DEL] {dosya} deleted ({toplam_kelime} words)")
            silinen += 1
    print(f"[INFO] {silinen} files deleted.")

def run_scraping():
    query = get_next_query()
    query_label = query.lower().replace(" ", "_")[:30]
    links = google_search(query)
    visited = load_visited()
    new_links = [url for url in links if url not in visited]
    print(f"[LOG] {len(new_links)} new sites found. Scraping...")
    scraped_urls = []
    for url in new_links:
        scraped = scrape_site(url)
        if scraped:
            save_single_result(scraped, query_label)
            scraped_urls.append(url)
        time.sleep(1)
    if scraped_urls:
        save_visited(scraped_urls)
    print("[LOG] Scraping finished.")
    filtrele_ve_sil()
