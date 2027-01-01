// x402 クライアントの支払い試行（テストネット用・資金なしウォレット）。
// 実行: node pay-test.mjs [対象URL]
// 期待: 402チャレンジを受け取り、署名付きで再試行するが、資金不足等で検証に失敗する様子を観察する。
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createWalletClient, http } from "viem";
import { baseSepolia } from "viem/chains";
import { wrapFetchWithPayment } from "x402-fetch";

const url = process.argv[2] ?? "https://cf-seedling-x402-gate.watanabe3ti.workers.dev/premium";
const account = privateKeyToAccount(generatePrivateKey());
console.log("一時ウォレット:", account.address);

const wallet = createWalletClient({ account, chain: baseSepolia, transport: http() });
const payFetch = wrapFetchWithPayment(fetch, wallet);

try {
  const res = await payFetch(url);
  console.log("status:", res.status);
  console.log("body:", (await res.text()).slice(0, 400));
} catch (error) {
  console.log("支払い試行でエラー:", error instanceof Error ? error.message : String(error));
}
