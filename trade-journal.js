 
// SKR AI TRADING BOT
// Permanent Demo Trade Journal
// Saves closed demo trades in browser storage.

const SKR_TRADE_JOURNAL = {

  storageKey: "skr_demo_trade_journal",

  getAll() {
    try {
      const data = JSON.parse(
        localStorage.getItem(this.storageKey) || "[]"
      );

      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  add(trade) {
    if (!trade || typeof trade !== "object") {
      return {
        status: "ERROR",
        reason: "Invalid trade"
      };
    }

    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      symbol: String(trade.symbol || "").toUpperCase(),
      market: trade.market === "FUTURES" ? "FUTURES" : "SPOT",
      side: String(trade.side || "BUY").toUpperCase(),
      entryPrice: Number(trade.entryPrice),
      exitPrice: Number(trade.exitPrice),
      quantity: Number(trade.quantity || 0),
      pnl: Number(trade.pnl),
      exitReason: String(trade.exitReason || "CLOSED"),
      createdAt: trade.createdAt || new Date().toISOString(),
      closedAt: new Date().toISOString()
    };

    if (
      !/^[A-Z0-9]{2,20}USDT$/.test(record.symbol) ||
      !["BUY", "SELL"].includes(record.side) ||
      !Number.isFinite(record.entryPrice) ||
      !Number.isFinite(record.exitPrice) ||
      !Number.isFinite(record.pnl) ||
      !Number.isFinite(record.quantity) ||
      record.entryPrice <= 0 ||
      record.exitPrice <= 0 ||
      record.quantity < 0
    ) {
      return {
        status: "ERROR",
        reason: "Invalid trade details"
      };
    }

    const history = this.getAll();

    history.unshift(record);

    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(history.slice(0, 1000))
      );

      return {
        status: "SAVED",
        trade: record
      };
    } catch {
      return {
        status: "ERROR",
        reason: "Could not save trade"
      };
    }
  },

  getSummary() {
    const trades = this.getAll();

    const profitable = trades.filter(t => t.pnl > 0);
    const losing = trades.filter(t => t.pnl < 0);

    const totalProfit = profitable.reduce(
      (sum, t) => sum + t.pnl, 0
    );

    const totalLoss = losing.reduce(
      (sum, t) => sum + Math.abs(t.pnl), 0
    );

    return {
      totalTrades: trades.length,
      profitableTrades: profitable.length,
      losingTrades: losing.length,
      breakevenTrades: trades.filter(t => t.pnl === 0).length,
      totalProfit: Number(totalProfit.toFixed(4)),
      totalLoss: Number(totalLoss.toFixed(4)),
      netPnL: Number((totalProfit - totalLoss).toFixed(4)),
      winRate: trades.length
        ? Number((profitable.length / trades.length * 100).toFixed(2))
        : 0
    };
  },

  clear() {
    localStorage.removeItem(this.storageKey);
  }

};
