require("dotenv").config();
const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const app = express();
app.use(express.json({ limit: "10kb" }));

const EMAIL = process.env.OFFICIAL_EMAIL || "arnav1789.be23@chitkara.edu.in";
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const ok = (data) => ({ is_success: true, official_email: EMAIL, ...(data !== undefined && { data }) });
const err = (e, code, res) => res.status(code).json({ is_success: false, official_email: EMAIL, error: e });
const isInt = (v) => typeof v === "number" && Number.isInteger(v);
const intArr = (v) => Array.isArray(v) && v.length > 0 && v.every(isInt);

function fibonacci(n) {
  const s = [0, 1];
  if (n <= 0) return [];
  if (n === 1) return [0];
  for (let i = 2; i < n; i++) s.push(s[i - 1] + s[i - 2]);
  return s;
}

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

async function askAI(q) {
  if (!GEMINI_KEY) throw new Error("No key");
  const model = new GoogleGenerativeAI(GEMINI_KEY).getGenerativeModel({ model: "gemini-2.0-flash" });
  const r = await model.generateContent(`Answer in exactly ONE word, no punctuation:\n${q}`);
  const words = (r?.response?.text?.() || "").trim().replace(/[.,!?;:]+$/g, "").split(/\s+/).filter(Boolean);
  const alpha = words.filter((w) => /^[A-Za-z]+$/.test(w));
  return alpha.length ? alpha[alpha.length - 1] : words[words.length - 1] || "";
}

app.get("/health", (_, res) => res.json({ is_success: true, official_email: EMAIL }));

app.post("/bfhl", async (req, res) => {
  try {
    const b = req.body;
    if (!b || typeof b !== "object" || Array.isArray(b)) return err("Invalid body", 400, res);
    const KEYS = ["fibonacci", "prime", "lcm", "hcf", "AI"];
    const found = KEYS.filter((k) => b[k] !== undefined && b[k] !== null);
    if (found.length !== 1) return err("Exactly one key required: fibonacci, prime, lcm, hcf, or AI", 400, res);

    const key = found[0];

    if (key === "fibonacci") {
      if (!isInt(b.fibonacci) || b.fibonacci < 0) return err("fibonacci must be a non-negative integer", 400, res);
      return res.json(ok(fibonacci(b.fibonacci)));
    }
    if (key === "prime") {
      if (!intArr(b.prime)) return err("prime must be a non-empty array of integers", 400, res);
      return res.json(ok(b.prime.filter(isPrime)));
    }
    if (key === "lcm") {
      if (!intArr(b.lcm) || b.lcm.some((v) => v <= 0)) return err("lcm must be a non-empty array of positive integers", 400, res);
      return res.json(ok(b.lcm.reduce(lcm)));
    }
    if (key === "hcf") {
      if (!intArr(b.hcf)) return err("hcf must be a non-empty array of integers", 400, res);
      return res.json(ok(Math.abs(b.hcf.reduce(gcd))));
    }
    if (key === "AI") {
      if (typeof b.AI !== "string" || !b.AI.trim()) return err("AI must be a non-empty string", 400, res);
      try { return res.json(ok(await askAI(b.AI.trim()))); }
      catch { return err("AI service unavailable", 503, res); }
    }
    return err("Invalid key", 400, res);
  } catch { return err("Internal server error", 500, res); }
});

app.use((_, res) => res.status(404).json({ is_success: false, official_email: EMAIL, error: "Not found" }));

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 3000, () => console.log(`BFHL API running on port ${process.env.PORT || 3000}`));
}
module.exports = app;
