// SKR AI TRADING BOT
// Position Size and Risk Calculator
// Calculation only — no real orders.

const SKR_RISK_CALCULATOR = {

  calculate({
    balance,
    riskPercent = 1,
    entryPrice,
    stopLoss
  }) {

    const funds = Number(balance);
    const risk = Number(riskPercent);
    const entry = Number(entryPrice);
    const stop = Number(stopLoss);

    if (
      !Number.isFinite(funds) ||
      !Number.isFinite(risk) ||
      !Number.isFinite(entry) ||
      !Number.isFinite(stop) ||
      funds <= 0 ||
      risk <= 0 ||
      risk > 100 ||
      entry <= 0 ||
      stop <= 0 ||
      entry === stop
    ) {
      return {
        status: "ERROR",
        reason: "Invalid calculation inputs"
      };
    }

    const riskAmount = funds * (risk / 100);
    const priceDistance = Math.abs(entry - stop);
    const quantity = riskAmount / priceDistance;

    return {
      status: "CALCULATED",
      accountBalance: funds,
      riskPercent: risk,
      riskAmount,
      entryPrice: entry,
      stopLoss: stop,
      positionQuantity: quantity,
      estimatedPositionValue: quantity * entry,
      note: "Estimate only. Fees and slippage excluded."
    };
  }

};
