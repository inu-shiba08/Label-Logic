import sys
import os
import json
import argparse

# Ensure UTF-8 output on Windows consoles
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from analyzer import LabelLogicAnalyzer, NutriMedAnalyzer
from barcode_lookup import is_barcode, clean_barcode, lookup_barcode_openfoodfacts, build_analysis_query_from_barcode

# Terminal color helpers
USE_COLOR = sys.stdout.isatty() and os.getenv("NO_COLOR") is None
RESET = "\033[0m" if USE_COLOR else ""
BOLD = "\033[1m" if USE_COLOR else ""
DIM = "\033[2m" if USE_COLOR else ""
GREEN = "\033[92m" if USE_COLOR else ""
YELLOW = "\033[93m" if USE_COLOR else ""
RED = "\033[91m" if USE_COLOR else ""
CYAN = "\033[96m" if USE_COLOR else ""
MAGENTA = "\033[95m" if USE_COLOR else ""
BLUE = "\033[94m" if USE_COLOR else ""

def get_grade_badge(grade: str) -> str:
    g = grade.upper().strip()
    if "A" in g:
        return f"{GREEN}[GRADE {g} - EXCELLENT/SAFE]{RESET}"
    elif "B" in g:
        return f"{CYAN}[GRADE {g} - GOOD]{RESET}"
    elif "C" in g:
        return f"{YELLOW}[GRADE {g} - MODERATE CAUTION]{RESET}"
    elif "D" in g:
        return f"{MAGENTA}[GRADE {g} - HIGH CAUTION/POOR]{RESET}"
    else:
        return f"{RED}[GRADE {g} - AVOID/HAZARDOUS]{RESET}"

def get_safety_badge(status: str) -> str:
    s = status.lower().strip()
    if s == "safe":
        return f"{GREEN}● SAFE{RESET}"
    elif s == "caution":
        return f"{YELLOW}▲ CAUTION{RESET}"
    else:
        return f"{RED}✖ HAZARD{RESET}"

