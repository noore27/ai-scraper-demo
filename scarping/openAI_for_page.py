import os
import requests
import time
import shutil

OPENAI_API_KEY = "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"  # ← Buraya kendi anahtarını koy
INPUT_FOLDER = "urunler"
OUTPUT_FOLDER = "for_page"  # ← BURAYA KAYDEDECEK
PROCESSED_FOLDER = "urunler_processed"
MODEL = "gpt-4o"
PROMPT_TEMPLATE = """
IMPORTANT: Write the content in a way that not only ranks well on traditional search engines (Google, Bing, etc.) but is also highly discoverable and relevant when users ask about these topics directly to AI tools (such as ChatGPT, Copilot, Perplexity, Gemini, etc.). Optimize the structure, keywords, and clarity for both classic SEO and AI-driven search visibility.

For each product description provided below, write a detailed, meaningful, informative, and persuasive long-form introduction that would market the product to a potential user. Address each of the points below clearly and completely. The text should include SEO-friendly keywords (for example: "productivity software", "digital transformation tool", "tool for freelancers", "AI-powered platform", etc.—integrate relevant sector-specific keywords naturally into the text). Also, make sure to include the **category** for each product.

**At the end of your response, also include the original product and logo links provided in the format below, if available:**
- pagelink_: [product link here]
- logolink_: [logo link here]

For each product:

1. Write a long introduction: Why should I use this product? What problems does it solve, and how does it help? The introduction should be logical, detailed, persuasive, fluent, and SEO-optimized. Someone with no prior knowledge of the product should understand it easily.
2. Category: What field does this product belong to? (e.g., EdTech, SaaS, Marketing Tools, AI-Based Products, Productivity Apps, etc.)
3. Target audience: Who would benefit from this product? Which groups is it for?
4. Pros (advantages) - List them as bullet points.
5. Cons (disadvantages) - List them as bullet points.
6. Pricing: [**Only one of these**: Free / Paid / Freemium]
7. Access type: [**Only one of these**: Open source / Closed source / API]
8. Core features: What are the main functions it provides? Which problems does it directly solve?
9. Who might not benefit: In which use cases is this product unnecessary?
10. Output types: What kind of outputs does it produce? Explain with examples (report, PDF, visuals, timelines, analysis tables, etc.)
11. How does it save time and why should I buy it? Clearly explain the real benefits and how it helps the user in terms of speed/gain.
12. Registration / Purchase Link: Provide the original link directly, without any modifications.
13. Tags: [At least 8 relevant, single-word English tags, comma separated]

Use the following format:

---
**Title:** [PRODUCT TITLE HERE]  
**Category:** [Category here]

**Introduction:**  
[Long, SEO-optimized introduction here.]

**Target Audience:**  
- [bullet]
- ...

**Pros:**  
- [bullet]
- ...

**Cons:**  
- [bullet]
- ...

**Pricing:** [Free / Paid / Freemium]

**Access Type:** [Open source / Closed source / API]

**Core Features:**  
- [bullet]
- ...

**Who Might Not Benefit:**  
- [bullet]
- ...

**Output Types:**  
- [explain with example]

**Time-Saving / Purchase Justification:**  
[Explain in detail and realistically why the product is preferred, focusing on the real benefits.]

**Registration / Purchase Link:**  
[Original link here]

**Tags:** [comma separated English tags, at least 8]

---

**Product and Logo Links:**  
pagelink_: [product link here]  
logolink_: [logo link here]

---
Input:
\"\"\"{input_text}\"\"\"
"""


def ask_openai(text):
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json"
    }
    prompt = PROMPT_TEMPLATE.format(input_text=text)
    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.1
    }

    response = requests.post(url, headers=headers, json=payload)
    if response.status_code == 200:
        return response.json()["choices"][0]["message"]["content"]
    else:
        print(f"[API ERROR] {response.status_code}: {response.text}")
        return None

def run_on_txt_files():
    os.makedirs(OUTPUT_FOLDER, exist_ok=True)
    os.makedirs(PROCESSED_FOLDER, exist_ok=True)

    files = [f for f in os.listdir(INPUT_FOLDER) if f.endswith(".txt")]

    for i, filename in enumerate(files):
        path = os.path.join(INPUT_FOLDER, filename)
        print(f"\n--- ({i+1}/{len(files)}) {filename} ---")

        with open(path, "r", encoding="utf-8") as f:
            content = f.read()

        result = ask_openai(content)

        if result:
            out_path = os.path.join(OUTPUT_FOLDER, filename)
            with open(out_path, "w", encoding="utf-8") as f_out:
                f_out.write(result)
            print(f"[OK] Saved: {out_path}")
        else:
            print("[ERR] No response received.")

        shutil.move(path, os.path.join(PROCESSED_FOLDER, filename))
        time.sleep(2)

if __name__ == "__main__":
    run_on_txt_files()
