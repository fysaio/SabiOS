import urllib.request
from bs4 import BeautifulSoup

def get_lobsters_headlines(url="https://lobste.rs/", num_headlines=10):
    try:
        # User-Agent is often required to avoid being blocked by simple anti-scraping
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            html = response.read()
            soup = BeautifulSoup(html, 'html.parser')

            headlines = []
            for link in soup.select('.link a'):
                headline_text = link.text.strip()
                if headline_text and len(headlines) < num_headlines:
                    headlines.append(headline_text)

            return headlines

    except Exception as e:
        print(f"Error fetching or parsing {url}: {e}")
        return []

if __name__ == "__main__":
    headlines = get_lobsters_headlines()
    if headlines:
        for i, headline in enumerate(headlines, 1):
            print(f"{i}. {headline}")
    else:
        print("No headlines found.")
