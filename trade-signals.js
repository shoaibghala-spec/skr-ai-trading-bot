// SKR AI TRADING BOT
// Combined Demo Signal Engine
// No real trades are executed.

const SKR_TRADE_SIGNALS = {

  generate({
    technical,
    volume,
    openInterest,
    sentiment
  }) {

    if (
      !technical ||
      technical.status !== "READY" ||
      !volume ||
      volume.status !== "READY"
    ) {
      return {
        status: "WAIT",
        reason: "Required market data is missing"
      };
    }

    let score = Number(technical.score) || 0;
    const reasons = [];

    // RSI confirmation
    if (Number.isFinite(technical.rsi14)) {
      if (technical.rsi14 > 50 && technical.rsi14 < 70) {
        score += 1;
        reasons.push("RSI bullish");
      } else if (technical.rsi14 < 50 && technical.rsi14 > 30) {
        score -= 1;
        reasons.push("RSI bearish");
      }
    }

    // High volume confirmation
    if (volume.alert === "HIGH_VOLUME" ||
        volume.alert === "VERY_HIGH_VOLUME") {
      reasons.push("High volume detected");
    }

    // Open Interest direction is context, not a buy/sell signal alone.
    if (openInterest && openInterest.status === "READY") {
      reasons.push("Open Interest: " + openInterest.trend);
    }

    // Overall market sentiment
    if (sentiment && sentiment.status === "READY") {
      if (sentiment.sentiment === "BULLISH") score += 1;
      if (sentiment.sentiment === "BEARISH") score -= 1;

      reasons.push("Market: " + sentiment.sentiment);
    }

    let signal = "WAIT";

    if (score >= 2) signal = "BUY";
    if (score <= -2) signal = "SELL";

    return {
      status: "READY",
      signal,
      score,
      reasons,
      tradeExecuted: false,
      warning: "Demo signal only. Verify data and risk before trading."
    };
  }

};
