#!/usr/bin/env python3
"""レンダリング後の静的サイトの内部リンク切れを検査する。

使い方:
    quarto render --clean
    python3 scripts/check-links.py [_site]

_site 内の HTML の href/src を走査し、相対リンクの解決先が
実在しないものを一覧表示する。壊れがあれば exit 1。
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ATTR_RE = re.compile(r'(?:href|src)="([^"]+)"')
SKIP_PREFIXES = ("http://", "https://", "mailto:", "data:", "//")


def exists(target: Path, url: str) -> bool:
    if url.endswith("/"):
        return (target / "index.html").exists()
    if target.suffix == "":
        return (
            target.exists()
            or (target / "index.html").exists()
            or Path(str(target) + ".html").exists()
        )
    return target.exists()


def resolve(site: Path, html: Path, url: str) -> Path:
    # ルート相対（/...) はサイトルート基準で解決する（404.html など）
    if url.startswith("/"):
        return (site / url.lstrip("/")).resolve()
    return (html.parent / url).resolve()


def main() -> int:
    site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
    if not site.exists():
        print(f"[ERROR] サイトディレクトリがありません: {site}")
        print("先に quarto render を実行してください")
        return 1

    broken: list[str] = []
    for html in sorted(site.rglob("*.html")):
        text = html.read_text(encoding="utf-8", errors="ignore")
        for match in ATTR_RE.finditer(text):
            raw = match.group(1)
            url = raw.split("#")[0].split("?")[0]
            if not url or url.startswith(SKIP_PREFIXES):
                continue
            target = resolve(site, html, url)
            if not exists(target, url):
                broken.append(f"{html.relative_to(site)} -> {raw}")

    if broken:
        print(f"[ERROR] 内部リンク切れ {len(broken)} 件")
        for item in broken[:50]:
            print(f"  - {item}")
        return 1

    print("内部リンク切れ: 0 件")
    return 0


if __name__ == "__main__":
    sys.exit(main())