def print_food_report(data: dict):
    print(f"\n{BOLD}{'='*70}{RESET}")
    print(f"{BOLD}{CYAN}🍃 LABELLOGIC AI - FOOD SAFETY & INGREDIENT AUDIT REPORT{RESET}")
    print(f"{BOLD}{'='*70}{RESET}")
    
    print(f"\n{BOLD}Product:{RESET} {data.get('product_name')} ({data.get('brand', 'Generic')})")
    print(f"{BOLD}Category:{RESET} {data.get('category')} | {BOLD}Serving Size:{RESET} {data.get('serving_size')}")
    print(f"{BOLD}Overall Grade:{RESET} {get_grade_badge(data.get('overall_grade', 'C'))}")
    print(f"{BOLD}Health Score:{RESET} {data.get('health_score')}/100 | {BOLD}NOVA Level:{RESET} Group {data.get('nova_group', 4)} ({data.get('nova_description', 'Processed')})")
    print(f"{BOLD}Recommendation:{RESET} {data.get('consumption_recommendation')}")
    
    print(f"\n{BOLD}Clinical Verdict:{RESET}\n{data.get('summary_verdict')}")
    
    # Sugar audit
    sugar = data.get("sugar_audit", {})
    print(f"\n{BOLD}{MAGENTA}📊 SUGAR & SWEETENER AUDIT{RESET}")
    print(f"{'-'*70}")
    print(f"• Total Sugar: {sugar.get('total_sugar_g', 0)}g per serving")
    print(f"• Added Sugar: {BOLD}{RED if sugar.get('who_daily_limit_pct', 0) > 40 else YELLOW}{sugar.get('added_sugar_g', 0)}g ({sugar.get('who_daily_limit_pct', 0)}% of WHO 25g Daily Limit){RESET}")
    print(f"• Glycemic Impact: {sugar.get('glycemic_impact')} | Rating: {sugar.get('sugar_rating')}")
    print(f"• Sugar Types Detected: {', '.join(sugar.get('sugar_types_detected', [])) or 'None'}")
    if sugar.get("artificial_sweeteners") and sugar.get("artificial_sweeteners") != ["None"]:
        print(f"• Artificial Sweeteners: {', '.join(sugar.get('artificial_sweeteners', []))}")
    if sugar.get("sugar_alcohols") and sugar.get("sugar_alcohols") != ["None"]:
        print(f"• Sugar Alcohols: {', '.join(sugar.get('sugar_alcohols', []))}")
    print(f"• Analysis: {sugar.get('sugar_explanation')}")
    
    # Nutrition highlights
    nutri = data.get("nutrition_highlights", {})
    if nutri:
        print(f"\n{BOLD}{BLUE}🥗 NUTRITIONAL PROFILE{RESET}")
        print(f"{'-'*70}")
        print(f"Calories: {nutri.get('calories_kcal', 'N/A')} | Fat: {nutri.get('total_fat_g', 'N/A')} (Sat: {nutri.get('saturated_fat_g', 'N/A')}, Trans: {nutri.get('trans_fat_g', 'N/A')})")
        print(f"Sodium: {nutri.get('sodium_mg', 'N/A')} | Protein: {nutri.get('protein_g', 'N/A')} | Fiber: {nutri.get('dietary_fiber_g', 'N/A')}")
        if nutri.get("palm_oil_present"):
            print(f"{BOLD}{RED}⚠️ Warning: Contains Palm Oil / Palm Fat{RESET}")
            
    # Ingredients Breakdown
    ingredients = data.get("ingredients", [])
    print(f"\n{BOLD}{YELLOW}🧪 INGREDIENT & ADDITIVE BREAKDOWN ({len(ingredients)} items){RESET}")
    print(f"{'-'*70}")
    for idx, ing in enumerate(ingredients, 1):
        ename = f" [{ing.get('e_number')}]" if ing.get('e_number') else ""
        print(f"{idx}. {BOLD}{ing.get('name')}{ename}{RESET} - {get_safety_badge(ing.get('safety_status', 'safe'))}")
        print(f"   Role: {ing.get('role', 'Ingredient')} | Origin: {ing.get('origin', 'N/A')}")
        print(f"   {DIM}{ing.get('description')}{RESET}")
        
    # Demographic Advisories
    demo = data.get("demographic_advisories", {})
    if demo:
        print(f"\n{BOLD}{CYAN}🩺 DEMOGRAPHIC & HEALTH ADVISORIES{RESET}")
        print(f"{'-'*70}")
        for key, info in demo.items():
            if key == "allergens":
                continue
            status = info.get("status", "safe") if isinstance(info, dict) else "safe"
            note = info.get("note", "") if isinstance(info, dict) else str(info)
            badge = f"{GREEN}SAFE{RESET}" if status == "safe" else (f"{YELLOW}CAUTION{RESET}" if status == "caution" else f"{RED}UNSAFE{RESET}")
            print(f"• {key.replace('_', ' ').title()}: [{badge}] {note}")
        if demo.get("allergens"):
            print(f"• {BOLD}Allergens Identified:{RESET} {', '.join(demo.get('allergens', []))}")
            
    # Healthier Alternatives
    alts = data.get("healthier_alternatives", [])
    if alts:
        print(f"\n{BOLD}{GREEN}✨ HEALTHIER ALTERNATIVES{RESET}")
        print(f"{'-'*70}")
        for alt in alts:
            print(f"• {BOLD}{alt.get('name')}:{RESET} {alt.get('reason')}")
            
    print(f"\n{'='*70}\n")

