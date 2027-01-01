#!/usr/bin/env python3
"""cf-seedling のコンテンツ検査。

Quarto のレンダリング前に、壊れた内部リンクや frontmatter の欠落、
画像 alt の欠落、未検証マーカーの残存などを検出します。

使い方:
    python3 scripts/check-content.py
    python3 scripts/check-content.py --strict
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET_DIRS = [
    ROOT / "guides",
    ROOT / "tutorials",
    ROOT / "cli",
    ROOT / "config",
    ROOT / "zukan",
    ROOT / "works",
    ROOT / "adventure",
    ROOT / "computer",
    ROOT / "pay",
]
SINGLE_FILES = [ROOT / "index.qmd"]

FRONTMATTER = re.compile(r"\A---\n(.*?)\n---\n", re.S)
INTERNAL_QMD = re.compile(r"\]\(([^)\s]+?\.qmd)(?:#[^)]*)?\)")
IMAGE = re.compile(r"!\[([^\]]*)\]\(([^)]+)\)(\{[^}]*\})?")
PLACEHOLDERS = ["COMING SOON", "未検証", "xxxx", "TODO(@cloudflare)"]


def iter_qmd() -> list[Path]:
    files = [p for d in TARGET_DIRS if d.exists() for p in sorted(d.glob("*.qmd"))]
    files += [p for p in SINGLE_FILES if p.exists()]
    return files


def check_frontmatter(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    match = FRONTMATTER.match(text)
    if not match:
        return [f"{path.relative_to(ROOT)}: frontmatter がありません"]
    problems = []
    for key in ("title", "description"):
        if not re.search(rf"^{key}:\s*\S", match.group(1), re.M):
            problems.append(f"{path.relative_to(ROOT)}: frontmatter に {key} がありません")
    return problems


def check_links(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    problems = []
    for match in INTERNAL_QMD.finditer(text):
        target = (path.parent / match.group(1)).resolve()
        if not target.exists():
            problems.append(
                f"{path.relative_to(ROOT)}: リンク切れ {match.group(1)}"
            )
    return problems


def check_images(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    problems = []
    for match in IMAGE.finditer(text):
        alt = match.group(1).strip()
        attrs = match.group(3) or ""
        if not alt and "alt=" not in attrs:
            problems.append(
                f"{path.relative_to(ROOT)}: 画像 alt が空です ({match.group(2)})"
            )
        if match.group(2).startswith(("http://", "https://", "data:")):
            continue
        target = (path.parent / match.group(2)).resolve()
        if not target.exists():
            problems.append(
                f"{path.relative_to(ROOT)}: 画像が見つかりません ({match.group(2)})"
            )
    return problems


def check_fences(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    problems = []
    inside = False
    for lineno, line in enumerate(text.splitlines(), start=1):
        stripped = line.strip()
        if not stripped.startswith("```"):
            continue
        if inside:
            inside = False
            continue
        info = stripped[3:].strip()
        if not info:
            problems.append(
                f"{path.relative_to(ROOT)}:{lineno}: コードフェンスに言語指定がありません"
            )
        inside = True
    return problems


def check_placeholders(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    problems = []
    for word in PLACEHOLDERS:
        for match in re.finditer(re.escape(word), text):
            line = text.count("\n", 0, match.start()) + 1
            problems.append(
                f"{path.relative_to(ROOT)}:{line}: 要確認マーカー '{word}'"
            )
    return problems


def check_guide_numbers(files: list[Path]) -> list[str]:
    seen: dict[str, Path] = {}
    problems = []
    for path in files:
        if path.parent != ROOT / "guides":
            continue
        number = path.name.split("-", 1)[0]
        if not number.isdigit():
            problems.append(f"{path.relative_to(ROOT)}: ファイル名が NN-topic.qmd 形式ではありません")
            continue
        if number in seen:
            problems.append(
                f"{path.relative_to(ROOT)}: ガイド番号 {number} が重複しています "
                f"({seen[number].name})"
            )
        seen[number] = path
    return problems


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--strict",
        action="store_true",
        help="要確認マーカーやコードフェンスの言語指定もエラーにする",
    )
    args = parser.parse_args()

    files = iter_qmd()
    errors: list[str] = []
    warnings: list[str] = []

    for path in files:
        errors += check_frontmatter(path)
        errors += check_links(path)
        errors += check_images(path)

    warnings += check_guide_numbers(files)
    for path in files:
        warnings += check_placeholders(path)
        warnings += check_fences(path)

    print(f"検査対象: {len(files)} ファイル")
    if errors:
        print("\n[ERROR]")
        for item in errors:
            print(f"  - {item}")
    if warnings:
        print("\n[WARN]")
        for item in warnings:
            print(f"  - {item}")
    if not errors and not warnings:
        print("問題は見つかりませんでした。")

    if errors:
        return 1
    if args.strict and warnings:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
