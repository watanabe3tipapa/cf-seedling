#!/usr/bin/env python3
"""レンダリング後の OGP メタと OGP画像の整合性を検査する。

継承元: mercury-editor / cloudflare.pay の OGP 整合テストの作法
（実画像の寸法とメタ宣言を突き合わせ、ずれたら失敗させる）。

検査内容:
  - 全HTMLに og:title / og:description / og:image / og:type がある
  - og:image URL のファイルが _site 内に存在する
  - og:image:width / og:image:height が実画像の寸法と一致する
  - OGP画像が 1MB 未満である

使い方:
    quarto render --clean
    python3 scripts/check-ogp.py [_site]
"""

from __future__ import annotations

import re
import struct
import sys
from pathlib import Path

META_RE = re.compile(r'<meta (?:property|name)="(og:[^"]+|twitter:[^"]+)" content="([^"]*)"')
REQUIRED = ("og:title", "og:description", "og:image", "og:type")
MAX_IMAGE_BYTES = 1_000_000


def jpeg_size(data: bytes) -> tuple[int, int] | None:
    i = 2
    while i + 9 < len(data):
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if marker in (0xC0, 0xC1, 0xC2):
            height, width = struct.unpack(">HH", data[i + 5 : i + 9])
            return width, height
        if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        length = struct.unpack(">H", data[i + 2 : i + 4])[0]
        i += 2 + length
    return None


def png_size(data: bytes) -> tuple[int, int] | None:
    if len(data) < 24 or data[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    width, height = struct.unpack(">II", data[16:24])
    return width, height


def image_size(path: Path) -> tuple[int, int] | None:
    data = path.read_bytes()
    if data[:3] == b"\xff\xd8\xff":
        return jpeg_size(data)
    return png_size(data)


def main() -> int:
    site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
    if not site.exists():
        print(f"[ERROR] サイトディレクトリがありません: {site}")
        print("先に quarto render を実行してください")
        return 1

    problems: list[str] = []
    # 図鑑の独立HTML（archify生成ビューア）は共有対象ではないため対象外
    pages = [
        p for p in sorted(site.rglob("*.html"))
        if "diagrams" not in p.relative_to(site).parts
    ]
    og_image_url: str | None = None

    for html in pages:
        text = html.read_text(encoding="utf-8", errors="ignore")
        metas = dict(META_RE.findall(text))
        for key in REQUIRED:
            if not metas.get(key):
                problems.append(f"{html.relative_to(site)}: {key} がありません")
        if og_image_url is None and metas.get("og:image"):
            og_image_url = metas["og:image"]

    if og_image_url:
        rel = og_image_url.split("cf-seedling/", 1)[-1] if "cf-seedling/" in og_image_url else og_image_url
        image_path = site / rel
        if not image_path.exists():
            problems.append(f"OGP画像がありません: {rel}")
        else:
            size = image_path.stat().st_size
            if size > MAX_IMAGE_BYTES:
                problems.append(f"OGP画像が大きすぎます: {rel} ({size} bytes > {MAX_IMAGE_BYTES})")
            dims = image_size(image_path)
            if dims is None:
                problems.append(f"OGP画像の寸法を読み取れません: {rel}")
            else:
                # 宣言値との突き合わせ（先頭ページのメタを使う）
                first = pages[0].read_text(encoding="utf-8", errors="ignore")
                metas = dict(META_RE.findall(first))
                declared = (metas.get("og:image:width"), metas.get("og:image:height"))
                actual = (str(dims[0]), str(dims[1]))
                if declared != actual:
                    problems.append(
                        f"OGP寸法の不一致: 宣言 {declared} / 実測 {actual} ({rel})"
                    )

    if problems:
        print(f"[ERROR] OGP検査 {len(problems)} 件")
        for item in problems[:30]:
            print(f"  - {item}")
        return 1

    print(f"OGP検査 OK: {len(pages)} ページ / 画像 {og_image_url}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
