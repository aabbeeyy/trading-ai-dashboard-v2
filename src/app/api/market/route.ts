export async function GET() {
  let gold = null;
  let silver = null;
  let eurusd = null;
  let bitcoin = null;

  try {
    // 🥇 GOLD (Yahoo)
    const goldRes = await fetch(
      "https://query1.finance.yahoo.com/v8/finance/chart/GC=F"
    );
    const goldData = await goldRes.json();

    // 🥈 SILVER (Yahoo)
    const silverRes = await fetch(
      "https://query1.finance.yahoo.com/v8/finance/chart/SI=F"
    );
    const silverData = await silverRes.json();

    // 💱 EUR/USD (Yahoo)
    const forexRes = await fetch(
      "https://query1.finance.yahoo.com/v8/finance/chart/EURUSD=X"
    );
    const forexData = await forexRes.json();

    // ₿ BITCOIN (Binance)
  const cryptoRes = await fetch(
  "https://api.coinbase.com/v2/prices/BTC-USD/spot"
);

const cryptoData = await cryptoRes.json();

bitcoin = Number(cryptoData?.data?.amount);

    gold =
      goldData?.chart?.result?.[0]?.meta?.regularMarketPrice;

    silver =
      silverData?.chart?.result?.[0]?.meta?.regularMarketPrice;

    eurusd =
      forexData?.chart?.result?.[0]?.meta?.regularMarketPrice;


    return Response.json({
      gold,
      silver,
      eurusd,
      bitcoin,
      source: "live",
    });
  } catch (error) {
    console.error(error);

    return Response.json({
      gold: gold ?? null,
      silver: silver ?? null,
      eurusd: eurusd ?? null,
      bitcoin: bitcoin ?? null,
      source: "live",

    });
  }
}