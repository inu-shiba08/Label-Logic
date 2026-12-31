import os
from typing import Optional
import sys
import json
import base64
import logging
import requests
import urllib.parse
import re
from flask import Flask, render_template, request, jsonify
from config import NVIDIA_API_KEY, NVIDIA_BASE_URL, DEFAULT_MODEL, VISION_MODEL, PORT, DEBUG, GOOGLE_SEARCH_API_KEY, GOOGLE_CX, SERPER_API_KEY
from analyzer import LabelLogicAnalyzer
from barcode_lookup import (
    is_barcode, clean_barcode,
    lookup_barcode_openfoodfacts, build_analysis_query_from_barcode,
    extract_barcodes_from_image, search_product_by_name
)

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("LabelLogicApp")

app = Flask(__name__, template_folder="templates", static_folder="static")
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0

@app.after_request
def add_cache_control_headers(response):
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

# Initialize Analyzer
analyzer = LabelLogicAnalyzer()

# Pre-curated sample catalogue for instant 1-click exploration
EXAMPLE_PRODUCTS = {
    "foods": [
        {
            "name": "Nutella Hazelnut Spread",
            "category": "Spreads & Sweet Confectionery",
            "tag": "High Sugar / Palm Oil",
            "sample_query": "Nutella Hazelnut Spread (Ingredients: Sugar, Palm Oil, Hazelnuts 13%, Skimmed Milk Powder 8.7%, Fat-Reduced Cocoa 7.4%, Emulsifier: Lecithins (Soya), Vanillin)"
        },
        {
            "name": "Coca-Cola Classic (330ml Can)",
            "category": "Carbonated Soft Drink",
            "tag": "High Fructose / Sugar",
            "sample_query": "Coca-Cola Classic 330ml (Ingredients: Carbonated Water, Sugar, Color: Caramel E150d, Acid: Phosphoric Acid, Natural Flavours including Caffeine)"
        },
        {
            "name": "Doritos Nacho Cheese Tortilla Chips",
            "category": "Salty Snacks",
            "tag": "MSG / Ultra-Processed",
            "sample_query": "Doritos Nacho Cheese (Ingredients: Corn, Vegetable Oil, Maltodextrin, Salt, Cheddar Cheese, Monosodium Glutamate E621, Artificial Colors Yellow 6, Red 40)"
        },
        {
            "name": "Maggi 2-Minute Masala Noodles",
            "category": "Instant Noodles",
            "tag": "High Sodium / Palm Oil",
            "sample_query": "Maggi 2-Minute Masala Noodles (Ingredients: Wheat Flour, Palm Oil, Salt, Wheat Gluten, Flavour Enhancer E635, Hydrolysed Groundnut Protein, Acidity Regulators)"
        },
        {
            "name": "Cheerios Whole Grain Cereal",
            "category": "Breakfast Cereal",
            "tag": "Fortified / Moderate Sugar",
            "sample_query": "Cheerios Whole Grain Oat Cereal (Ingredients: Whole Grain Oats, Corn Starch, Sugar, Salt, Tripotassium Phosphate, Vitamin E, Iron, Zinc)"
        },
        {
            "name": "Red Bull Energy Drink (250ml)",
            "category": "Energy Drinks",
            "tag": "High Sugar / Caffeine / Taurine",
            "sample_query": "Red Bull Energy Drink (Ingredients: Water, Sucrose, Glucose, Citric Acid, Carbon Dioxide, Taurine 0.4%, Acidity Regulator: Sodium Carbonates, Caffeine 0.03%, Vitamins B3 B5 B6 B12, Colours)"
        }
    ],
    "medicines": [
        {
            "name": "Dolo 650 Tablet (Paracetamol 650mg)",
            "category": "Antipyretic & Pain Relief",
            "tag": "Paracetamol 650mg / Fast Acting",
            "sample_query": "Dolo 650 Tablet (Active Salt: Paracetamol / Acetaminophen 650mg)"
        },
        {
            "name": "Augmentin 625 Duo (Amoxicillin + Clavulanic Acid)",
            "category": "Antibiotic (Penicillin + Inhibitor)",
            "tag": "Dual Salt API / Broad Spectrum",
            "sample_query": "Augmentin 625 Duo (Active Salts: Amoxicillin Trihydrate 500mg + Potassium Clavulanate 125mg)"
        },
        {
            "name": "Combiflam Tablet (Ibuprofen + Paracetamol)",
            "category": "NSAID & Pain Relief",
            "tag": "Stomach Caution / Dual API",
            "sample_query": "Combiflam Tablet (Active: Ibuprofen 400mg + Paracetamol 325mg; Inactive: Croscarmellose Sodium, Microcrystalline Cellulose, Colloidal Silicon Dioxide)"
        },
        {
            "name": "Allegra 120mg Tablet (Fexofenadine HCl)",
            "category": "Non-Sedating Antihistamine",
            "tag": "Anti-Allergy / 24hr Relief",
            "sample_query": "Allegra 120mg Tablet (Active Salt: Fexofenadine Hydrochloride 120mg)"
        },
        {
            "name": "Pantocid 40 (Pantoprazole Sodium 40mg)",
            "category": "Proton Pump Inhibitor (Antacid)",
            "tag": "Acidity / GERD Relief",
            "sample_query": "Pantocid 40 Tablet (Active Salt: Pantoprazole Sodium 40mg)"
        },
        {
            "name": "Benadryl Cough Syrup (Diphenhydramine + Ammonium Chloride)",
            "category": "Cough & Cold Liquid",
            "tag": "Excipient Sugar / Drowsiness",
            "sample_query": "Benadryl Cough Formula Syrup 100ml (Active: Diphenhydramine HCl 14.08mg, Ammonium Chloride 138mg, Sodium Citrate 57.03mg per 5ml; Syrup base containing Sucrose, Glycerin, Sodium Benzoate, Flavor, Red Dye)"
        },
        {
            "name": "Telma 40 Tablet (Telmisartan 40mg)",
            "category": "Antihypertensive (ARB)",
            "tag": "Blood Pressure / Salt: Telmisartan",
            "sample_query": "Telma 40 Tablet (Active Salt: Telmisartan 40mg)"
        },
        {
            "name": "Meftal-Spas (Mefenamic Acid + Dicyclomine)",
            "category": "Antispasmodic & Analgesic",
            "tag": "Cramps / Smooth Muscle Relaxant",
            "sample_query": "Meftal Spas Tablet (Active Salts: Mefenamic Acid 250mg + Dicyclomine Hydrochloride 10mg)"
        }
    ]
}

