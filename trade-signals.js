 
// SKR AI TRADING BOT
// Advanced Demo Trade Signal Engine
// No real trades are executed.

const SKR_TRADE_SIGNALS = {

  generate({
    technical,
    volume,
    openInterest,
    sentiment,
    marketStructure,
    indicators,
    currentPrice,
    atr
  }) {

    const wait = reason => ({
      status: "WAIT",
      signal: "WAIT",
      reason,
      tradeExecuted: false
    });

    // 1. Validate required data
    if (
      !technical ||
      technical.status !== "READY" ||
      !volume ||
      volume.status !== "READY"
    ) {
      return wait("Required market data is missing");
    }

    // 2. Get current price
    const price = Number(
      currentPrice ??
      technical.price ??
      indicators?.price
    );

    if (!Number.isFinite(price) || price <= 0) {
      return wait("Valid current price is required");
    }

    // 3. Get ATR
    const atrValue = Number(
      atr ??
      technical.atr14 ??
      indicators?.atr14
    );

    if (!Number.isFinite(atrValue) || atrValue <= 0) {
      return wait("Valid ATR data is required");
    }

    // 4. Initial technical score
    let score = Number(technical.score) || 0;
    const reasons = [];

    // RSI confirmation
    const rsi = Number(
      technical.rsi14 ?? technical.rsi
    );

    if (Number.isFinite(rsi)) {

      if (rsi > 50 && rsi < 70) {
        score += 1;
        reasons.push("RSI bullish");
      }

      if (rsi < 50 && rsi > 30) {
        score -= 1;
        reasons.push("RSI bearish");
      }

      if (rsi >= 70) {
        reasons.push("RSI overbought caution");
      }

      if (rsi <= 30) {
        reasons.push("RSI oversold caution");
      }
    }

    // MACD confirmation
    const macd = indicators?.macd ??
      technical.macd;

    if (
      macd &&
      Number.isFinite(Number(macd.macd)) &&
      Number.isFinite(Number(macd.signalLine))
    ) {

      if (Number(macd.macd) > Number(macd.signalLine)) {
        score += 1;
        reasons.push("MACD bullish");
      }

      if (Number(macd.macd) < Number(macd.signalLine)) {
        score -= 1;
        reasons.push("MACD bearish");
      }
    }

    // Market structure confirmation
    const structure =
      marketStructure ??
      technical.marketStructure;

    if (structure?.status === "READY") {

      if (structure.structure === "BULLISH_BOS") {
        score += 2;
        reasons.push("Bullish Break of Structure");
      }

      if (structure.structure === "BEARISH_BOS") {
        score -= 2;
        reasons.push("Bearish Break of Structure");
      }
    }

    // Volume context
    if (
      volume.alert === "HIGH_VOLUME" ||
      volume.alert === "VERY_HIGH_VOLUME"
    ) {
      reasons.push("High volume detected");
    } else {
      reasons.push("No high-volume confirmation");
    }

    // Open Interest context only
    if (openInterest?.status === "READY") {
      reasons.push(
        "Open Interest: " + String(openInterest.trend)
      );
    }

    // Market sentiment
    if (sentiment?.status === "READY") {

      if (sentiment.sentiment === "BULLISH") {
        score += 1;
      }

      if (sentiment.sentiment === "BEARISH") {
        score -= 1;
      }

      reasons.push(
        "Market sentiment: " + String(sentiment.sentiment)
      );
    }

    // 5. Determine direction
    let signal = "WAIT";

    if (score >= 3) signal = "LONG";
    if (score <= -3) signal = "SHORT";

    if (signal === "WAIT") {
      return {
        status: "READY",
        signal: "WAIT",
        score,
        reasons,
        tradeExecuted: false,
        reason: "Signal confirmation is not strong enough"
      };
    }

    // 6. Calculate Entry Zone
    const entry = price;
    const zoneDistance = atrValue * 0.15;

    const entryZone = {
      low: Number((entry - zoneDistance).toFixed(8)),
      high: Number((entry + zoneDistance).toFixed(8))
    };

    // 7. Calculate Stop Loss and Targets
    const riskDistance = atrValue * 1.5;

    let stopLoss;
    let tp1;
    let tp2;
    let tp3;

    if (signal === "LONG") {

      stopLoss = entry - riskDistance;

      tp1 = entry + riskDistance;
      tp2 = entry + (riskDistance * 2);
      tp3 = entry + (riskDistance * 3);

    } else {

      stopLoss = entry + riskDistance;

      tp1 = entry - riskDistance;
      tp2 = entry - (riskDistance * 2);
      tp3 = entry - (riskDistance * 3);
    }

    // 8. Calculate Risk / Reward
    const riskReward = {
      tp1: 1,
      tp2: 2,
      tp3: 3
    };

    const round = value =>
      Number(value.toFixed(8));

    return {

      status: "READY",
      signal,
      score,

      entry: round(entry),

      entryZone: {
        low: round(entryZone.low),
        high: round(entryZone.high)
      },

      stopLoss: round(stopLoss),

      takeProfit: {
        tp1: round(tp1),
        tp2: round(tp2),
        tp3: round(tp3)
      },

      riskReward,

      atr: round(atrValue),

      reasons,

      marketStructure: structure?.structure ?? "UNKNOWN",

      tradeExecuted: false,

      warning:
        "Demo signal only. No order placed. Validate with backtesting and paper trading."
    };
  }

};
