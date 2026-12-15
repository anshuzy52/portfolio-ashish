#!/usr/bin/env python3
"""Fetch short tech news, history facts, and dev headlines for Duk's thought bubbles."""

from __future__ import annotations

import datetime as dt
import html
import json
import re
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "assets" / "data" / "duk-facts.json"
USER_AGENT = "AshishPortfolioDukBot/1.0 (+https://github.com/anshuzy52/portfolio-ashish)"
TIMEOUT = 10

CURATED_FACTS = [
    {"category": "fact", "text": "Fact: Octopuses have three hearts. Still less dramatic than CSS centering."},
    {"category": "fact", "text": "Fact: Honey never spoils. Unlike your unread browser tabs."},
    {"category": "fact", "text": "Fact: The first computer bug was an actual moth taped into a 1947 logbook."},
    {"category": "fact", "text": "Fact: Bananas are berries, strawberries aren't. Nature also skips documentation."},
    {"category": "web", "text": "Web fact: CSS Grid turned 2D layouts from guesswork into actual geometry."},
    {"category": "web", "text": "Web fact: HTTP 418 literally means 'I'm a teapot'. Peak engineering."},
    {"category": "fact", "text": "Duck fact: Ducks sleep with one eye open so half their brain stays on guard."},
    {"category": "fact", "text": "Fact: Git was built in about two weeks. Respect the crunch, not the sleep schedule."},
    {"category": "fact", "text": "Science fact: A day on Venus is longer than a year on Venus. Mood."},
    {"category": "web", "text": "Dev tip: If clearing cache fixed it, it wasn't magic — it was stale state."},
]

BLOCKED_WORDS = (
    "killed", "murder", "dead", "death", "war", "attack", "crash", "shooting",
    "terror", "hostage", "cancer", "suicide", "abuse", "disaster", "fraud",
    "protest", "islamist", "militant", "bomb", "explosion", "arrested", "riot",
    "prison", "military", "coup", "assassinated", "casualties",
)


def fetch_text(url: str) -> str | None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            return resp.read().decode("utf-8", errors="replace")
    except (urllib.error.URLError, TimeoutError, OSError):
        return None


def clean_line(raw: str, max_len: int = 92) -> str:
    text = html.unescape(re.sub(r"<[^>]+>", "", raw or "")).strip()
    text = re.sub(r"\s+", " ", text)
    # Strip trailing " - Source Name" from Google News titles
    text = re.sub(r"\s+-\s+[^-]{2,40}$", "", text).strip()
    if len(text) <= max_len:
        return text
    cut = text[: max_len - 1].rsplit(" ", 1)[0].rstrip(",;:-")
    return f"{cut}…"


def is_safe(text: str) -> bool:
    low = text.lower()
    return bool(text) and not any(word in low for word in BLOCKED_WORDS)


def fetch_google_news(topic: str, prefix: str, category: str, limit: int = 4) -> list[dict[str, str]]:
    url = f"https://news.google.com/rss/headlines/section/topic/{topic}?hl=en-IN&gl=IN&ceid=IN:en"
    raw = fetch_text(url)
    if not raw:
        return []
    items: list[dict[str, str]] = []
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        return []
    for title_el in root.findall("./channel/item/title"):
        headline = clean_line(title_el.text or "", max_len=78)
        if not is_safe(headline) or len(headline) < 18:
            continue
        items.append({"category": category, "text": f"{prefix}: {headline}"})
        if len(items) >= limit:
            break
    return items


def fetch_wikipedia_today(now: dt.datetime, limit: int = 3) -> list[dict[str, str]]:
    url = f"https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/{now:%m}/{now:%d}"
    raw = fetch_text(url)
    if not raw:
        return []
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return []
    items: list[dict[str, str]] = []
    for entry in data.get("selected", []):
        year = entry.get("year")
        desc = clean_line(entry.get("text", ""), max_len=76)
        if not year or not is_safe(desc):
            continue
        items.append({"category": "history", "text": f"On this day ({year}): {desc}"})
        if len(items) >= limit:
            break
    return items


def fetch_hn_top(limit: int = 3) -> list[dict[str, str]]:
    raw = fetch_text("https://hacker-news.firebaseio.com/v0/topstories.json")
    if not raw:
        return []
    try:
        ids = json.loads(raw)[:12]
    except json.JSONDecodeError:
        return []
    items: list[dict[str, str]] = []
    for story_id in ids:
        story_raw = fetch_text(f"https://hacker-news.firebaseio.com/v0/item/{story_id}.json")
        if not story_raw:
            continue
        try:
            story = json.loads(story_raw)
        except json.JSONDecodeError:
            continue
        title = clean_line(story.get("title", ""), max_len=78)
        if not is_safe(title) or len(title) < 16:
            continue
        items.append({"category": "dev", "text": f"Dev buzz: {title}"})
        if len(items) >= limit:
            break
    return items


def main() -> None:
    now = dt.datetime.now(dt.timezone.utc)
    collected: list[dict[str, str]] = []
    collected.extend(fetch_google_news("TECHNOLOGY", "Tech news", "news", limit=4))
    collected.extend(fetch_google_news("SCIENCE", "Science news", "science", limit=3))
    collected.extend(fetch_hn_top(limit=3))
    collected.extend(fetch_wikipedia_today(now, limit=3))

    # Deduplicate by text while keeping live items first, then curated fallback facts.
    seen: set[str] = set()
    merged: list[dict[str, str]] = []
    for item in collected + CURATED_FACTS:
        text = item["text"].strip()
        if text and text not in seen:
            seen.add(text)
            merged.append({"category": item["category"], "text": text})

    payload = {
        "updatedAt": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Google News RSS, Hacker News, Wikipedia On This Day + curated fallback",
        "items": merged,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(merged)} items to {OUT_PATH}")


if __name__ == "__main__":
    main()
