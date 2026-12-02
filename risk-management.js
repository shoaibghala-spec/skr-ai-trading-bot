// SKR AI TRADING BOT
// Risk Management Calculator
// Calculation only — no real trades.

const SKR_RISK = {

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
