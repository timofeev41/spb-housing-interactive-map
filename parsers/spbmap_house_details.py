import json
import sys
import time
import requests
from bs4 import BeautifulSoup

INPUT_FILE = "./parsers/houses.json"
OUTPUT_FILE = "./parsers/house_details.json"
REQUEST_DELAY = 0.5  # seconds between requests


def fetch_page(url: str) -> BeautifulSoup:
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/122.0.0.0 Safari/537.36"
        )
    }
    response = requests.get(url, headers=headers, timeout=15)
    response.raise_for_status()
    return BeautifulSoup(response.text, "html.parser")


def parse_house_details(soup: BeautifulSoup) -> dict:
    details = {}

    h2 = soup.find("h2", class_="htag", string=lambda t: t and "Подробно о доме" in t)
    if not h2:
        return details

    info_block = h2.find_next_sibling("div", class_="boxborder")
    if not info_block:
        return details

    for p in info_block.find_all("p", class_="info"):
        # Paragraph with a key: value pattern — has a <span> child
        span = p.find("span")
        if span:
            # Key is the text before the <span>
            key = p.get_text(separator="|").split("|")[0].strip().rstrip(":")
            value = span.get_text(strip=True)
            if key:
                details[key] = value
        else:
            # Paragraph without span — plain flag/feature text (e.g. "Печное отопление")
            text = p.get_text(strip=True)
            if text:
                details[text] = True

    return details


def load_houses(path: str) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(data: list[dict], path: str) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(data)} records → {path}")


def main():
    input_file = sys.argv[1] if len(sys.argv) > 1 else INPUT_FILE
    output_file = sys.argv[2] if len(sys.argv) > 2 else OUTPUT_FILE

    houses = load_houses(input_file)
    results = []

    for i, house in enumerate(houses, 1):
        url = house.get("url", "")
        name = house.get("name", "")
        print(f"[{i}/{len(houses)}] {name} — {url}")

        try:
            soup = fetch_page(url)
            details = parse_house_details(soup)
            results.append({
                "name": name,
                "url": url,
                "details": details,
            })
        except Exception as e:
            print(f"  ERROR: {e}", file=sys.stderr)
            results.append({"name": name, "url": url, "details": {}, "error": str(e)})

        time.sleep(REQUEST_DELAY)

    save_json(results, output_file)


if __name__ == "__main__":
    main()
