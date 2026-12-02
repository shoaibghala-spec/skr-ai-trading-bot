// SKR AI TRADING BOT
// Basic Historical Signal Backtesting
// Educational simulation only.

const SKR_BACKTEST = {

  run(candles, options = {}) {
    if (!Array.isArray(candles) || candles.length < 35) {
      return {
        status: "INSUFFICIENT_DATA"
      };
    }

    const initialBalance = Number(options.initialBalance || 1000);
    const riskPercent = Number(options.riskPercent || 1);

    if (
      !Number.isFinite(initialBalance) ||
      initialBalance <= 0 ||
      !Number.isFinite(riskPercent) ||
      riskPercent <= 0 ||
      riskPercent >= 100
    ) {
      return {
        status: "INVALID_OPTIONS"
      };
    }

    let balance = initialBalance;
    let position = null;
    let trades = [];

    for (let i = 30; i < candles.length - 1; i++) {
      const history = candles.slice(0, i + 1);
      const closes = history.map(c => Number(c.close));

      if (closes.some(v => !Number.isFinite(v) || v <= 0)) {
        continue;
      }

      const fast = closes.slice(-7)
        .reduce((a, b) => a + b, 0) / 7;

      const slow = closes.slice(-25)
        .reduce((a, b) => a + b, 0) / 25;

      const nextPrice = Number(candles[i + 1].close);

      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        continue;
      }

      let signal = "WAIT";

      if (fast > slow) signal = "BUY";
      if (fast < slow) signal = "SELL";

      if (position && signal === "SELL") {
        const pnl =
          position.quantity * (nextPrice - position.entryPrice);

        balance += pnl;

        trades.push({
          entry: position.entryPrice,
          exit: nextPrice,
          pnl
        });

        position = null;
      }

      if (!position && signal === "BUY") {
        const riskAmount = balance * (riskPercent / 100);

        position = {
          entryPrice: nextPrice,
          quantity: riskAmount / nextPrice
        };
      }
    }

    return {
      status: "COMPLETED",
      initialBalance,
      finalBalance: balance,
      closedTrades: trades.length,
      wins: trades.filter(t => t.pnl > 0).length,
      losses: trades.filter(t => t.pnl <= 0).length,
      trades
    };
  }

};