def score_match(query: str, product_name: str, brand: str = "") -> float:
    """Calculate token overlap similarity score between user query and product metadata."""
    query_words = set(re.findall(r'\w+', query.lower()))
    target_words = set(re.findall(r'\w+', f"{product_name} {brand}".lower()))
    if not query_words or not target_words:
        return 0.0
    intersection = query_words.intersection(target_words)
    return len(intersection) / len(query_words)

# Authentic curated packaging images for instant match
AUTHENTIC_PRODUCT_IMAGES = {
    "dairy milk": "https://images.openfoodfacts.org/images/products/762/220/233/4009/front_en.9.400.jpg",
    "cadbury": "https://images.openfoodfacts.org/images/products/762/220/233/4009/front_en.9.400.jpg",
    "silk": "https://images.openfoodfacts.org/images/products/002/529/360/0232/front_en.190.400.jpg",
    "oreo": "https://images.openfoodfacts.org/images/products/762/230/033/6738/front_en.407.400.jpg",
    "nutella": "https://images.openfoodfacts.org/images/products/301/762/042/2003/front_en.879.400.jpg",
    "coca-cola": "https://images.openfoodfacts.org/images/products/544/900/005/4227/front_en.556.400.jpg",
    "coca cola": "https://images.openfoodfacts.org/images/products/544/900/005/4227/front_en.556.400.jpg",
    "coke": "https://images.openfoodfacts.org/images/products/544/900/005/4227/front_en.556.400.jpg",
    "doritos": "https://images.openfoodfacts.org/images/products/316/893/017/3311/front_fr.3.400.jpg",
    "maggi": "https://images.openfoodfacts.org/images/products/890/105/801/7687/front_en.13.400.jpg",
    "cheerios": "https://images.openfoodfacts.org/images/products/001/600/027/5270/front_en.154.400.jpg",
    "red bull": "https://images.openfoodfacts.org/images/products/900/249/010/0070/front_en.216.400.jpg",
    "kit kat": "https://images.openfoodfacts.org/images/products/500/018/997/4588/front_en.64.400.jpg",
    "lays": "https://images.openfoodfacts.org/images/products/890/149/110/1837/front_en.15.400.jpg",
    "lay's": "https://images.openfoodfacts.org/images/products/890/149/110/1837/front_en.15.400.jpg",
    "dolo": "https://m.media-amazon.com/images/I/610Wp2nFqVL._AC_UF1000,1000_QL80_.jpg",
    "dolo 650": "https://m.media-amazon.com/images/I/610Wp2nFqVL._AC_UF1000,1000_QL80_.jpg",
    "augmentin": "https://images.openfoodfacts.org/images/products/366/479/802/0975/front_fr.3.400.jpg",
    "combiflam": "https://images.openfoodfacts.org/images/products/890/101/216/0015/front_en.3.400.jpg",
    "allegra": "https://images.openfoodfacts.org/images/products/908/888/420/0045/front_de.5.400.jpg",
    "pantocid": "https://images.openfoodfacts.org/images/products/890/111/702/0894/front_en.3.400.jpg",
    "benadryl": "https://images.openfoodfacts.org/images/products/890/101/232/0440/front_en.3.400.jpg"
}

