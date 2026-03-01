import json
import sys
import time
import requests
from bs4 import BeautifulSoup

BASE_URL = "https://spbmap.ru"
START_URL = "https://spbmap.ru/streets/lanskoye-shosse.html"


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


def parse_houses(url: str) -> list[dict]:
    print(f"Fetching: {url}")
    soup = fetch_page(url)

    houselist = soup.find(class_="houselist")
    if not houselist:
        print("ERROR: class 'houselist' not found on page", file=sys.stderr)
        return []

    results = []
    for link in houselist.find_all("a", class_="main"):
        href = link.get("href", "")
        name_span = link.find("span", class_="name")
        name = name_span.get_text(strip=True) if name_span else link.get_text(strip=True)

        full_url = BASE_URL + href if href.startswith("/") else href
        results.append({"name": name, "href": href, "url": full_url})

    return results


def save_json(data: list[dict], output_path: str) -> None:
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(data)} houses → {output_path}")


def main():
    start_url = sys.argv[1] if len(sys.argv) > 1 else START_URL
    output_file = sys.argv[2] if len(sys.argv) > 2 else "houses.json"

    houses = parse_houses(start_url)

    if not houses:
        print("No houses found, exiting.")
        sys.exit(1)

    save_json(houses, output_file)

    for h in houses:
        print(f"  {h['name']:30s}  {h['url']}")


if __name__ == "__main__":
    main()
