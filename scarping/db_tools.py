import os
import re
import psycopg2
import requests
import time

# PostgreSQL bağlantı adresin (Neon Console'dan kopyala, şifreyi gizli tut)
PG_CONN_STR = "YOUR PG_CONN_STR"
TXT_FOLDER = "for_page"

def extract_link_with_tag(raw, tag):
    m = re.search(rf"{tag}:\s*\[.*?\]\((https?://[^\)\s]+)\)", raw)
    if m:
        return m.group(1).strip()
    m = re.search(rf"{tag}:\s*(https?://[^\s)\]]+)", raw)
    if m:
        return m.group(1).strip()
    return ""

def parse_content(raw):
    def extract(field):
        match = re.search(
            rf"\*\*{re.escape(field)}:\*\*\s*(.*?)(?:\n(?=\*\*)|\n---|$)",
            raw,
            re.DOTALL
        )
        return match.group(1).strip() if match else ""

    page_link = extract_link_with_tag(raw, "pagelink_")
    logo_link = extract_link_with_tag(raw, "logolink_")

    return {
        "title": extract("Title"),
        "category": extract("Category"),
        "introduction": extract("Introduction"),
        "target_audience": extract("Target Audience"),
        "pros": extract("Pros"),
        "cons": extract("Cons"),
        "pricing": extract("Pricing"),
        "access_type": extract("Access Type"),
        "core_features": extract("Core Features"),
        "not_for": extract("Who Might Not Benefit"),
        "output_types": extract("Output Types"),
        "justification": extract("Time-Saving / Purchase Justification"),
        "link": page_link,
        "logo_link": logo_link,
        "tags": extract("Tags"),
        "linkguncellendigimi": "false"
    }

def save_to_db_pg(data):
    conn = psycopg2.connect(PG_CONN_STR)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS urunler (
            id SERIAL PRIMARY KEY,
            title TEXT,
            category TEXT,
            introduction TEXT,
            target_audience TEXT,
            pros TEXT,
            cons TEXT,
            pricing TEXT,
            access_type TEXT,
            core_features TEXT,
            not_for TEXT,
            output_types TEXT,
            justification TEXT,
            link TEXT,
            logo_link TEXT,
            tags TEXT,
            linkguncellendigimi TEXT
        )
    """)

    cursor.execute("""
        INSERT INTO urunler (
            title, category, introduction, target_audience,
            pros, cons, pricing, access_type, core_features,
            not_for, output_types, justification, link, logo_link, tags,
            linkguncellendigimi
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        data["title"], data["category"], data["introduction"], data["target_audience"],
        data["pros"], data["cons"], data["pricing"], data["access_type"], data["core_features"],
        data["not_for"], data["output_types"], data["justification"], data["link"],
        data["logo_link"], data["tags"], data["linkguncellendigimi"]
    ))

    conn.commit()
    cursor.close()
    conn.close()

def send_to_api(data):
    API_URL = "https://api-ziku-nuri-ms-projects.vercel.app/api/add-product"
    try:
        response = requests.post(API_URL, json=data, timeout=10)
        if response.status_code == 200:
            print(f"  [API OK] {data['title']}")
        else:
            print(f"  [API ERR] {data['title']} | Status: {response.status_code} | {response.text}")
    except Exception as e:
        print(f"  [API FAIL] {data['title']} | {e}")

def import_all_txt_files():
    files = [f for f in os.listdir(TXT_FOLDER) if f.endswith(".txt")]
    print(f"{len(files)} dosya bulundu.")

    for filename in files:
        path = os.path.join(TXT_FOLDER, filename)
        with open(path, "r", encoding="utf-8") as f:
            raw = f.read()

        parsed = parse_content(raw)
        if parsed["title"]:
            save_to_db_pg(parsed)
            send_to_api(parsed)
            print(f"[OK] Eklendi: {parsed['title']}")
            time.sleep(0.25)
        else:
            print(f"[SKIP] Başlık bulunamadı: {filename}")

if __name__ == "__main__":
    import_all_txt_files()
