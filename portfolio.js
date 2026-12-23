 
// SKR AI TRADING BOT
// Smart Demo Capital Allocation
// DEMO ONLY - No real Binance orders.

const SKR_PORTFOLIO = {

  initialBalance: 100,
  balance: 100,

  maxPositionValue: 20,
  maxOpenPositions: 5,
  maxRiskPerTrade: 0.50,
  reserveBalance: 0,

  positions: [],
  history: [],

  getSummary() {
    const open = this.positions.filter(
      p => p.status === "OPEN"
    );

    const invested = open.reduce(
      (sum, p) => sum + p.invested,
      0
    );

    return {
      initialBalance: this.initialBalance,
      availableBalance: Number(this.balance.toFixed(2)),
      invested: Number(invested.toFixed(2)),
      totalEquity: Number((this.balance + invested).toFixed(2)),
      openPositions: open.length,
      totalTrades: this.history.length,
      demoMode: true
    };
  },

  allocatePosition(id, symbol, entryPrice, stopLoss, side = "BUY") {
    const entry = Number(entryPrice);
    const sl = Number(stopLoss);

    side = String(side).toUpperCase();

    const validSide = side === "BUY" || side === "SELL";

    const validStop = side === "BUY"
      ? sl < entry
      : sl > entry;

    if (
      !id ||
      !/^[A-Z0-9]{2,20}USDT$/.test(symbol) ||
      !validSide ||
      !Number.isFinite(entry) ||
      !Number.isFinite(sl) ||
      entry <= 0 ||
      sl <= 0 ||
      !validStop
    ) {
      return {
        status: "ERROR",
        reason: "Invalid allocation details"
      };
    }

    if (this.positions.some(p =>
      p.id === id ||
      (p.symbol === symbol && p.status === "OPEN")
    )) {
      return {
        status: "BLOCKED",
        reason: "Duplicate position"
      };
    }

    const open = this.positions.filter(
      p => p.status === "OPEN"
    );

    if (open.length >= this.maxOpenPositions) {
      return {
        status: "BLOCKED",
        reason: "Maximum open positions reached"
      };
    }

    const deployable = Math.max(
      0,
      this.balance - this.reserveBalance
    );

    const riskDistance = Math.abs(entry - sl);

    const riskBasedValue =
      (this.maxRiskPerTrade * entry) / riskDistance;

    const investment = Math.min(
      this.maxPositionValue,
      riskBasedValue,
      deployable
    );

    if (!Number.isFinite(investment) || investment <= 0) {
      return {
        status: "BLOCKED",
        reason: "Insufficient available capital"
      };
    }

    const quantity = investment / entry;

    const allocation = {
      id,
      symbol,
      side,
      invested: investment,
      entry,
      stopLoss: sl,
      quantity,
      estimatedRisk: quantity * riskDistance,
      status: "OPEN",
      createdAt: new Date().toISOString()
    };

    this.balance = Number(
      (this.balance - investment).toFixed(8)
    );

    this.positions.push(allocation);
    this.history.push(allocation);

    return {
      status: "ALLOCATED",
      allocation: { ...allocation },
      summary: this.getSummary()
    };
  },

  settlePosition(id, totalPnL) {
    const allocation = this.positions.find(
      p => p.id === id && p.status === "OPEN"
    );

    const pnl = Number(totalPnL);

    if (!allocation || !Number.isFinite(pnl)) {
      return {
        status: "ERROR",
        reason: "Allocation not found or invalid PnL"
      };
    }

    allocation.status = "CLOSED";
    allocation.demoPnL = Number(pnl.toFixed(8));
    allocation.closedAt = new Date().toISOString();

    this.balance = Number(
      (this.balance + allocation.invested + pnl).toFixed(8)
    );

    return {
      status: "SETTLED",
      allocation: { ...allocation },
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
