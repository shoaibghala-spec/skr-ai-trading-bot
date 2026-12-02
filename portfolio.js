// SKR AI TRADING BOT
// Demo Portfolio Manager
// No real money or Binance account access.

const SKR_PORTFOLIO = {

  balance: 1000,
  positions: [],
  history: [],

  getSummary() {
    return {
      demoBalance: this.balance,
      openPositions: this.positions.length,
      totalTrades: this.history.length,
      demoMode: true
    };
  },

  addDemoTrade(symbol, side, quantity, entryPrice) {
    const qty = Number(quantity);
    const price = Number(entryPrice);

    if (
      !/^[A-Z0-9]{2,20}USDT$/.test(symbol) ||
      !["BUY", "SELL"].includes(side) ||
      !Number.isFinite(qty) ||
      !Number.isFinite(price) ||
      qty <= 0 ||
      price <= 0
    ) {
      return {
        status: "ERROR",
        reason: "Invalid demo trade details"
      };
    }

    const position = {
      id: Date.now(),
      symbol,
      side,
      quantity: qty,
      entryPrice: price,
      status: "OPEN",
      createdAt: new Date().toISOString()
    };

    this.positions.push(position);
    this.history.push(position);

    return {
      status: "DEMO_TRADE_CREATED",
      position
    };
  },

  getPositions() {
    return [...this.positions];
  }

};
