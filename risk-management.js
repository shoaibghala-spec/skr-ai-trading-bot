   
// SKR AI TRADING BOT
// Risk Management Calculator
// Calculation only — no real trades.

const SKR_RISK = {

  detectMarketDanger(candles) {

    if (!Array.isArray(candles) || candles.length < 21) {
      return {
        status: "INSUFFICIENT_DATA",
        danger: true,
        reason: "Not enough candle data"
      };
    }

    const ranges = candles.map(c => {
      const high = Number(c.high);
      const low = Number(c.low);

      if (
        !Number.isFinite(high) ||
        !Number.isFinite(low) ||
        high <= 0 ||
        low <= 0 ||
        high < low
      ) {
        return null;
      }

      return ((high - low) / low) * 100;
    });

    if (ranges.some(x => x === null)) {
      return {
        status: "INVALID_DATA",
        danger: true,
        reason: "Invalid candle data"
      };
    }

    const previous = ranges.slice(-21, -1);
    const average =
      previous.reduce((sum, x) => sum + x, 0) / 20;

    const latest = ranges[ranges.length - 1];

    const danger =
      average > 0 && latest >= average * 2.5;

    return {
      status: "READY",
      danger,
      latestRange: Number(latest.toFixed(2)),
      averageRange: Number(average.toFixed(2)),
      reason: danger
        ? "Unusual candle volatility detected"
        : "No unusual candle volatility detected"
    };
  },

  calculate({
    entryPrice,
    side = "BUY",
    riskPercent = 1,
    rewardRatio = 2
  }) {

    const entry = Number(entryPrice);
    const risk = Number(riskPercent);
    const reward = Number(rewardRatio);

    if (
      !Number.isFinite(entry) ||
      entry <= 0 ||
      !Number.isFinite(risk) ||
      risk <= 0 ||
      risk >= 100 ||
      !Number.isFinite(reward) ||
      reward <= 0
    ) {
      return {
        status: "ERROR",
        reason: "Invalid risk calculation inputs"
      };
    }

    if (side !== "BUY" && side !== "SELL") {
      return {
        status: "ERROR",
        reason: "Side must be BUY or SELL"
      };
    }

    const riskDistance = entry * (risk / 100);
    const rewardDistance = riskDistance * reward;

    const stopLoss = side === "BUY"
      ? entry - riskDistance
      : entry + riskDistance;

    const takeProfit = side === "BUY"
      ? entry + rewardDistance
      : entry - rewardDistance;

    return {
      status: "CALCULATED",
      side,
      entryPrice: entry,
      stopLoss,
      takeProfit,
      riskPercent: risk,
      rewardRatio: reward,
      note: "Estimates only. Fees, slippage and market gaps are not included."
    };
  }

};