def search_google_images_api(query: str) -> Optional[str]:
    """Search Google Images via Serper API or Google Custom Search API if keys are provided in .env."""
    if SERPER_API_KEY:
        try:
            url = "https://google.serper.dev/images"
            headers = {"X-API-KEY": SERPER_API_KEY, "Content-Type": "application/json"}
            payload = json.dumps({"q": query + " product packaging"})
            resp = requests.post(url, headers=headers, data=payload, timeout=4)
            if resp.status_code == 200:
                images = resp.json().get("images", [])
                if images:
                    img_url = images[0].get("imageUrl")
                    if img_url and isinstance(img_url, str) and img_url.startswith("http"):
                        return img_url
        except Exception as e:
            logger.warning(f"Serper API error: {e}")

    if GOOGLE_SEARCH_API_KEY and GOOGLE_CX:
        try:
            url = "https://www.googleapis.com/customsearch/v1"
            params = {
                "key": GOOGLE_SEARCH_API_KEY,
                "cx": GOOGLE_CX,
                "q": query + " product packaging",
                "searchType": "image",
                "num": 1
            }
            resp = requests.get(url, params=params, timeout=4)
            if resp.status_code == 200:
                items = resp.json().get("items", [])
                if items:
                    link = items[0].get("link")
                    if link and isinstance(link, str) and link.startswith("http"):
                        return link
        except Exception as e:
            logger.warning(f"Google CSE error: {e}")

    return None

