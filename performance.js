// SKR AI TRADING BOT
// Demo Performance Statistics

const SKR_PERFORMANCE = {

  calculate(trades = []) {

    if (!Array.isArray(trades)) {
      return { status: "INVALID_DATA" };
    }

    const validTrades = trades.filter(trade =>
      Number.isFinite(Number(trade.pnl))
    );

    if (validTrades.length === 0) {
      return {
        status: "NO_TRADES",
        totalTrades: 0,
        winRate: 0,
        totalPnL: 0
      };
    }

    const wins = validTrades.filter(
      trade => Number(trade.pnl) > 0
    );

    const losses = validTrades.filter(
      trade => Number(trade.pnl) < 0
    );

    const pnls = validTrades.map(
      trade => Number(trade.pnl)
    );

    const totalPnL = pnls.reduce((a, b) => a + b, 0);

    return {
      status: "READY",
      totalTrades: validTrades.length,
      wins: wins.length,
      losses: losses.length,
      winRate: (wins.length / validTrades.length) * 100,
      totalPnL,
      averagePnL: totalPnL / validTrades.length,
      bestTrade: Math.max(...pnls),
      worstTrade: Math.min(...pnls)
    };
  }

};
