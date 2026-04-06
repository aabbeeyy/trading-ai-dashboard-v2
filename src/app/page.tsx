"use client";

import { useEffect, useRef, useState } from "react";

type MarketData = {
  gold: number | null;
  silver: number | null;
  bitcoin: number | null;
  eurusd: number | null;
  source?: string;
  error?: boolean;
};

type ChangeState = {
  gold: "up" | "down" | "same";
  silver: "up" | "down" | "same";
  bitcoin: "up" | "down" | "same";
  eurusd: "up" | "down" | "same";
};

type Signal = {
  action: "BUY" | "SELL" | "HOLD";
  reason: string;
  confidence: number;
};

function getSignal(
  asset: "gold" | "silver" | "bitcoin" | "eurusd",
  current: number | null,
  previous: number | null
): Signal {
  if (current == null || previous == null) {
    return {
      action: "HOLD",
      reason: "Waiting for enough data to compare price movement.",
      confidence: 50,
    };
  }

  const diff = current - previous;
  const pct = previous !== 0 ? (diff / previous) * 100 : 0;

  if (asset === "bitcoin") {
    if (pct > 0.25) {
      return {
        action: "BUY",
        reason: "Bitcoin is showing strong upward momentum.",
        confidence: 78,
      };
    }
    if (pct < -0.25) {
      return {
        action: "SELL",
        reason: "Bitcoin is showing strong downward momentum.",
        confidence: 78,
      };
    }
    return {
      action: "HOLD",
      reason: "Bitcoin is moving, but not enough for a strong signal.",
      confidence: 62,
    };
  }

  if (asset === "gold") {
    if (pct > 0.08) {
      return {
        action: "BUY",
        reason: "Gold is trending upward with stable momentum.",
        confidence: 74,
      };
    }
    if (pct < -0.08) {
      return {
        action: "SELL",
        reason: "Gold is weakening and momentum is turning lower.",
        confidence: 74,
      };
    }
    return {
      action: "HOLD",
      reason: "Gold is consolidating without a strong trend.",
      confidence: 60,
    };
  }

  if (asset === "silver") {
    if (pct > 0.12) {
      return {
        action: "BUY",
        reason: "Silver is gaining momentum faster than its recent pace.",
        confidence: 73,
      };
    }
    if (pct < -0.12) {
      return {
        action: "SELL",
        reason: "Silver is losing strength and price is slipping.",
        confidence: 73,
      };
    }
    return {
      action: "HOLD",
      reason: "Silver is range-bound with no clear breakout yet.",
      confidence: 59,
    };
  }

  if (asset === "eurusd") {
    if (pct > 0.01) {
      return {
        action: "BUY",
        reason: "EUR/USD is pushing higher with bullish price action.",
        confidence: 69,
      };
    }
    if (pct < -0.01) {
      return {
        action: "SELL",
        reason: "EUR/USD is drifting lower with bearish pressure.",
        confidence: 69,
      };
    }
    return {
      action: "HOLD",
      reason: "EUR/USD is stable and does not show a strong edge.",
      confidence: 58,
    };
  }

  return {
    action: "HOLD",
    reason: "No signal available.",
    confidence: 50,
  };
}

function getChange(current: number | null, previous: number | null) {
  if (current == null || previous == null) return "same";
  if (current > previous) return "up";
  if (current < previous) return "down";
  return "same";
}

function getArrow(change: "up" | "down" | "same") {
  if (change === "up") return { symbol: "▲", color: "#22c55e" };
  if (change === "down") return { symbol: "▼", color: "#ef4444" };
  return { symbol: "—", color: "#9ca3af" };
}

function actionColor(action: "BUY" | "SELL" | "HOLD") {
  if (action === "BUY") return "#22c55e";
  if (action === "SELL") return "#ef4444";
  return "#eab308";
}

