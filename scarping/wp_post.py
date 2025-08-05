import re
import requests
from requests.auth import HTTPBasicAuth
import os

WP_API_ROOT = "your url"
username = "your username"
application_password = "your app password"

def parse_content(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        text = f.read()
    # Alanları çek
    def get_field(pattern, default=""):
        res = re.search(pattern, text, re.DOTALL)
        return res.group(1).strip() if res else default

    title = get_field(r'\*\*Title:\*\*\s*(.+)')
    category = get_field(r'\*\*Category:\*\*\s*(.+)')
    introduction = get_field(r'\*\*Introduction:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    target_audience = get_field(r'\*\*Target Audience:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    pros = get_field(r'\*\*Pros:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    cons = get_field(r'\*\*Cons:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    pricing = get_field(r'\*\*Pricing:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    core_features = get_field(r'\*\*Core Features:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    not_benefit = get_field(r'\*\*Who Might Not Benefit:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    output_types = get_field(r'\*\*Output Types:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    time_saving = get_field(r'\*\*Time-Saving / Purchase Justification:\*\*\s*(.+?)(?=\n\*\*|\Z)', "")
    link = re.search(r'\*\*Registration / Purchase Link:\*\*\s*\[.*?\]\((.*?)\)', text)
    site_url = link.group(1).strip() if link else ""
    favicon_url = site_url.rstrip("/") + "/favicon.ico" if site_url else ""
    # Kalan içerik
    content = text

    # Alanları ve içerikleri temizle (tüm ** işaretlerini kaldır)
    data = {
        "title": title,
        "category": category,
        "introduction": introduction,
        "target_audience": target_audience,
        "pros": pros,
        "cons": cons,
        "pricing": pricing,
        "core_features": core_features,
        "not_benefit": not_benefit,
        "output_types": output_types,
        "time_saving": time_saving,
        "site_url": site_url,
        "favicon_url": favicon_url,
        "content": content
    }
    # Her alandan ve içerikten ** işaretlerini temizle
    for k in data:
        if isinstance(data[k], str):
            data[k] = data[k].replace('**', '').strip()
    return data

def format_section(title, value):
    if not value:
        return ""
    # Liste ise <ul> yap
    if any(x in value for x in ["–", "-", "*"]):
        # Satır başı tireli, yıldızlı ise listeye çevir
        items = [i.strip("–-•* ").strip() for i in value.strip().split("\n") if i.strip()]
        list_html = "<ul>" + "".join(f"<li>{item}</li>" for item in items) + "</ul>"
        return f"<h2>{title}</h2>\n{list_html}"
    # Değilse direkt paragraf
    return f"<h2>{title}</h2>\n<p>{value.strip()}</p>"

def clean_content_for_wp(data):
    html = ""
    html += f"<h1>{data['title']}</h1>\n" if data['title'] else ""
    html += format_section("Introduction", data['introduction'])
    html += format_section("Target Audience", data['target_audience'])
    html += format_section("Pros", data['pros'])
    html += format_section("Cons", data['cons'])
    html += format_section("Pricing", data['pricing'])
    html += format_section("Core Features", data['core_features'])
    html += format_section("Who Might Not Benefit", data['not_benefit'])
    html += format_section("Output Types", data['output_types'])
    html += format_section("Time-Saving / Purchase Justification", data['time_saving'])
    if data["site_url"]:
        html += f'<p><b>Registration / Purchase Link:</b> <a href="{data["site_url"]}" target="_blank">{data["site_url"]}</a></p>'
    # Ekstra güvence için kalan ** işaretlerini de temizle
    html = html.replace('**', '')
    return html

def get_or_create_category_id(category_name):
    cat_search_url = f"{WP_API_ROOT}/categories?search={category_name}"
    res = requests.get(cat_search_url, auth=HTTPBasicAuth(username, application_password))
    if res.status_code == 200:
        cats = res.json()
        for cat in cats:
            if cat['name'].lower() == category_name.lower():
                return cat['id']
    # Yoksa oluştur
    cat_create_url = f"{WP_API_ROOT}/categories"
    res = requests.post(cat_create_url, auth=HTTPBasicAuth(username, application_password), json={"name": category_name})
    if res.status_code in [200, 201]:
        return res.json()['id']
    else:
        print("❌ Kategori eklenemedi:", res.text)
        return None

def post_to_wp(file_path):
    data = parse_content(file_path)
    category_id = get_or_create_category_id(data['category']) if data['category'] else None

    clean_content = clean_content_for_wp(data)

    post_data = {
        "title": data['title'],
        "content": clean_content,
        "status": "publish",
        "meta": {
            "site_url": data['site_url'],
            "favicon_url": data['favicon_url'],
            "introduction": data['introduction'],
            "target_audience": data['target_audience'],
            "pros": data['pros'],
            "cons": data['cons'],
            "pricing": data['pricing'],
            "core_features": data['core_features'],
            "not_benefit": data['not_benefit'],
            "output_types": data['output_types'],
            "time_saving": data['time_saving']
        }
    }
    if category_id:
        post_data["categories"] = [category_id]

    res = requests.post(
        f"{WP_API_ROOT}/posts",
        auth=HTTPBasicAuth(username, application_password),
        json=post_data
    )
    if res.status_code == 201:
        print(f"✅ Post added for '{os.path.basename(file_path)}'!")
    else:
        print(f"❌ ERROR for '{os.path.basename(file_path)}': {res.text}")

# KULLANIM
file_path = "dosya.txt"
post_to_wp(file_path)
