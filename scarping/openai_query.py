import os
import json
import requests
import time
import shutil

OPENAI_API_KEY = "YOUR OPENAI API KEY"
DATA_FOLDER = "data_single_sites"
OUTPUT_FOLDER = "openai_responses"
PROCESSED_FOLDER = "data_processed"
MODEL = "gpt-4o"
PROMPT_TEMPLATE = """
Carefully analyze the text below. Check whether it mentions **a new AI tool (software, cloud service, API, application, etc.)**.

**Only evaluate tools that individual users can actually purchase or sign up for right now.** Do not include tools with no registration/sales link, company names only, hardware products, research projects, or future concepts.

If there is NO valid AI tool, write only: **"no product found"**

If there is, list each tool in the exact format below with detailed information:

- !u$r&u*n  
- Title: [short product name – 20-25 characters]  
- What it does: [main purpose, what it produces, how it saves time]  
- Pros:
  - [all major benefits, each as a bullet point]
- Cons:
  - [all limitations, risks, or drawbacks – each as a bullet point]
- Who it's for: [user profiles who would truly benefit from this product]
- Who it's not for: [people or use cases where this product would not be useful]
- Why buy it: [persuasive, short but strong sales reason]
- Pricing: [**only one**: free, paid, freemium]
- Access type: [**only one**: open source, closed source, API]
- Registration/Purchase link: [real, direct link]
- Category: [choose exactly one from the list below – write it as is]
- Tags: [at least 8 relevant, single-word English tags, comma separated]

Category list (choose only one):
Text Generator, Image Generator, Video Generator, Audio Generator, Coding Assistant, SEO Tool, Chatbot / Conversational Assistant, Automation & Integration, Data Analysis Tool, Education Assistant, Presentation/Slides Tool, Marketing Tool, Writing & Language Checking, Social Media Manager, Translation Tool, Meeting / Note-taking Tool, CRM / Customer Management, Email Assistant, Image Editing, Web Design Tool, Code Review & Testing, Content Planner, Project Management, Finance & Accounting Tool, Survey & Forms Tool, Server / Infrastructure Management, Healthcare & Medical Assistant, Game & Entertainment Tool, Security & Penetration Testing, Virtual Assistant / Personal Assistant.

Do not add unnecessary explanations, just follow the format above.

Text:
\"\"\"{input_text}\"\"\"
"""
def get_all_json_files(folder):
    if not os.path.exists(folder):
        return []
    return [os.path.join(folder, f) for f in os.listdir(folder) if f.endswith(".json")]

def load_text_from_json(json_file):
    with open(json_file, "r", encoding="utf-8") as f:
        data = json.load(f)
    title = data.get("title", "")
    paragraphs = data.get("paragraphs", [])
    return title + "\n" + "\n".join(paragraphs)

def ask_chatgpt(text):
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json"
    }
    prompt = PROMPT_TEMPLATE.format(input_text=text)
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1
    }
    response = requests.post(url, headers=headers, json=payload)
    if response.status_code == 200:
        return response.json()["choices"][0]["message"]["content"]
    else:
        print(f"[API ERR] {response.status_code}: {response.text}")
        return None

def run_openai_analysis():
    os.makedirs(OUTPUT_FOLDER, exist_ok=True)
    os.makedirs(PROCESSED_FOLDER, exist_ok=True)
    files = get_all_json_files(DATA_FOLDER)
    for i, file_path in enumerate(files):
        print(f"\n--- ({i+1}/{len(files)}) {file_path} ---")
        input_text = load_text_from_json(file_path)
        result = ask_chatgpt(input_text)
        if result:
            base_filename = os.path.splitext(os.path.basename(file_path))[0]
            out_path = os.path.join(OUTPUT_FOLDER, f"{base_filename}.txt")
            with open(out_path, "w", encoding="utf-8") as f:
                f.write(result)
            print(f"[LOG] Saved: {out_path}")
        else:
            print("[ERR] No response from OpenAI API.")
        # İşlenen dosyayı başka klasöre taşı
        shutil.move(file_path, os.path.join(PROCESSED_FOLDER, os.path.basename(file_path)))
        time.sleep(2)