def print_medicine_report(data: dict):
    print(f"\n{BOLD}{'='*70}{RESET}")
    print(f"{BOLD}{BLUE}💊 LABELLOGIC AI - PHARMACEUTICAL SAFETY & SALTS REPORT{RESET}")
    print(f"{BOLD}{'='*70}{RESET}")
    
    print(f"\n{BOLD}Medicine:{RESET} {data.get('product_name')} ({data.get('brand', 'Generic')})")
    print(f"{BOLD}Generic API:{RESET} {data.get('generic_name')}")
    print(f"{BOLD}Form:{RESET} {data.get('dosage_form')} | {BOLD}Therapeutic Class:{RESET} {data.get('therapeutic_class')}")
    print(f"{BOLD}Rx Status:{RESET} {data.get('prescription_status')} | {BOLD}Safety Grade:{RESET} {get_grade_badge(data.get('overall_grade', 'A'))}")
    print(f"{BOLD}Safety Score:{RESET} {data.get('health_score')}/100")
    print(f"{BOLD}Recommendation:{RESET} {data.get('consumption_recommendation')}")
    print(f"\n{BOLD}Clinical Pharmacologist Verdict:{RESET}\n{data.get('summary_verdict')}")
    
    # Sugar & Excipient audit
    sugar = data.get("sugar_and_excipient_audit", {})
    if sugar:
        print(f"\n{BOLD}{MAGENTA}🍯 SUGAR, SYRUP & ALCOHOL EXCIPIENT AUDIT{RESET}")
        print(f"{'-'*70}")
        print(f"• Contains Sugar: {BOLD}{'YES' if sugar.get('contains_sugar') else 'NO'}{RESET} ({sugar.get('sugar_type', 'None')})")
        print(f"• Sugar Concentration Level: {sugar.get('sugar_level')}")
        print(f"• Diabetic Suitability: {BOLD}{sugar.get('diabetic_suitability')}{RESET}")
        print(f"• Alcohol / Ethanol Present: {'YES (' + str(sugar.get('alcohol_content_pct')) + ')' if sugar.get('alcohol_present') else 'NO'}")
        print(f"• Clinical Assessment: {sugar.get('explanation')}")
        
    # Active Ingredients
    apis = data.get("active_ingredients", [])
    print(f"\n{BOLD}{CYAN}💉 ACTIVE PHARMACEUTICAL INGREDIENTS (API){RESET}")
    print(f"{'-'*70}")
    for api in apis:
        print(f"• {BOLD}{api.get('name')}{RESET} (Strength: {api.get('strength')})")
        print(f"  Target: {api.get('purpose')}")
        print(f"  Mechanism: {DIM}{api.get('mechanism')}{RESET}")
        
    # Inactive Excipients
    excipients = data.get("inactive_excipients", [])
    if excipients:
        print(f"\n{BOLD}{YELLOW}🧪 INACTIVE EXCIPIENTS & PRESERVATIVES ({len(excipients)} items){RESET}")
        print(f"{'-'*70}")
        for exc in excipients:
            print(f"• {BOLD}{exc.get('name')}{RESET} - {get_safety_badge(exc.get('safety_status', 'safe'))}")
            print(f"  Role: {exc.get('role')} | {DIM}{exc.get('description')}{RESET}")
            
    # Safety Warnings
    warn = data.get("safety_warnings", {})
    if warn:
        print(f"\n{BOLD}{RED}⚠️ CLINICAL WARNINGS & ADVERSE EFFECTS{RESET}")
        print(f"{'-'*70}")
        print(f"• Common Side Effects: {', '.join(warn.get('common_side_effects', []))}")
        print(f"• Severe Risks: {', '.join(warn.get('severe_side_effects', []))}")
        print(f"• Contraindications: {', '.join(warn.get('contraindications', []))}")
        print(f"• Drug Interactions: {', '.join(warn.get('drug_interactions', []))}")
        if warn.get("organ_toxicity_risks"):
            print(f"• Organ Toxicity: {warn.get('organ_toxicity_risks')}")
            
    # Dosage & Usage
    dose = data.get("dosage_and_administration", {})
    if dose:
        print(f"\n{BOLD}{GREEN}📋 DOSAGE & ADMINISTRATION GUIDELINES{RESET}")
        print(f"{'-'*70}")
        print(f"• Adult Standard: {dose.get('standard_guideline')}")
        print(f"• Timing: {dose.get('timing')} | Max Daily Limit: {dose.get('max_daily_dose')}")
        print(f"• Duration Limit: {dose.get('duration_limit')}")
        
    print(f"\n{'='*70}\n")

