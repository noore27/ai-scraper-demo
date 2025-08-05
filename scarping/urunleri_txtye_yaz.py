import os
import re
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

def urunleri_txtye_yaz(metin, klasor_adi="urunler"):
    if not os.path.exists(klasor_adi):
        os.makedirs(klasor_adi)
    metin = re.sub(r'^\s*-\s*!u\$r&u\*n', '!u$r&u*n', metin, flags=re.MULTILINE)
    urunler = [u.strip() for u in metin.split('!u$r&u*n') if u.strip()]
    for urun in urunler:
        if "ürün içermiyor" in urun.lower():
            continue
        satirlar = urun.split('\n')
        baslik = "bilinmeyen"
        for s in satirlar:
            if re.match(r'^\s*[-*]?\s*(title|başlık)\s*:', s, re.IGNORECASE):
                baslik = s.split(":", 1)[1].strip()
                break
        # DOSYA ADINI GÜVENLİ ve KISA YAP!
        max_len = 50  # Dilersen artır/azalt
        safe_baslik = re.sub(r'[\\/*?:"<>|]', '_', baslik.replace(" ", "_"))[:max_len]
        dosya_adi = safe_baslik + ".txt"
        dosya_yolu = os.path.join(klasor_adi, dosya_adi)
        urun_icerik = '\n'.join([s for s in satirlar if "!u$r&u*n" not in s]).strip()
        with open(dosya_yolu, "w", encoding="utf-8") as f:
            f.write(urun_icerik)
        print(f"{dosya_adi} dosyası oluşturuldu.")

def favicon_bul(url):
    try:
        r = requests.get(url, timeout=6, headers={"User-Agent": "Mozilla/5.0"})
        soup = BeautifulSoup(r.text, 'html.parser')
        icon_link = None
        for rel in ['icon', 'shortcut icon', 'apple-touch-icon']:
            link = soup.find('link', rel=lambda x: x and rel in x.lower())
            if link and link.get('href'):
                icon_link = link['href']
                break
        if icon_link:
            icon_url = urljoin(url, icon_link)
            return icon_url
        parsed = urlparse(url)
        return f"{parsed.scheme}://{parsed.netloc}/favicon.ico"
    except Exception as e:
        return None

def txtlere_iconphoto_ekle(klasor_adi="urunler"):
    for dosya in os.listdir(klasor_adi):
        if dosya.endswith(".txt"):
            dosya_yolu = os.path.join(klasor_adi, dosya)
            with open(dosya_yolu, "r", encoding="utf-8") as f:
                content = f.read()
            if "iconphoto:" in content:
                print(f"{dosya} -> iconphoto zaten var, atlanıyor")
                continue
            match = re.search(r'(https?://[^\s]+)', content)
            if match:
                link = match.group(1)
                favicon_url = favicon_bul(link)
                if favicon_url:
                    content = content.rstrip() + f"\n\niconphoto: {favicon_url}\n"
                    with open(dosya_yolu, "w", encoding="utf-8") as f:
                        f.write(content)
                    print(f"{dosya} -> favicon eklendi")
                else:
                    print(f"{dosya} -> favicon bulunamadı")
            else:
                print(f"{dosya} -> link bulunamadı")

def normalize_baslik(baslik):
    # Harf ve rakam dışında her şeyi at, küçük harfe çevir
    s = baslik.lower()
    s = re.sub(r'[^a-z0-9]', '', s)
    return s

def urun_basliklarini_topla_ve_tekillestir(klasor_adi="urunler", toplu_dosya="butun_urunler.txt"):
    baslik_key_set = set()
    baslik_gosterim_set = dict()  # key -> orijinal başlık
    # Eski dosya varsa önce başlıklarını ekle
    if os.path.exists(toplu_dosya):
        with open(toplu_dosya, "r", encoding="utf-8") as f:
            for line in f:
                bl = line.strip()
                if bl:
                    key = normalize_baslik(bl)
                    baslik_key_set.add(key)
                    baslik_gosterim_set[key] = bl
    # Klasördeki tüm ürün txt'lerini kontrol et
    for dosya in os.listdir(klasor_adi):
        if dosya.endswith(".txt"):
            dosya_yolu = os.path.join(klasor_adi, dosya)
            with open(dosya_yolu, "r", encoding="utf-8") as f:
                content = f.read()
            match = re.search(r"^(?:[-*]?\s*)?(title|başlık)\s*:\s*(.+)$", content, re.IGNORECASE | re.MULTILINE)
            if match:
                baslik = match.group(2).strip()
                key = normalize_baslik(baslik)
                if key in baslik_key_set:
                    print(f"Aynı başlık (varyasyon farkı) bulundu ve dosya silindi: {baslik} ({dosya})")
                    os.remove(dosya_yolu)
                else:
                    baslik_key_set.add(key)
                    baslik_gosterim_set[key] = baslik
    # Sonuç dosyasına benzersiz başlıkları yaz
    with open(toplu_dosya, "w", encoding="utf-8") as f:
        for baslik in sorted(baslik_gosterim_set.values(), key=lambda s: s.lower()):
            f.write(baslik + "\n")
    print(f"Tüm benzersiz başlıklar '{toplu_dosya}' dosyasına yazıldı.")
