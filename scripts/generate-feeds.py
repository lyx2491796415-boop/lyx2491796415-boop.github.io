#!/usr/bin/env python3
"""从 posts/*.md 生成 data/posts.json、feed.xml 和 sitemap.xml。

用法（在仓库根目录）：
    python3 scripts/generate-feeds.py

只依赖 Python 3 标准库。GitHub Pages 仍然直接发布静态文件，浏览站点不需要运行本脚本。
写完或改完 Markdown 文章后运行一次，再把生成的文件一起提交。
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
POSTS_DIR = ROOT / "posts"
SITE = "https://lyx2491796415-boop.github.io"
SITE_TITLE = "LYX · AI 实践与作品集"
SITE_DESC = "LYX 的个人网站：AI 实践型大学生，关注 AI 工具与 Agent、软件测试、前端开发、物联网（IoT）和数码产品。这里展示 GitHub 作品集和 AI 实测文章。"


def parse_scalar(raw: str):
    value = raw.strip()
    if value in ("", "null", "~"):
        return None
    if value in ("true", "True"):
        return True
    if value in ("false", "False"):
        return False
    if (value.startswith('"') and value.endswith('"')) or (value.startswith("'") and value.endswith("'")):
        return json.loads(value) if value.startswith('"') else value[1:-1]
    if value.startswith("[") and value.endswith("]"):
        inner = value[1:-1].strip()
        if not inner:
            return []
        parts = []
        buf = ""
        quote = None
        for ch in inner:
            if quote:
                buf += ch
                if ch == quote:
                    quote = None
                continue
            if ch in "\"'":
                quote = ch
                buf += ch
                continue
            if ch == ",":
                parts.append(parse_scalar(buf))
                buf = ""
                continue
            buf += ch
        if buf.strip():
            parts.append(parse_scalar(buf))
        return parts
    return value


def parse_front_matter(text: str):
    if not text.startswith("---"):
        raise ValueError("文章缺少 YAML 头（应以 --- 开头）")
    rest = text[3:]
    end = rest.find("\n---")
    if end < 0:
        raise ValueError("文章 YAML 头没有结束标记 ---")
    raw_fm = rest[:end]
    body = rest[end + 4 :].lstrip("\n")
    meta = {}
    for line in raw_fm.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, value = line.split(":", 1)
        meta[key.strip()] = parse_scalar(value)
    return meta, body


def plain_text(markdown: str) -> str:
    text = re.sub(r"<!--.*?-->", " ", markdown, flags=re.S)
    text = re.sub(r"```.*?```", " ", text, flags=re.S)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"^#{1,6}\s*", "", text, flags=re.M)
    text = re.sub(r"[>*_~|-]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def reading_minutes(markdown: str) -> int:
    text = plain_text(markdown)
    cjk = len(re.findall(r"[\u4e00-\u9fff]", text))
    words = len(re.findall(r"[A-Za-z0-9_]+", text))
    minutes = cjk / 400 + words / 200
    return max(1, int(round(minutes)))


def rfc822(date_str: str | None) -> str:
    if date_str:
        dt = datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    else:
        dt = datetime.now(timezone.utc)
    return format_datetime(dt)


def load_posts():
    posts = []
    for path in sorted(POSTS_DIR.glob("*.md")):
        if path.name.startswith("_"):
            continue
        meta, body = parse_front_matter(path.read_text(encoding="utf-8"))
        slug = meta.get("slug") or path.stem
        if slug != path.stem:
            raise SystemExit(f"{path.name} 的 slug 必须与文件名一致（不含 .md）")
        tags = meta.get("tags") or []
        if isinstance(tags, str):
            tags = [tags]
        posts.append(
            {
                "slug": slug,
                "title": meta.get("title") or slug,
                "summary": meta.get("summary") or "",
                "category": meta.get("category") or "",
                "tags": tags,
                "date": meta.get("date"),
                "status": meta.get("status") or "",
                "isExample": bool(meta.get("isExample")),
                "file": f"posts/{path.name}",
                "readingMinutes": reading_minutes(body),
                "searchText": plain_text(
                    " ".join(
                        [
                            str(meta.get("title") or ""),
                            str(meta.get("summary") or ""),
                            str(meta.get("category") or ""),
                            " ".join(tags),
                            body,
                        ]
                    )
                ),
            }
        )
    posts.sort(key=lambda p: (p["date"] or "", p["slug"]), reverse=True)
    return posts


def write_posts_json(posts):
    payload = {
        "_说明": "文章索引，由 scripts/generate-feeds.py 根据 posts/*.md 生成。请改 Markdown 源文件后重新运行脚本，不要手改本文件当正文。isExample 为 true 的条目会收进首页「写作模板」折叠区。",
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "posts": posts,
    }
    (ROOT / "data" / "posts.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def write_feed(posts):
    published = [p for p in posts if not p["isExample"]]
    items = []
    for post in published:
        url = f"{SITE}/post.html?slug={post['slug']}"
        items.append(
            "\n".join(
                [
                    "    <item>",
                    f"      <title>{escape(post['title'])}</title>",
                    f"      <link>{escape(url)}</link>",
                    f"      <guid isPermaLink=\"true\">{escape(url)}</guid>",
                    f"      <pubDate>{rfc822(post['date'])}</pubDate>",
                    f"      <description>{escape(post['summary'])}</description>",
                    *[f"      <category>{escape(tag)}</category>" for tag in post["tags"]],
                    "    </item>",
                ]
            )
        )
    xml = "\n".join(
        [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<rss version="2.0">',
            "  <channel>",
            f"    <title>{escape(SITE_TITLE)}</title>",
            f"    <link>{SITE}/</link>",
            f"    <description>{escape(SITE_DESC)}</description>",
            "    <language>zh-CN</language>",
            f"    <lastBuildDate>{rfc822(published[0]['date'] if published else None)}</lastBuildDate>",
            *items,
            "  </channel>",
            "</rss>",
            "",
        ]
    )
    (ROOT / "feed.xml").write_text(xml, encoding="utf-8")


def write_sitemap(posts):
    urls = [
        f"{SITE}/",
        f"{SITE}/archive.html",
        f"{SITE}/tags.html",
        f"{SITE}/search.html",
    ]
    for post in posts:
        urls.append(f"{SITE}/post.html?slug={post['slug']}")
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for url in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{escape(url)}</loc>")
        lines.append("  </url>")
    lines.append("</urlset>")
    lines.append("")
    (ROOT / "sitemap.xml").write_text("\n".join(lines), encoding="utf-8")


def main():
    posts = load_posts()
    if not posts:
        raise SystemExit("posts/ 里没有可发布的 Markdown 文章")
    write_posts_json(posts)
    write_feed(posts)
    write_sitemap(posts)
    published = sum(1 for p in posts if not p["isExample"])
    print(f"已生成 {len(posts)} 篇文章索引（正式 {published} 篇）、feed.xml 和 sitemap.xml")


if __name__ == "__main__":
    main()
