"""
Barcode Lookup Module for LabelLogic AI
Supports:
  - Manual barcode number input
  - Image-based barcode decoding (via pyzbar)
  - Product lookup via Open Food Facts API
"""
import json
import io
import re
import requests
from typing import Dict, Any, Optional, List

# Open Food Facts API (free, no key required, global coverage)
OFF_API_BASE = "https://world.openfoodfacts.org/api/v2/product"
OFF_SEARCH_API = "https://world.openfoodfacts.org/cgi/search.pl"

# Try to import pyzbar for image-based barcode decoding
try:
    from pyzbar.pyzbar import decode as pyzbar_decode
    from PIL import Image
    PYZBAR_AVAILABLE = True
except (ImportError, OSError):
    PYZBAR_AVAILABLE = False

_http_session = requests.Session()
_http_session.trust_env = False
_http_session.proxies = {"http": None, "https": None}



def extract_barcodes_from_image(image_bytes: bytes) -> List[str]:
    """
    Decode barcode(s) from image bytes using pyzbar.
    Returns a list of decoded barcode strings.
    """
    if not PYZBAR_AVAILABLE:
        return []

    try:
        image = Image.open(io.BytesIO(image_bytes))
        # Convert to RGB if palette/RGBA
        if image.mode not in ("L", "RGB"):
            image = image.convert("RGB")
        decoded_objects = pyzbar_decode(image)
        results = []
        for obj in decoded_objects:
            barcode_str = obj.data.decode("utf-8")
            if barcode_str:
                results.append(barcode_str)
        return results
    except Exception as e:
        return []


def is_barcode(query: str) -> bool:
    """Check if the query string looks like a standard barcode (8-14 digits)."""
    cleaned = re.sub(r'[\s\-]', '', query)
    return cleaned.isdigit() and len(cleaned) in (8, 12, 13, 14)


def clean_barcode(query: str) -> str:
    """Strip spaces, dashes, and other non-digit characters from barcode."""
    return re.sub(r'\D', '', query)


def lookup_barcode_openfoodfacts(barcode: str) -> Optional[Dict[str, Any]]:
    """
    Query Open Food Facts v2 API for product information by barcode.
    Returns normalized product dict or None if not found.
    """
    barcode = clean_barcode(barcode)
    url = f"{OFF_API_BASE}/{barcode}.json"
    try:
        resp = _http_session.get(url, timeout=12, headers={"User-Agent": "LabelLogicAI/1.0"})
        if resp.status_code != 200:
            return None
        data = resp.json()
        if data.get("status") != 1:
            return None

        product = data.get("product", {})
        if not product:
            return None

        # Extract key fields
        name = (
            product.get("product_name")
            or product.get("product_name_en")
            or product.get("generic_name")
            or "Unknown Product"
        )
        brand = product.get("brands", "Unknown Brand")
        categories = product.get("categories", "")
        ingredients_text = product.get("ingredients_text", "") or product.get("ingredients_text_en", "")
        
        # Nutrition per 100g
        nutriments = product.get("nutriments", {})
        
        # Nutri-Score
        nutriscore = product.get("nutriscore_grade", product.get("nutrition_grades", ""))
        
        # NOVA group
        nova = product.get("nova_group", "")

        # Allergens
        allergens = product.get("allergens_tags", [])
        allergen_names = [a.replace("en:", "").replace("-", " ").title() for a in allergens]

        # Image
        image_url = product.get("image_front_url", product.get("image_url", ""))
        
        # Serving size
        serving = product.get("serving_size", "")
        
        # Countries
        countries = product.get("countries", "")
        
        # Labels / certifications
        labels = product.get("labels", "")

        result = {
            "barcode": barcode,
            "found": True,
            "source": "Open Food Facts",
            "product_name": name,
            "brand": brand,
            "categories": categories,
            "ingredients_text": ingredients_text,
            "serving_size": serving,
            "countries": countries,
            "labels": labels,
            "image_url": image_url,
            "nutriscore_grade": nutriscore.upper() if nutriscore else "",
            "nova_group": nova,
            "allergens": allergen_names,
            "nutrition_per_100g": {
                "energy_kcal": nutriments.get("energy-kcal_100g", ""),
                "fat_g": nutriments.get("fat_100g", ""),
                "saturated_fat_g": nutriments.get("saturated-fat_100g", ""),
                "carbohydrates_g": nutriments.get("carbohydrates_100g", ""),
                "sugars_g": nutriments.get("sugars_100g", ""),
                "fiber_g": nutriments.get("fiber_100g", ""),
                "proteins_g": nutriments.get("proteins_100g", ""),
                "salt_g": nutriments.get("salt_100g", ""),
                "sodium_mg": round(nutriments.get("sodium_100g", 0) * 1000, 1) if nutriments.get("sodium_100g") else "",
            }
        }
        return result

    except Exception:
        return None


