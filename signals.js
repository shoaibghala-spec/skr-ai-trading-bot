// SKR AI TRADING BOT
// Signal Validation and Formatting
// This module does not execute trades.

const SKR_SIGNALS = {

  create(analysis, symbol = "UNKNOWN", market = "SPOT") {

    if (!analysis || analysis.status !== "ANALYSIS_READY") {
      return {
        symbol,
        market,
        signal: "WAIT",
        reason: "Analysis data is not ready",
        riskLevel: "UNKNOWN"
      };
    }

    const allowedSignals = ["BUY", "SELL", "WAIT"];

    const signal = allowedSignals.includes(analysis.signal)
      ? analysis.signal
      : "WAIT";

    let riskLevel = "HIGH";

    if (signal === "WAIT") {
      riskLevel = "LOW";
    } else if (
      Number.isFinite(analysis.rsi) &&
      analysis.rsi >= 40 &&
      analysis.rsi <= 60
    ) {
      riskLevel = "MODERATE";
    }

    return {
      symbol,
      market,
      signal,
      riskLevel,
      combinedScore: analysis.combinedScore,
      rsi: analysis.rsi,
      reason: analysis.note || "Rule-based analysis",
      timestamp: new Date().toISOString(),
      tradeExecuted: false
    };
  }

};
