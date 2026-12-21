 
// SKR AI TRADING BOT
// Smart Demo Capital Allocation
// DEMO ONLY - No real Binance orders.

const SKR_PORTFOLIO = {

  initialBalance: 100,
  balance: 100,

  maxPositionValue: 10,
  maxOpenPositions: 5,
  maxRiskPerTrade: 0.50,
  reserveBalance: 50,

  positions: [],
  history: [],

  getSummary() {
    const invested = this.positions
      .filter(p => p.status === "OPEN")
      .reduce((sum, p) => sum + p.invested, 0);

    return {
      initialBalance: this.initialBalance,
      availableBalance: Number(this.balance.toFixed(2)),
      invested: Number(invested.toFixed(2)),
      openPositions: this.positions.filter(
        p => p.status === "OPEN"
      ).length,
      totalTrades: this.history.length,
      demoMode: true
    };
  },

  calculateAllocation(entryPrice, stopLoss) {
    const entry = Number(entryPrice);
    const sl = Number(stopLoss);

    if (
      !Number.isFinite(entry) ||
      !Number.isFinite(sl) ||
      entry <= 0 ||
      sl <= 0 ||
      sl >= entry
    ) {
      return {
        status: "ERROR",
        reason: "Invalid entry or stop loss"
      };
    }

    const riskDistance = entry - sl;
    const riskBasedValue =
      (this.maxRiskPerTrade * entry) / riskDistance;

    const usableBalance = Math.max(
      0,
      this.balance - this.reserveBalance
    );

    const value = Math.min(
      this.maxPositionValue,
      riskBasedValue,
      usableBalance
    );

    if (value <= 0) {
      return {
        status: "BLOCKED",
        reason: "Insufficient available capital"
      };
    }

    return {
      status: "READY",
      investment: Number(value.toFixed(2)),
      quantity: Number((value / entry).toFixed(8)),
      estimatedRisk: Number(
        (value * riskDistance / entry).toFixed(2)
      )
    };
  },

  addDemoTrade(symbol, side, quantity, entryPrice, stopLoss) {
    const entry = Number(entryPrice);
    const sl = Number(stopLoss);

    if (
      !/^[A-Z0-9]{2,20}USDT$/.test(symbol) ||
      side !== "BUY" ||
      !Number.isFinite(entry) ||
      !Number.isFinite(sl) ||
      entry <= 0 ||
      sl <= 0 ||
      sl >= entry
    ) {
      return {
        status: "ERROR",
        reason: "Invalid demo trade details"
      };
    }

    const openPositions = this.positions.filter(
      p => p.status === "OPEN"
    );

    if (openPositions.some(p => p.symbol === symbol)) {
      return {
        status: "BLOCKED",
        reason: "Position already open for this symbol"
      };
    }

    if (openPositions.length >= this.maxOpenPositions) {
      return {
        status: "BLOCKED",
        reason: "Maximum open positions reached"
      };
    }

    const allocation = this.calculateAllocation(entry, sl);

    if (allocation.status !== "READY") {
      return allocation;
    }

    const requestedQty = Number(quantity);

    const qty = Number.isFinite(requestedQty) && requestedQty > 0
      ? Math.min(requestedQty, allocation.quantity)
      : allocation.quantity;

    const invested = Number((qty * entry).toFixed(2));

    if (
      qty <= 0 ||
      invested > allocation.investment ||
      this.balance - invested < this.reserveBalance
    ) {
      return {
        status: "BLOCKED",
        reason: "Capital reserve protection"
      };
    }

    const position = {
      id: Date.now(),
      symbol,
      side,
      quantity: qty,
      entryPrice: entry,
      stopLoss: sl,
      invested,
      estimatedRisk: Number(
        (qty * (entry - sl)).toFixed(2)
      ),
      status: "OPEN",
      createdAt: new Date().toISOString()
    };

    this.balance = Number(
      (this.balance - invested).toFixed(2)
    );

    this.positions.push(position);
    this.history.push(position);

    return {
      status: "DEMO_TRADE_CREATED",
      position,
      allocation: this.getSummary()
    };
  },

  closeDemoTrade(id, exitPrice) {
    const position = this.positions.find(
      p => p.id === id && p.status === "OPEN"
    );

    const price = Number(exitPrice);

    if (!position || !Number.isFinite(price) || price <= 0) {
      return {
        status: "ERROR",
        reason: "Position or exit price invalid"
      };
    }

    const pnl = (price - position.entryPrice) *
      position.quantity;

    position.status = "CLOSED";
    position.exitPrice = price;
    position.demoPnL = Number(pnl.toFixed(2));
    position.closedAt = new Date().toISOString();

    this.balance = Number(
      (this.balance + position.invested + pnl).toFixed(2)
    );

    return {
      status: "DEMO_TRADE_CLOSED",
      position,
      summary: this.getSummary()
    };
  },

  getPositions() {
    return this.positions.map(p => ({ ...p }));
  },

  getOpenPositions() {
    return this.positions
      .filter(p => p.status === "OPEN")
      .map(p => ({ ...p }));
  },

  getClosedPositions() {
    return this.positions
      .filter(p => p.status === "CLOSED")
      .map(p => ({ ...p }));
  }

};