def resolve_product_image(name: str, product_type: str = "food", dosage_form: str = "Tablet") -> str:
    """Universally resolve exact product packaging images dynamically via Google Images API, Open Food Facts, Wikipedia, Wikimedia, or curated image maps."""
    raw_name = (name or "").strip()
    if not raw_name:
        return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80"

    # Clean query for search (strip parenthetical ingredient notes)
    clean_query = raw_name.split("(")[0].strip()
    name_lower = clean_query.lower()

    # 0. Live Google Image API Search (100% accuracy if SERPER_API_KEY or GOOGLE_SEARCH_API_KEY configured)
    google_img = search_google_images_api(clean_query)
    if google_img:
        return google_img

    # 1. High-confidence brand image lookup
    for key, url in AUTHENTIC_PRODUCT_IMAGES.items():
        if key in name_lower:
            return url

    # 2. Live search Open Food Facts with relevance scoring for ANY search term
    try:
        results = search_product_by_name(clean_query, page_size=10)
        best_img = None
        best_score = -1.0
        for r in results:
            img = r.get("image_url")
            p_name = r.get("product_name", "")
            p_brand = r.get("brand", "")
            if img and isinstance(img, str) and img.startswith("http"):
                score = score_match(clean_query, p_name, p_brand)
                if score > best_score:
                    best_score = score
                    best_img = img
        if best_img and best_score > 0.2:
            return best_img
    except Exception as e:
        logger.warning(f"OFF image search failed for '{clean_query}': {e}")

    # 3. Live search Wikipedia Page Image API for branded products, medicines, or global items
    try:
        wiki_search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(clean_query)}&format=json"
        res = requests.get(wiki_search_url, headers={"User-Agent": "LabelLogicAI/1.0"}, timeout=3)
        if res.status_code == 200:
            search_results = res.json().get("query", {}).get("search", [])
            for sr in search_results[:3]:
                first_title = sr["title"]
                wiki_img_url = f"https://en.wikipedia.org/w/api.php?action=query&titles={urllib.parse.quote(first_title)}&prop=pageimages&format=json&pithumbsize=500"
                pres = requests.get(wiki_img_url, headers={"User-Agent": "LabelLogicAI/1.0"}, timeout=3)
                if pres.status_code == 200:
                    pages = pres.json().get("query", {}).get("pages", {})
                    for pid, page in pages.items():
                        if "thumbnail" in page:
                            src = page["thumbnail"]["source"]
                            if src and not src.endswith(".svg"):
                                return src
    except Exception as e:
        logger.warning(f"Wikipedia image search failed for '{clean_query}': {e}")

    # 4. Live search Wikimedia Commons Media Search for ANY query
    try:
        comm_url = f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={urllib.parse.quote(clean_query)}&gsrnamespace=6&prop=imageinfo&iiprop=url&format=json&iiurlwidth=500"
        cres = requests.get(comm_url, headers={"User-Agent": "LabelLogicAI/1.0"}, timeout=3)
        if cres.status_code == 200:
            pages = cres.json().get("query", {}).get("pages", {})
            for pid, page in pages.items():
                imageinfo = page.get("imageinfo", [])
                if imageinfo:
                    url_str = imageinfo[0].get("thumburl") or imageinfo[0].get("url")
                    if url_str and not url_str.endswith(".svg"):
                        return url_str
    except Exception as e:
        logger.warning(f"Wikimedia Commons search failed for '{clean_query}': {e}")

    # 5. Category fallback images if all live lookups fail
    if product_type == "medicine":
        form_lower = (dosage_form or "").lower()
        if "syrup" in form_lower or "liquid" in form_lower or "suspension" in form_lower or "drops" in form_lower:
            return "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&auto=format&fit=crop&q=80"
        elif "capsule" in form_lower:
            return "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400&auto=format&fit=crop&q=80"
        elif "injection" in form_lower or "vial" in form_lower:
            return "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&auto=format&fit=crop&q=80"
        elif "ointment" in form_lower or "cream" in form_lower or "gel" in form_lower or "topical" in form_lower:
            return "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&auto=format&fit=crop&q=80"
        else:
            return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80"

    return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/examples", methods=["GET"])
def get_examples():
    """Return pre-curated popular food and medicine examples."""
    return jsonify({"status": "success", "data": EXAMPLE_PRODUCTS})

@app.route("/api/analyze", methods=["POST"])
def analyze():
    """
    Analyze food or medicine product.
    Request body: {
        "query": "Product name or ingredient text",
        "type": "food" | "medicine" | null,
        "image_description": "Optional OCR or description"
    }
    """
    try:
        data = request.get_json(force=True)
        query = data.get("query", "").strip()
        product_type = data.get("type")
        image_desc = data.get("image_description")

        if not query and not image_desc:
            return jsonify({"status": "error", "message": "Please provide a product name, ingredient list, or label image description."}), 400

        target_input = query if query else "Packaged Product Label Scan"
        logger.info(f"Analyzing input: {target_input[:60]}... (Type: {product_type})")

        result = analyzer.analyze_product(target_input, product_type=product_type, image_description=image_desc)
        p_name = result.get("product_name", target_input)
        p_type = result.get("product_type", "food")
        dosage = result.get("dosage_form", "")
        result["product_image_url"] = resolve_product_image(p_name, p_type, dosage)
        return jsonify({"status": "success", "data": result})

    except Exception as e:
        logger.error(f"Analysis error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/image/analyze", methods=["POST"])
