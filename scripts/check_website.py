import argparse
import json
import re
import time
from html.parser import HTMLParser
from http.client import HTTPConnection, HTTPException, HTTPSConnection
from xml.etree import ElementTree

HOST = "meetmorrow.space"
ORIGIN = f"https://{HOST}"
PAGES = ("/", "/morrow", "/google-meet-wrong-account", "/morrow-vs-meetingbar",
         "/google-calendar-apple-calendar-mac", "/google-calendar-mac-widget", "/mac-meeting-reminders",
         "/support", "/license", "/privacy", "/terms")
CHECKOUT_HOST = "test.checkout.dodopayments.com"
INDEXNOW_KEY = "203c26d21bc6dc2d98caeb602ab258c0"
BING_VERIFICATION = "A94B4C51DC5413DC065A89A32676395E"
GA_MEASUREMENT = "G-8FBXJL12QL"
CHECKOUT = f"https://{CHECKOUT_HOST}/buy/pdt_0NscQ4OA1MLmPBb45MYKV?quantity=1"
WORKSPACE_PRODUCTS = {"n5hVexuq1PM9onY9qrmo": "Google Calendar", "sUH4BQXzYXma7NiS94Hi": "Google Meet"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonical = []
        self.markdown = []
        self.robots = ""
        self.bing = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "a" and values.get("href"):
            self.links.append(values["href"])
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical.append(values.get("href", ""))
        if tag == "link" and values.get("rel") == "alternate" and values.get("type") == "text/markdown":
            self.markdown.append(values.get("href"))
        if tag == "meta" and values.get("name") == "robots":
            self.robots += " " + values.get("content", "")
        if tag == "meta" and values.get("name") == "msvalidate.01":
            self.bing.append(values.get("content"))


class HealthError(Exception):
    pass


def require(condition, error):
    if not condition:
        raise HealthError(error)


def fetch(connection, path, accept, statuses):
    url = connection.host + path
    try:
        connection.request("GET", path, headers={"User-Agent": "Morrow-Health/1.0", "Accept": accept})
        response = connection.getresponse()
        require(response.status in statuses, f"{url} returned HTTP {response.status}")
        if response.status in (301, 308):
            require(response.getheader("Location") == ORIGIN + path, f"Invalid permanent redirect on {url}")
            return
        require(response.headers.get_content_type() == accept, f"Expected {accept} on {url}")
        data = response.read(1_000_001)
        require(len(data) <= 1_000_000, f"{url} exceeded the public page size limit")
        return data.decode("utf-8"), response.headers
    except (OSError, HTTPException, UnicodeError) as error:
        raise HealthError(f"Could not read {url} ({type(error).__name__})") from None
    finally:
        connection.close()


def read(path, accept, indexable):
    text, headers = fetch(HTTPSConnection(HOST, timeout=10), path, accept, (200,))
    noindex = "noindex" in headers.get("X-Robots-Tag", "").lower()
    require(noindex != indexable, f"Unexpected indexing directive for {accept} on {path}")
    return text, headers


def redirects():
    fetch(HTTPConnection(HOST, timeout=10), "/support", "text/html", (301, 308))
    fetch(HTTPSConnection("www." + HOST, timeout=10), "/support", "text/html", (301, 308))


def crawling():
    xml, _ = read("/sitemap.xml", "application/xml", True)
    sitemap = ElementTree.fromstring(xml)
    urls = [node.text for node in sitemap.findall("{*}url/{*}loc")]
    require(sorted(urls) == sorted(ORIGIN + path for path in PAGES), "Unexpected sitemap entries")
    robots, _ = read("/robots.txt", "text/plain", True)
    require(f"Sitemap: {ORIGIN}/sitemap.xml" in robots and not re.search(r"(?im)^Disallow:\s*/\s*$", robots),
            "Check site-wide crawling and sitemap directives")


def markdown_url(path):
    return "/index.md" if path == "/" else path + ".md"


def indexnow():
    proof, _ = fetch(HTTPSConnection(HOST, timeout=10), f"/{INDEXNOW_KEY}.txt", "text/plain", (200,))
    require(proof == INDEXNOW_KEY, "Invalid IndexNow proof")


def pages():
    for path in PAGES:
        html, _ = read(path, "text/html", True)
        require(re.search(r"<title>[^<]*Morrow", html), f"Missing Morrow title on {path}")
        page = Page()
        page.feed(html)
        page.close()
        require(page.canonical in ([ORIGIN + path], [(ORIGIN + path).rstrip("/")]), f"Wrong canonical on {path}")
        require(page.markdown == [ORIGIN + markdown_url(path)], f"Wrong Markdown alternate on {path}")
        require("noindex" not in page.robots.lower(), f"{path} excludes indexing")
        require(GA_MEASUREMENT in html, f"Missing Morrow Analytics configuration on {path}")
        require("googletagmanager.com/gtag/js" not in html, f"Initial HTML loads Analytics before consent on {path}")
        checkout = [link for link in page.links if "dodopayments.com" in link.lower()]
        require(all(link == CHECKOUT for link in checkout), f"Unexpected Dodo link on {path}")
        if path == "/":
            require(page.bing == [BING_VERIFICATION], "Incorrect Bing ownership tag")
            require(checkout and "$9.00" in html and "Test mode" in html, "Missing Meetpaw $9 test checkout")
        if path == "/license":
            require("Morrow — Sandbox License" in html and "Meetpaw" in html, "Missing Meetpaw license instructions")
        if path == "/support":
            require(any(re.fullmatch(r"mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+", link) for link in page.links),
                    "Missing support email link")


def markdown():
    index, _ = read("/llms.txt", "text/plain", False)
    expanded, _ = read("/llms-full.txt", "text/plain", False)
    attribution, _ = read("/ai.txt", "text/plain", False)
    require(ORIGIN + "/llms.txt" in attribution, "Missing /llms.txt reference in /ai.txt")
    for path in PAGES:
        url = markdown_url(path)
        canonical = ORIGIN + path
        require(f"]({canonical})" in index and f"]({ORIGIN}{url})" in index, f"Missing {path} pair in /llms.txt")
        text, headers = read(url, "text/markdown", False)
        require(headers.get("Content-Location") == canonical and f"Canonical: {canonical}" in text.splitlines(),
                f"Wrong Markdown canonical on {url}")
        require(text.startswith("# ") and text.strip() in expanded, f"Missing {url} content in /llms-full.txt")
        negotiated, headers = read(path, "text/markdown", False)
        require("accept" in headers.get("Vary", "").lower() and negotiated == text,
                f"Markdown negotiation differs from {url} on {path}")


def checkout_host():
    html, _ = fetch(HTTPSConnection(CHECKOUT_HOST, timeout=10), "/", "text/html", (200, 404))
    require("Dodo Payments" in html, "Missing Dodo application at the test checkout host root")


def google_json(host, path):
    data, _ = fetch(HTTPSConnection(host, timeout=10), path, "application/json", (200,))
    return json.loads(data)


def oauth_discovery():
    metadata = google_json("accounts.google.com", "/.well-known/openid-configuration")
    require(metadata["issuer"] == "https://accounts.google.com"
            and metadata["authorization_endpoint"] == "https://accounts.google.com/o/oauth2/v2/auth"
            and metadata["token_endpoint"] == "https://oauth2.googleapis.com/token",
            "Google OAuth issuer or endpoints changed")


def calendar_discovery():
    api = google_json("www.googleapis.com", "/discovery/v1/apis/calendar/v3/rest")
    methods = api["resources"]["events"]["methods"]
    require(api["id"] == "calendar:v3" and methods["list"]["httpMethod"] == "GET"
            and methods["insert"]["httpMethod"] == "POST", "Calendar v3 event methods changed")


def meet_discovery():
    api = google_json("meet.googleapis.com", "/$discovery/rest?version=v2")
    create = api["resources"]["spaces"]["methods"]["create"]
    require(api["id"] == "meet:v2" and create["httpMethod"] == "POST"
            and create["path"] == "v2/spaces", "Meet v2 spaces.create changed")


def workspace_status():
    incidents = google_json("www.google.com", "/appsstatus/dashboard/incidents.json")
    require(isinstance(incidents, list), "Unexpected Google Workspace incident feed")
    affected = set()
    for incident in incidents:
        if incident.get("end") or incident["status_impact"] not in ("SERVICE_DISRUPTION", "SERVICE_OUTAGE"):
            continue
        for product in incident["affected_products"]:
            if product["id"] in WORKSPACE_PRODUCTS:
                affected.add(WORKSPACE_PRODUCTS[product["id"]])
    require(not affected, f"Active incident for {', '.join(sorted(affected))}. See https://www.google.com/appsstatus/dashboard/")


CHECKS = {
    "Website redirects": redirects,
    "Search crawling and sitemap": crawling,
    "IndexNow verification file": indexnow,
    "Public pages / support / Meetpaw test link": pages,
    "Discovery files and Markdown": markdown,
    "Meetpaw test checkout host (no session)": checkout_host,
    "Google OAuth discovery": oauth_discovery,
    "Google Calendar API discovery": calendar_discovery,
    "Google Meet API discovery": meet_discovery,
    "Google Workspace Calendar and Meet incidents": workspace_status,
}


def run_checks(checks, attempts):
    pending = checks.copy()
    for attempt in range(1, attempts + 1):
        if attempt > 1:
            time.sleep(20)
        for label, check in list(pending.items()):
            try:
                check()
            except (HealthError, ValueError, KeyError, TypeError, AttributeError, ElementTree.ParseError) as error:
                detail = str(error) if isinstance(error, HealthError) else "Invalid response format"
                level = "error" if attempt == attempts else "warning"
                print(f"::{level} title={label}::{detail}", flush=True)
                continue
            print(f"Passed: {label}", flush=True)
            del pending[label]
        if not pending:
            return
    raise SystemExit("Failed checks: " + ", ".join(pending))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--attempts", type=int, choices=range(1, 4), default=1)
    run_checks(CHECKS, parser.parse_args().attempts)
