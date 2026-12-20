import re
from html.parser import HTMLParser
from http.client import HTTPConnection, HTTPException, HTTPSConnection
from xml.etree import ElementTree

HOST = "meetmorrow.space"
ORIGIN = f"https://{HOST}"
PAGES = ("/", "/morrow", "/google-meet-wrong-account", "/morrow-vs-meetingbar",
         "/support", "/license", "/privacy", "/terms")
CHECKOUT = "https://test.checkout.dodopayments.com/buy/pdt_0NuPAitW0XquweQCvvAcV?quantity=1"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonical = []
        self.robots = ""

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "a" and values.get("href"):
            self.links.append(values["href"])
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical.append(values.get("href", ""))
        if tag == "meta" and values.get("name") == "robots":
            self.robots = values.get("content", "")


def require(condition, error):
    if not condition:
        raise SystemExit(error)


def fetch(connection, path, redirect):
    try:
        connection.request("GET", path, headers={"User-Agent": "Morrow-Health/1.0"})
        response = connection.getresponse()
        if redirect:
            require(response.status in (301, 308) and response.getheader("Location") == ORIGIN + path,
                    f"Invalid permanent redirect on {connection.host}{path}")
            return
        require(response.status == 200, f"{path} returned HTTP {response.status}")
        require("noindex" not in response.getheader("X-Robots-Tag", "").lower(), f"{path} excludes indexing")
        data = response.read(1_000_001)
        require(len(data) <= 1_000_000, f"{path} exceeded the public page size limit")
        return data.decode("utf-8")
    except (OSError, HTTPException, UnicodeError) as error:
        raise SystemExit(f"Could not read {connection.host}{path} ({type(error).__name__})") from None
    finally:
        connection.close()


def read(path):
    return fetch(HTTPSConnection(HOST, timeout=10), path, False)


def main():
    fetch(HTTPConnection(HOST, timeout=10), "/support", True)
    fetch(HTTPSConnection("www." + HOST, timeout=10), "/support", True)
    sitemap = ElementTree.fromstring(read("/sitemap.xml"))
    urls = [node.text for node in sitemap.findall("{*}url/{*}loc")]
    require(sorted(urls) == sorted(ORIGIN + path for path in PAGES), "Unexpected sitemap entries")
    robots = read("/robots.txt")
    require(f"Sitemap: {ORIGIN}/sitemap.xml" in robots and not re.search(r"(?im)^Disallow:\s*/\s*$", robots),
            "Check site-wide crawling and sitemap directives")
    for path in PAGES:
        html = read(path)
        require(re.search(r"<title>[^<]*Morrow", html), f"Missing Morrow title on {path}")
        page = Page()
        page.feed(html)
        page.close()
        require(page.canonical in ([ORIGIN + path], [(ORIGIN + path).rstrip("/")]), f"Wrong canonical on {path}")
        require("noindex" not in page.robots.lower(), f"{path} excludes indexing")
        checkout = [link for link in page.links if "dodopayments.com" in link.lower()]
        require(all(link == CHECKOUT for link in checkout), f"Unexpected Dodo link on {path}")
        if path == "/":
            require(checkout and "$9.00" in html and "Test mode" in html, "Missing Ridge $9 test checkout")
        if path == "/support":
            require(any(re.fullmatch(r"mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+", link) for link in page.links),
                    "Missing support email link")
    print("Morrow pages, redirects, crawl directives, support link and Ridge test checkout passed.")


if __name__ == "__main__":
    main()