def build_analysis_query_from_barcode(barcode_data: Dict[str, Any]) -> str:
    """
    Convert barcode lookup results into a rich text prompt for the AI analyzer.
    """
    parts = []
    parts.append(f"Product: {barcode_data['product_name']} (Barcode: {barcode_data['barcode']})")
    
    if barcode_data.get("brand"):
        parts.append(f"Brand: {barcode_data['brand']}")
    if barcode_data.get("categories"):
        parts.append(f"Category: {barcode_data['categories']}")
    if barcode_data.get("serving_size"):
        parts.append(f"Serving Size: {barcode_data['serving_size']}")
    if barcode_data.get("countries"):
        parts.append(f"Sold In: {barcode_data['countries']}")
    
    if barcode_data.get("ingredients_text"):
        parts.append(f"\nIngredients List (from packaging):\n{barcode_data['ingredients_text']}")
    
    nutri = barcode_data.get("nutrition_per_100g", {})
    nutri_parts = []
    if nutri.get("energy_kcal"):
        nutri_parts.append(f"Energy: {nutri['energy_kcal']} kcal")
    if nutri.get("fat_g"):
        nutri_parts.append(f"Fat: {nutri['fat_g']}g")
    if nutri.get("saturated_fat_g"):
        nutri_parts.append(f"Sat. Fat: {nutri['saturated_fat_g']}g")
    if nutri.get("sugars_g"):
        nutri_parts.append(f"Sugars: {nutri['sugars_g']}g")
    if nutri.get("sodium_mg"):
        nutri_parts.append(f"Sodium: {nutri['sodium_mg']}mg")
    if nutri.get("proteins_g"):
        nutri_parts.append(f"Protein: {nutri['proteins_g']}g")
    if nutri.get("fiber_g"):
        nutri_parts.append(f"Fiber: {nutri['fiber_g']}g")
    
    if nutri_parts:
        parts.append(f"\nNutrition Facts (per 100g): {', '.join(nutri_parts)}")
    
    if barcode_data.get("allergens"):
        parts.append(f"\nAllergens Declared: {', '.join(barcode_data['allergens'])}")
    
    if barcode_data.get("nutriscore_grade"):
        parts.append(f"Existing Nutri-Score: {barcode_data['nutriscore_grade']}")
    if barcode_data.get("nova_group"):
        parts.append(f"Existing NOVA Group: {barcode_data['nova_group']}")

    return "\n".join(parts)


def search_product_by_name(query: str, page_size: int = 5) -> List[Dict[str, Any]]:
    """
    Search Open Food Facts by product name.
    Returns a list of matching products with barcode and basic info.
    """
    try:
        params = {
            "search_terms": query,
            "search_simple": 1,
            "action": "process",
            "json": 1,
            "page_size": page_size,
            "fields": "code,product_name,brands,categories,image_front_url,image_url,image_front_small_url,nutriscore_grade,nova_group"
        }
        resp = _http_session.get(OFF_SEARCH_API, params=params, timeout=10, headers={"User-Agent": "LabelLogicAI/1.0"})
        if resp.status_code != 200:
            return []
        
        data = resp.json()
        results = []
        for p in data.get("products", []):
            name = p.get("product_name", "")
            if not name:
                continue
            img = p.get("image_front_url") or p.get("image_url") or p.get("image_front_small_url") or ""
            results.append({
                "barcode": p.get("code", ""),
                "product_name": name,
                "brand": p.get("brands", ""),
                "categories": p.get("categories", ""),
                "image_url": img,
                "nutriscore": p.get("nutriscore_grade", ""),
                "nova_group": p.get("nova_group", "")
            })
        return results
    except Exception:
        return []
