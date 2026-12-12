#!/usr/bin/env python3
"""公開中の実践例エンドポイントの応答時間を実測する。

使い方:
    python3 scripts/measure-latency.py
    python3 scripts/measure-latency.py --runs 20

各ターゲットに複数回リクエストし、ウォームアップ（3回）を除いた
中央値・p95・最小・最大（ミリ秒）を JSON で出力する。
検索の非キャッシュ計測では、毎回異なるクエリを使いキャッシュを外す。
"""

from __future__ import annotations

import argparse
import json
import random
import statistics
import string
import time
import urllib.parse
import urllib.request

TARGETS = [
    ("hello-worker GET /", "https://cf-seedling-hello-worker.watanabe3ti.workers.dev/"),
    ("kv-counter GET /api/count", "https://cf-seedling-kv-counter.watanabe3ti.workers.dev/api/count"),
    ("d1-memo GET /api/memos", "https://cf-seedling-d1-memo.watanabe3ti.workers.dev/api/memos"),
    ("carousel GET /api/health", "https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/api/health"),
]


def fetch_ms(url: str) -> tuple[float, int]:
    start = time.perf_counter()
    req = urllib.request.Request(url, headers={"User-Agent": "cf-seedling-bench/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            res.read()
            status = res.status
    except urllib.error.HTTPError as e:
        status = e.code
    return (time.perf_counter() - start) * 1000, status


def measure(label: str, url_fn, runs: int) -> dict:
    samples: list[float] = []
    statuses: set[int] = set()
    for i in range(runs + 3):
        ms, status = fetch_ms(url_fn(i))
        statuses.add(status)
        if i >= 3:
            samples.append(ms)
    samples.sort()
    p95 = samples[min(len(samples) - 1, int(len(samples) * 0.95))]
    return {
        "label": label,
        "runs": len(samples),
        "statuses": sorted(statuses),
        "median_ms": round(statistics.median(samples), 1),
        "p95_ms": round(p95, 1),
        "min_ms": round(samples[0], 1),
        "max_ms": round(samples[-1], 1),
    }


def bench_query(i: int) -> str:
    suffix = "".join(random.choices(string.ascii_lowercase, k=8))
    return f"zzzbench{suffix}{i}"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--runs", type=int, default=20)
    parser.add_argument("--search-runs", type=int, default=10)
    args = parser.parse_args()

    results = []
    for label, url in TARGETS:
        results.append(measure(label, lambda _i, u=url: u, args.runs))

    base = "https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/api/search"
    # 非キャッシュ: 毎回クエリを変える（上流 NDL API の時間を含む）
    results.append(
        measure(
            "carousel search (uncached, upstream含む)",
            lambda i: f"{base}?q={bench_query(i)}&type=manual&limit=1",
            args.search_runs,
        )
    )
    # キャッシュ: 同じクエリを繰り返す（Worker の Cache API、TTL 1時間）
    cached_q = "地図"
    results.append(
        measure(
            "carousel search (cached)",
            lambda _i: f"{base}?q={urllib.parse.quote(cached_q)}&type=manual&limit=1",
            args.search_runs,
        )
    )

    print(json.dumps({"measured_at": time.strftime("%Y-%m-%d %H:%M:%S %Z"), "results": results}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
