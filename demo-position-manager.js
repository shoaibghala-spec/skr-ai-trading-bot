 
// SKR AI TRADING BOT
// Demo Position Manager
// DEMO ONLY - No real Binance orders.

const SKR_DEMO_POSITION_MANAGER = {

  positions: [],
  autoEntryEnabled: false,

  open(signal) {
    if (!this.autoEntryEnabled) {
      return {
        status: "PAUSED",
        message: "New demo trades are disabled"
      };
    }

    if (
      !signal ||
      signal.signal !== "BUY" ||
      !signal.symbol ||
      !Number.isFinite(Number(signal.entry)) ||
      !Number.isFinite(Number(signal.stopLoss)) ||
      !signal.takeProfit ||
      typeof SKR_PORTFOLIO === "undefined"
    ) {
      return {
        status: "ERROR",
        message: "Invalid signal or portfolio unavailable"
      };
    }

    const entry = Number(signal.entry);
    const stopLoss = Number(signal.stopLoss);
    const tp1 = Number(signal.takeProfit.tp1);
    const tp2 = Number(signal.takeProfit.tp2);
    const tp3 = Number(signal.takeProfit.tp3);

    if (
      ![entry, stopLoss, tp1, tp2, tp3].every(Number.isFinite) ||
      entry <= 0 ||
      stopLoss <= 0 ||
      stopLoss >= entry ||
      tp1 <= entry ||
      tp2 <= tp1 ||
      tp3 <= tp2
    ) {
      return {
        status: "ERROR",
        message: "Invalid trade levels"
      };
    }

    if (this.positions.some(p =>
      p.symbol === signal.symbol && p.status === "OPEN"
    )) {
      return {
        status: "BLOCKED",
        message: "Position already open"
      };
    }

    const id = Date.now();

    const result = SKR_PORTFOLIO.allocatePosition(
      id,
      signal.symbol,
      entry,
      stopLoss
    );

    if (result.status !== "ALLOCATED") {
      return {
        status: "BLOCKED",
        message: result.reason || "Capital allocation failed"
      };
    }

    const quantity = result.allocation.quantity;

    const position = {
      id,
      symbol: signal.symbol,
      market: signal.market === "FUTURES" ? "FUTURES" : "SPOT",
      side: "BUY",

      entry,
      stopLoss,
      tp1,
      tp2,
      tp3,

      initialQuantity: quantity,
      remainingQuantity: quantity,
      invested: result.allocation.invested,

      realizedDemoPnL: 0,
      partialExits: [],

      tp1Hit: false,
      tp2Hit: false,
      tp3Hit: false,

      rsiAbove70: false,
      trailingActive: false,

      status: "OPEN",
      exitReason: null,
      openedAt: Date.now()
    };

    this.positions.push(position);

    return {
      status: "OPEN",
      position: { ...position },
      wallet: SKR_PORTFOLIO.getSummary()
    };
  },

  takePartial(position, fraction, price, reason) {
    if (
      !position ||
      !Number.isFinite(Number(price)) ||
      price <= 0 ||
      !Number.isFinite(Number(fraction)) ||
      fraction <= 0
    ) {
      return 0;
    }

    const quantity = Math.min(
      position.initialQuantity * fraction,
      position.remainingQuantity
    );

    if (quantity <= 0) return 0;

    const pnl = (price - position.entry) * quantity;

    position.remainingQuantity = Math.max(
      0,
      position.remainingQuantity - quantity
    );

    position.realizedDemoPnL += pnl;

    position.partialExits.push({
      reason,
      price,
      quantity,
      pnl,
      time: Date.now()
    });

    return pnl;
  },

  update(symbol, price, rsi, ema7, ema25, structure, atr) {
    const p = this.positions.find(item =>
      item.symbol === symbol && item.status === "OPEN"
    );

    if (!p) {
      return { status: "NO_OPEN_POSITION" };
    }

    price = Number(price);
    rsi = Number(rsi);
    ema7 = Number(ema7);
    ema25 = Number(ema25);
    atr = Number(atr);

    if (
      !Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(rsi) ||
      !Number.isFinite(ema7) ||
      !Number.isFinite(ema25)
    ) {
      return { status: "INVALID_MARKET_DATA" };
    }

    const updates = [];

    if (rsi > 70) {
      p.rsiAbove70 = true;
    }

    if (price <= p.stopLoss) {
      return this.close(p, price, "STOP_LOSS");
    }

    if (!p.tp1Hit && price >= p.tp1) {
      p.tp1Hit = true;
      this.takePartial(p, 0.40, p.tp1, "TP1");
      p.stopLoss = Math.max(p.stopLoss, p.entry);
      updates.push("TP1: 40% closed, SL moved to Entry");
    }

    if (p.tp1Hit && !p.tp2Hit && price >= p.tp2) {
      p.tp2Hit = true;
      this.takePartial(p, 0.30, p.tp2, "TP2");
      p.stopLoss = Math.max(p.stopLoss, p.tp1);
      updates.push("TP2: 30% closed, SL moved to TP1");
    }

    if (p.tp2Hit && !p.tp3Hit && price >= p.tp3) {
      p.tp3Hit = true;
      this.takePartial(p, 0.20, p.tp3, "TP3");
      p.stopLoss = Math.max(p.stopLoss, p.tp2);
      p.trailingActive = true;
      updates.push("TP3: 20% closed, trailing stop activated");
    }

    if (
      p.trailingActive &&
      Number.isFinite(atr) &&
      atr > 0
    ) {
      p.stopLoss = Math.max(
        p.stopLoss,
        price - (1.5 * atr)
      );
    }

    const bearishTrend =
      ema7 < ema25 ||
      structure === "BEARISH_BOS" ||
      structure?.structure === "BEARISH_BOS";

    if (
      p.rsiAbove70 &&
      rsi < 70 &&
      bearishTrend
    ) {
      return this.close(p, price, "RSI_REVERSAL");
    }

    return {
      status: "OPEN",
      position: { ...p },
      updates,
      wallet: SKR_PORTFOLIO.getSummary()
    };
  },

  close(position, price, reason) {
    const exitPrice = Number(price);

    if (
      !position ||
      position.status !== "OPEN" ||
      !Number.isFinite(exitPrice) ||
      exitPrice <= 0
    ) {
      return {
        status: "ERROR",
        message: "Invalid position close"
      };
    }

    const remainingQuantity = position.remainingQuantity;

    const remainingPnL =
      (exitPrice - position.entry) * remainingQuantity;

    position.realizedDemoPnL += remainingPnL;

    position.partialExits.push({
      reason,
      price: exitPrice,
      quantity: remainingQuantity,
      pnl: remainingPnL,
      time: Date.now()
    });

    position.remainingQuantity = 0;
    position.status = "CLOSED";
    position.exitPrice = exitPrice;
    position.exitReason = reason;
    position.closedAt = Date.now();

    const settlement = SKR_PORTFOLIO.settlePosition(
      position.id,
      position.realizedDemoPnL
    );

    if (settlement.status !== "SETTLED") {
      return {
        status: "SETTLEMENT_ERROR",
        position: { ...position },
        message: settlement.reason
      };
    }

    let journalResult = {
      status: "UNAVAILABLE"
    };

    if (
      typeof SKR_TRADE_JOURNAL !== "undefined" &&
      typeof SKR_TRADE_JOURNAL.add === "function"
    ) {
      journalResult = SKR_TRADE_JOURNAL.add({
        symbol: position.symbol,
        market: position.market,
        side: position.side,
        entryPrice: position.entry,
        exitPrice,
        quantity: position.initialQuantity,
        pnl: Number(position.realizedDemoPnL.toFixed(8)),
        exitReason: reason,
        createdAt: new Date(position.openedAt).toISOString()
      });
    }

    return {
      status: "CLOSED",
      position: { ...position },
      journal: journalResult,
      wallet: settlement.summary
    };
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
  },

  closeAllDemo(priceMap = {}) {
    const openPositions = this.getOpenPositions();
    const results = [];

    for (const position of openPositions) {
      const price = Number(priceMap[position.symbol]);

      if (!Number.isFinite(price) || price <= 0) {
        results.push({
          status: "ERROR",
          symbol: position.symbol,
          message: "Fresh market price required"
        });
        continue;
      }

      results.push(
        this.close(position, price, "MANUAL_CLOSE_ALL")
      );
    }

    return {
      status: "COMPLETED",
      closed: results.filter(r => r.status === "CLOSED").length,
      results
    };
  }
};
