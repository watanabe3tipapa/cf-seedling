import { Hono } from "hono";
import { paymentMiddleware } from "x402-hono";

interface Env {
  PAY_TO: string;
}

const app = new Hono<{ Bindings: Env }>();

app.get("/", (c) =>
  c.json({
    service: "x402-gate",
    free: "/free",
    paid: "/premium",
    note: "実験用です。受取先はダミーアドレスで、実際のお金は動きません。",
  }),
);

app.get("/free", (c) =>
  c.json({ ok: true, paid: false, message: "こちらは無料で読めます。" }),
);

app.use(
  "/premium",
  paymentMiddleware(
    "0x000000000000000000000000000000000000dEaD" as `0x${string}`,
    {
      "/premium": {
        price: "$0.01",
        network: "base-sepolia",
        config: { description: "実験用の有料データ（テストネット）" },
      },
    },
    { url: "https://x402.org/facilitator" },
  ),
);

app.get("/premium", (c) =>
  c.json({
    ok: true,
    paid: true,
    data: "ここは支払い後に返るはずの実験データです（テストネット）。",
  }),
);

export default app;
