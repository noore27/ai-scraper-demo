from scraping import run_scraping
from openai_query import run_openai_analysis
from urunleri_txtye_yaz import txtlere_iconphoto_ekle, urunleri_txtye_yaz, urun_basliklarini_topla_ve_tekillestir
from openAI_for_page import run_on_txt_files
import db_tools
import os

OPENAI_RESPONSES_FOLDER = "openai_responses"

def main():
    # STEP 1: Scraping
    try:
        print("[PIPELINE] Step 1: Scraping starting...")
        run_scraping()
    except Exception as e:
        print(f"[HATA] Scraping adımında hata: {e}")
        return

    # STEP 2: OpenAI Query
    try:
        print("[PIPELINE] Step 2: OpenAI Query starting...")
        run_openai_analysis()
    except Exception as e:
        print(f"[HATA] OpenAI Query adımında hata: {e}")
        return

    # STEP 3: Ürünleri txt dosyalarına ayırma
    print("[PIPELINE] Step 3: Ürünleri txt dosyalarına ayırma başlıyor...")
    if not os.path.exists(OPENAI_RESPONSES_FOLDER):
        print(f"[HATA] Klasör bulunamadı: {OPENAI_RESPONSES_FOLDER}")
        return

    try:
        for filename in os.listdir(OPENAI_RESPONSES_FOLDER):
            if filename.endswith(".txt"):
                dosya_path = os.path.join(OPENAI_RESPONSES_FOLDER, filename)
                try:
                    with open(dosya_path, "r", encoding="utf-8") as f:
                        metin = f.read()
                    if not metin.strip():
                        print(f"[UYARI] Dosya boş: {filename}")
                        continue
                    print(f"[PIPELINE] '{filename}' işleniyor...")
                    urunleri_txtye_yaz(metin)
                except Exception as e:
                    print(f"[HATA] '{filename}' dosyasını işlerken hata: {e}")
                    return
    except Exception as e:
        print(f"[HATA] openai_responses klasörü okunurken hata: {e}")
        return

    print("[PIPELINE] Step 3.2: Ürün başlıkları tekilleştiriliyor ve duplicate txt dosyaları siliniyor...")
    try:
        urun_basliklarini_topla_ve_tekillestir(klasor_adi="urunler", toplu_dosya="butun_urunler.txt")
    except Exception as e:
        print(f"[HATA] Başlık tekilleştirme adımında hata: {e}")
        return

    print("[PIPELINE] Step 3.5: Ürün txt dosyalarına favicon ekleniyor...")
    try:
        txtlere_iconphoto_ekle("urunler")
    except Exception as e:
        print(f"[HATA] Icon/foto ekleme adımında hata: {e}")
        return

    print("[PIPELINE] Step 4: Pazarlama yazıları hazırlanıyor...")
    try:
        run_on_txt_files()
    except Exception as e:
        print(f"[HATA] Pazarlama yazısı oluşturma adımında hata: {e}")
        return

    print("[PIPELINE] Step 5: Ürünler veritabanına aktarılıyor...")
    try:
        db_tools.import_all_txt_files()
    except Exception as e:
        print(f"[HATA] Veritabanına aktarma adımında hata: {e}")
        return

    print("[PIPELINE] Tüm adımlar tamamlandı!")

if __name__ == "__main__":
    main()