export default function Home() {
  const [data, setData] = useState<MarketData | null>(null);
  const [changeState, setChangeState] = useState<ChangeState>({
    gold: "same",
    silver: "same",
    bitcoin: "same",
    eurusd: "same",
  });
  const [query, setQuery] = useState("");
  const prevDataRef = useRef<MarketData | null>(null);

  useEffect(() => {
    const fetchData = () => {
      fetch("/api/market")
        .then((res) => res.json())
        .then((json: MarketData) => {
          const prev = prevDataRef.current;

          if (prev) {
            setChangeState({
              gold: getChange(json.gold, prev.gold),
              silver: getChange(json.silver, prev.silver),
              bitcoin: getChange(json.bitcoin, prev.bitcoin),
              eurusd: getChange(json.eurusd, prev.eurusd),
            });
          }

          prevDataRef.current = json;
          setData(json);
        })
        .catch(() =>
          setData({
            gold: null,
            silver: null,
            bitcoin: null,
            eurusd: null,
            error: true,
          })
        );
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setChangeState({
        gold: "same",
        silver: "same",
        bitcoin: "same",
        eurusd: "same",
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [changeState]);

  const prevData = prevDataRef.current;

  const goldSignal = getSignal("gold", data?.gold ?? null, prevData?.gold ?? null);
  const silverSignal = getSignal("silver", data?.silver ?? null, prevData?.silver ?? null);
  const bitcoinSignal = getSignal("bitcoin", data?.bitcoin ?? null, prevData?.bitcoin ?? null);
  const eurusdSignal = getSignal("eurusd", data?.eurusd ?? null, prevData?.eurusd ?? null);

  const goldArrow = getArrow(changeState.gold);
  const silverArrow = getArrow(changeState.silver);
  const bitcoinArrow = getArrow(changeState.bitcoin);
  const eurusdArrow = getArrow(changeState.eurusd);

  const cardStyle = (change: "up" | "down" | "same") => ({
    background: "#151b2d",
    padding: "28px",
    borderRadius: "18px",
    width: "280px",
    boxShadow:
      change === "up"
        ? "0 0 25px rgba(34,197,94,0.7)"
        : change === "down"
        ? "0 0 25px rgba(239,68,68,0.7)"
        : "0 10px 30px rgba(0,0,0,0.25)",
    transform: change !== "same" ? "scale(1.03)" : "scale(1)",
    transition: "all 0.3s ease",
  });

  const titleStyle = {
    fontSize: "20px",
    marginBottom: "16px",
    fontWeight: "bold",
  } as const;

  const valueStyle = {
    fontSize: "36px",
    fontWeight: "bold",
    margin: 0,
    display: "flex",
    alignItems: "center",
    gap: "10px",
  } as const;

  const signalStyle = (action: "BUY" | "SELL" | "HOLD") => ({
    marginTop: "14px",
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: "999px",
    fontWeight: "bold",
    fontSize: "14px",
    background: "rgba(255,255,255,0.08)",
    color: actionColor(action),
    border: `1px solid ${actionColor(action)}`,
  });

  const assets = {
    gold: goldSignal,
    silver: silverSignal,
    bitcoin: bitcoinSignal,
    eurusd: eurusdSignal,
  };

  const normalizedQuery = query.trim().toLowerCase();
  const selectedSignal =
    normalizedQuery === "gold"
      ? assets.gold
      : normalizedQuery === "silver"
      ? assets.silver
      : normalizedQuery === "bitcoin" || normalizedQuery === "btc"
      ? assets.bitcoin
      : normalizedQuery === "eurusd" || normalizedQuery === "eur/usd" || normalizedQuery === "forex"
      ? assets.eurusd
      : null;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b0f19",
        color: "white",
        padding: "48px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1 style={{ fontSize: "52px", marginBottom: "12px" }}>
        📊 Trading Dashboard
      </h1>

      <p style={{ color: "#94a3b8", marginBottom: "24px", fontSize: "18px", maxWidth: "900px" }}>
        Live market dashboard with educational BUY / SELL / HOLD signals based on short-term price movement.
        These are analysis signals, not guaranteed financial advice.
      </p>

      <div
        style={{
          marginBottom: "36px",
          background: "#151b2d",
          padding: "20px",
          borderRadius: "16px",
          maxWidth: "700px",
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: "12px" }}>Ask for a signal</h2>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type gold, silver, bitcoin, eurusd..."
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            border: "1px solid #334155",
            background: "#0f172a",
            color: "white",
            fontSize: "16px",
            outline: "none",
          }}
        />

        {selectedSignal && (
          <div
            style={{
              marginTop: "16px",
              padding: "16px",
              borderRadius: "12px",
              background: "#0f172a",
              border: `1px solid ${actionColor(selectedSignal.action)}`,
            }}
          >
            <div
              style={{
                fontSize: "22px",
                fontWeight: "bold",
                color: actionColor(selectedSignal.action),
                marginBottom: "8px",
              }}
            >
              {selectedSignal.action}
            </div>
            <div style={{ marginBottom: "6px" }}>{selectedSignal.reason}</div>
            <div style={{ color: "#94a3b8" }}>
              Confidence: {selectedSignal.confidence}%
            </div>
          </div>
        )}
      </div>

      {!data ? (
        <p>Loading market data...</p>
      ) : data.error ? (
        <p>Failed to load market data.</p>
      ) : (
        <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
          <div style={cardStyle(changeState.gold)}>
            <h3 style={{ ...titleStyle, color: "#facc15" }}>Gold</h3>
            <p style={valueStyle}>
              {data.gold ? `$${Number(data.gold).toFixed(2)}` : "N/A"}
              <span style={{ color: goldArrow.color, fontSize: "24px" }}>
                {goldArrow.symbol}
              </span>
            </p>
            <div style={signalStyle(goldSignal.action)}>{goldSignal.action}</div>
            <p style={{ marginTop: "12px", color: "#cbd5e1" }}>{goldSignal.reason}</p>
            <p style={{ color: "#94a3b8", marginBottom: 0 }}>
              Confidence: {goldSignal.confidence}%
            </p>
          </div>

          <div style={cardStyle(changeState.silver)}>
            <h3 style={{ ...titleStyle, color: "#e5e7eb" }}>Silver</h3>
            <p style={valueStyle}>
              {data.silver ? `$${Number(data.silver).toFixed(2)}` : "N/A"}
              <span style={{ color: silverArrow.color, fontSize: "24px" }}>
                {silverArrow.symbol}
              </span>
            </p>
            <div style={signalStyle(silverSignal.action)}>{silverSignal.action}</div>
            <p style={{ marginTop: "12px", color: "#cbd5e1" }}>{silverSignal.reason}</p>
            <p style={{ color: "#94a3b8", marginBottom: 0 }}>
              Confidence: {silverSignal.confidence}%
            </p>
          </div>

          <div style={cardStyle(changeState.bitcoin)}>
            <h3 style={{ ...titleStyle, color: "#f7931a" }}>Bitcoin</h3>
            <p style={valueStyle}>
              {data.bitcoin
                ? `$${Number(data.bitcoin).toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}`
                : "N/A"}
              <span style={{ color: bitcoinArrow.color, fontSize: "24px" }}>
                {bitcoinArrow.symbol}
              </span>
            </p>
            <div style={signalStyle(bitcoinSignal.action)}>{bitcoinSignal.action}</div>
            <p style={{ marginTop: "12px", color: "#cbd5e1" }}>{bitcoinSignal.reason}</p>
            <p style={{ color: "#94a3b8", marginBottom: 0 }}>
              Confidence: {bitcoinSignal.confidence}%
            </p>
          </div>

          <div style={cardStyle(changeState.eurusd)}>
            <h3 style={{ ...titleStyle, color: "#60a5fa" }}>EUR/USD</h3>
            <p style={valueStyle}>
              {data.eurusd ? Number(data.eurusd).toFixed(5) : "N/A"}
              <span style={{ color: eurusdArrow.color, fontSize: "24px" }}>
                {eurusdArrow.symbol}
              </span>
            </p>
            <div style={signalStyle(eurusdSignal.action)}>{eurusdSignal.action}</div>
            <p style={{ marginTop: "12px", color: "#cbd5e1" }}>{eurusdSignal.reason}</p>
            <p style={{ color: "#94a3b8", marginBottom: 0 }}>
              Confidence: {eurusdSignal.confidence}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}