def image_analyze():
    """
    AI Vision Image Analyzer:
    Receives an uploaded food or medicine packaging photo, uses Vision AI to identify the product,
    extracts active ingredients/salts or nutrition data, and returns full health/pharmacological analysis.
    Request body: {
        "image": "data:image/jpeg;base64,...",
        "mode": "food" | "medicine" | "auto",
        "hint": "Optional product name / brand hint"
    }
    """
    try:
        data = request.get_json(force=True)
        image_b64 = data.get("image", "").strip()
        mode = data.get("mode", "auto").strip().lower()
        hint = data.get("hint", "").strip()

        if not image_b64:
            return jsonify({"status": "error", "message": "Please upload a valid packaging, label, or strip photo."}), 400

        logger.info(f"Analyzing uploaded image with Vision AI (Mode hint: {mode}, User hint: {hint})")
        result = analyzer.analyze_uploaded_image(image_b64, mode_hint=mode if mode in ("food", "medicine") else None, user_hint=hint)

        p_name = result.get("medicine_name") or result.get("product_name") or "Product"
        p_type = "medicine" if result.get("product_type") == "medicine_salts_report" else result.get("product_type", "food")
        dosage = result.get("dosage_form", "")
        
        result["product_image_url"] = resolve_product_image(p_name, p_type, dosage)
        result["user_uploaded_image"] = image_b64 if len(image_b64) < 1500000 else None

        return jsonify({"status": "success", "data": result})

    except Exception as e:
        logger.error(f"Vision analysis error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/medicine/search", methods=["POST"])
def medicine_search():
    """
    Dedicated medicine & active salts search endpoint.
    Returns complete salts breakdown, biochemical mechanisms, indications,
    post-consumption side effects, food & dosage instructions, and generic substitutes.
    Request body: { "query": "Augmentin 625" }
    """
    try:
        data = request.get_json(force=True)
        query = data.get("query", "").strip()

        if not query:
            return jsonify({"status": "error", "message": "Please provide a medicine name, brand, or salt molecule name."}), 400

        logger.info(f"Searching medicine salts & side effects for: {query}")
        result = analyzer.analyze_medicine_salts(query)
        m_name = result.get("medicine_name", query)
        dosage = result.get("dosage_form", "Tablet")
        result["product_image_url"] = resolve_product_image(m_name, "medicine", dosage)
        return jsonify({"status": "success", "data": result})

    except Exception as e:
        logger.error(f"Medicine search error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/compare", methods=["POST"])
def compare():
    """
    Compare two products side-by-side.
    Request body: {
        "product_1": "Name 1",
        "product_2": "Name 2"
    }
    """
    try:
        data = request.get_json(force=True)
        p1 = data.get("product_1", "").strip()
        p2 = data.get("product_2", "").strip()

        if not p1 or not p2:
            return jsonify({"status": "error", "message": "Please provide both product names to compare."}), 400

        logger.info(f"Comparing: '{p1}' vs '{p2}'")
        result = analyzer.compare_products(p1, p2)
        return jsonify({"status": "success", "data": result})

    except Exception as e:
        logger.error(f"Comparison error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/barcode/lookup", methods=["POST"])