def main():
    parser = argparse.ArgumentParser(description="LabelLogic AI - Food, Medicine & Salt Scanner Search Engine")
    parser.add_argument("query", nargs="*", help="Product name, brand, or ingredient list to scan")
    parser.add_argument("--type", choices=["food", "medicine"], help="Explicitly specify food or medicine")
    parser.add_argument("--compare", help="Compare with a second product (e.g., --compare 'Brand B')")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    
    args = parser.parse_args()
    
    analyzer = LabelLogicAnalyzer()
    
    if not args.query:
        print(f"{BOLD}{CYAN}=== LabelLogic AI Interactive CLI Scanner ==={RESET}")
        print("Type a food, medicine product name, or 8-14 digit barcode (e.g. 8901491100250) to scan, or 'exit' to quit.\n")
        while True:
            try:
                user_input = input(f"{BOLD}Enter Product Name / Barcode / Ingredients > {RESET}").strip()
                if not user_input or user_input.lower() in ("exit", "quit", "q"):
                    break
                
                target_query = user_input
                if is_barcode(user_input):
                    bc = clean_barcode(user_input)
                    print(f"{CYAN}🔍 Detected Barcode {bc} - Looking up in Open Food Facts...{RESET}")
                    lookup_data = lookup_barcode_openfoodfacts(bc)
                    if lookup_data:
                        print(f"{GREEN}✓ Found: {lookup_data['product_name']} ({lookup_data['brand']}){RESET}")
                        target_query = build_analysis_query_from_barcode(lookup_data)
                    else:
                        print(f"{YELLOW}▲ Barcode not in database, querying AI directly...{RESET}")

                print(f"{DIM}Analyzing with NVIDIA {analyzer.model}...{RESET}")
                result = analyzer.analyze_product(target_query)
                if result.get("product_type") == "medicine":
                    print_medicine_report(result)
                else:
                    print_food_report(result)
            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"{RED}Error: {e}{RESET}\n")
        return
        
    query_str = " ".join(args.query)
    
    if args.compare:
        print(f"{DIM}Comparing '{query_str}' vs '{args.compare}' with NVIDIA {analyzer.model}...{RESET}")
        result = analyzer.compare_products(query_str, args.compare)
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(f"\n{BOLD}{'='*70}{RESET}")
            print(f"{BOLD}{GREEN}🏆 HEAD-TO-HEAD COMPARISON REPORT{RESET}")
            print(f"{'='*70}")
            print(f"Product 1: {BOLD}{result.get('product_1_name')}{RESET} (Grade {result.get('product_1_grade')}, Score {result.get('product_1_health_score')}/100)")
            print(f"Product 2: {BOLD}{result.get('product_2_name')}{RESET} (Grade {result.get('product_2_grade')}, Score {result.get('product_2_health_score')}/100)")
            print(f"\n{BOLD}WINNER:{RESET} {CYAN}{result.get('winner')}{RESET}")
            print(f"Reason: {result.get('winner_reason')}")
            print(f"\n{BOLD}Sugar Verdict:{RESET} {result.get('sugar_comparison', {}).get('verdict')}")
            print(f"{BOLD}Clean Ingredients Verdict:{RESET} {result.get('ingredient_comparison', {}).get('verdict')}")
            print(f"\n{BOLD}Consumer Takeaway:{RESET} {result.get('recommendation_summary')}")
            print(f"{'='*70}\n")
        return

    if is_barcode(query_str):
        bc = clean_barcode(query_str)
        print(f"{CYAN}🔍 Detected Barcode {bc} - Looking up in Open Food Facts...{RESET}")
        lookup_data = lookup_barcode_openfoodfacts(bc)
        if lookup_data:
            print(f"{GREEN}✓ Found: {lookup_data['product_name']} ({lookup_data['brand']}){RESET}")
            query_str = build_analysis_query_from_barcode(lookup_data)
        else:
            print(f"{YELLOW}▲ Barcode not in database, querying AI directly...{RESET}")

    print(f"{DIM}Analyzing with NVIDIA {analyzer.model}...{RESET}")
    result = analyzer.analyze_product(query_str, product_type=args.type)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        if result.get("product_type") == "medicine":
            print_medicine_report(result)
        else:
            print_food_report(result)

if __name__ == "__main__":
    main()
