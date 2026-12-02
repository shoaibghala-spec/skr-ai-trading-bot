// SKR AI TRADING BOT
// Demo Trade Journal
// Local browser storage only.

const SKR_TRADE_JOURNAL = {

  storageKey: "skr_demo_trade_journal",

  getAll() {
    try {
      return JSON.parse(
        localStorage.getItem(this.storageKey) || "[]"
      );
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
      id: Date.now(),
      symbol: String(trade.symbol || ""),
      market: trade.market === "FUTURES" ? "FUTURES" : "SPOT",
      side: trade.side,
      entryPrice: Number(trade.entryPrice),
      exitPrice: Number(trade.exitPrice),
      pnl: Number(trade.pnl),
      createdAt: new Date().toISOString()
    };

    if (
      !/^[A-Z0-9]{2,20}USDT$/.test(record.symbol) ||
      !["BUY", "SELL"].includes(record.side) ||
      !Number.isFinite(record.entryPrice) ||
      !Number.isFinite(record.exitPrice) ||
      !Number.isFinite(record.pnl) ||
      record.entryPrice <= 0 ||
      record.exitPrice <= 0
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
        JSON.stringify(history.slice(0, 500))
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

  clear() {
    localStorage.removeItem(this.storageKey);
  }

};