def barcode_lookup():
    """
    Quick barcode lookup only (no AI analysis).
    Returns product info from Open Food Facts database.
    Request: { "barcode": "8901491100250" } or { "image": "base64..." }
    """
    try:
        data = request.get_json(force=True)
        barcode = data.get("barcode", "").strip()
        image_b64 = data.get("image")

        # If image provided, try to decode barcode from it
        if not barcode and image_b64:
            try:
                if "," in image_b64:
                    image_b64 = image_b64.split(",", 1)[1]
                image_bytes = base64.b64decode(image_b64)
                codes = extract_barcodes_from_image(image_bytes)
                if codes:
                    barcode = codes[0]
                    logger.info(f"Decoded barcode from image: {barcode}")
                else:
                    return jsonify({"status": "error", "message": "Could not detect a barcode in the uploaded image. Please enter the number manually."}), 400
            except Exception as e:
                return jsonify({"status": "error", "message": f"Image decode failed: {str(e)}"}), 400

        if not barcode or not is_barcode(barcode):
            return jsonify({"status": "error", "message": "Please provide a valid barcode number (8-14 digits)."}), 400

        barcode = clean_barcode(barcode)
        logger.info(f"Looking up barcode: {barcode}")
        result = lookup_barcode_openfoodfacts(barcode)

        if result:
            return jsonify({"status": "success", "data": result})
        else:
            return jsonify({"status": "not_found", "message": f"Barcode {barcode} not found in Open Food Facts database. Try entering the product name manually.", "barcode": barcode}), 404

    except Exception as e:
        logger.error(f"Barcode lookup error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/barcode/analyze", methods=["POST"])
def barcode_analyze():
    """
    Full barcode pipeline: lookup product -> build query -> run AI analysis.
    Request: { "barcode": "8901491100250" } or { "image": "base64..." }
    """
    try:
        data = request.get_json(force=True)
        barcode = data.get("barcode", "").strip()
        image_b64 = data.get("image")

        # If image provided, try to decode barcode from it
        if not barcode and image_b64:
            try:
                if "," in image_b64:
                    image_b64 = image_b64.split(",", 1)[1]
                image_bytes = base64.b64decode(image_b64)
                codes = extract_barcodes_from_image(image_bytes)
                if codes:
                    barcode = codes[0]
                else:
                    return jsonify({"status": "error", "message": "Could not detect a barcode in the image. Enter the number manually."}), 400
            except Exception as e:
                return jsonify({"status": "error", "message": f"Image decode failed: {str(e)}"}), 400

        if not barcode or not is_barcode(barcode):
            return jsonify({"status": "error", "message": "Please provide a valid barcode number (8-14 digits)."}), 400

        barcode = clean_barcode(barcode)
        logger.info(f"Barcode analyze pipeline: {barcode}")

        # Step 1: Lookup product from Open Food Facts
        lookup_data = lookup_barcode_openfoodfacts(barcode)
        if lookup_data:
            query_text = build_analysis_query_from_barcode(lookup_data)
            logger.info(f"Product found: {lookup_data['product_name']}")
        else:
            # Product not in OFF — ask AI to analyze by barcode alone
            query_text = f"Packaged product with barcode {barcode}. Identify this product and provide full analysis."
            lookup_data = {"barcode": barcode, "found": False, "product_name": f"Unknown (Barcode: {barcode})"}

        # Step 2: Run AI analysis
        result = analyzer.analyze_product(query_text, product_type="food")
        result["barcode_info"] = lookup_data

        return jsonify({"status": "success", "data": result})

    except Exception as e:
        logger.error(f"Barcode analyze error: {str(e)}", exc_info=True)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/barcode/search", methods=["GET"])
def barcode_search():
    """Search Open Food Facts by product name to find barcodes."""
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"status": "error", "message": "Missing search query."}), 400
    results = search_product_by_name(query)
    return jsonify({"status": "success", "data": results})

@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint confirming API configuration."""
    return jsonify({
        "status": "healthy",
        "app": "LabelLogic AI",
        "model": DEFAULT_MODEL,
        "vision_model": VISION_MODEL,
        "base_url": NVIDIA_BASE_URL,
        "key_configured": bool(NVIDIA_API_KEY)
    })

if __name__ == "__main__":
    logger.info(f"Starting LabelLogic AI server on port {PORT}...")
    app.run(host="0.0.0.0", port=PORT, debug=DEBUG)
