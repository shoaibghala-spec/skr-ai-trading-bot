
const SKR_DEMO_POSITION_MANAGER = {

  positions: [],

  open(signal) {
    if (
      !signal ||
      signal.signal !== "BUY" ||
      !Number.isFinite(Number(signal.entry)) ||
      !Number.isFinite(Number(signal.stopLoss)) ||
      !signal.takeProfit
    ) {
      return { status: "ERROR", message: "Invalid BUY signal" };
    }

    if (this.positions.some(p =>
      p.symbol === signal.symbol && p.status === "OPEN"
    )) {
      return { status: "ERROR", message: "Position already open" };
    }

    const position = {
      id: Date.now(),
      symbol: signal.symbol,
      entry: Number(signal.entry),
      stopLoss: Number(signal.stopLoss),
      tp1: Number(signal.takeProfit.tp1),
      tp2: Number(signal.takeProfit.tp2),
      tp3: Number(signal.takeProfit.tp3),
      initialQuantity: 1,
      remainingQuantity: 1,
      highestRSI: null,
      rsiAbove70: false,
      tp1Hit: false,
      tp2Hit: false,
      tp3Hit: false,
      status: "OPEN",
      exitReason: null,
      openedAt: Date.now()
    };

    this.positions.push(position);

    return { status: "OPEN", position };
  },

  update(symbol, price, rsi, ema7, ema25, structure) {
    const results = [];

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

    if (
      !Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(rsi) ||
      !Number.isFinite(ema7) ||
      !Number.isFinite(ema25)
    ) {
      return { status: "INVALID_MARKET_DATA" };
    }

    if (rsi > 70) p.rsiAbove70 = true;

    // Stop Loss
    if (price <= p.stopLoss) {
      return this.close(p, price, "STOP_LOSS");
    }

    // TP1: close 40%, move SL to Entry
    if (!p.tp1Hit && price >= p.tp1) {
      p.tp1Hit = true;
      p.remainingQuantity -= 0.4;
      p.stopLoss = Math.max(p.stopLoss, p.entry);
      results.push("TP1: 40% closed, SL moved to Entry");
    }

    // TP2: close 30%, move SL to TP1
    if (p.tp1Hit && !p.tp2Hit && price >= p.tp2) {
      p.tp2Hit = true;
      p.remainingQuantity -= 0.3;
      p.stopLoss = Math.max(p.stopLoss, p.tp1);
      results.push("TP2: 30% closed, SL moved to TP1");
    }

    // TP3: close 20%, move SL to TP2
    if (p.tp2Hit && !p.tp3Hit && price >= p.tp3) {
      p.tp3Hit = true;
      p.remainingQuantity -= 0.2;
      p.stopLoss = Math.max(p.stopLoss, p.tp2);
      results.push("TP3: 20% closed, SL moved to TP2");
    }

    // RSI reversal + bearish trend confirmation
    const bearishTrend =
      ema7 < ema25 ||
      structure === "BEARISH_BOS";

    if (
      p.rsiAbove70 &&
      rsi < 70 &&
      bearishTrend
    ) {
      return this.close(p, price, "RSI_REVERSAL");
    }

    if (p.remainingQuantity <= 0.000001) {
      return this.close(p, price, "TARGETS_COMPLETED");
    }

    return {
      status: "OPEN",
      position: p,
      updates: results
    };
  },

  close(position, price, reason) {
    position.status = "CLOSED";
    position.exitPrice = Number(price);
    position.exitReason = reason;
    position.closedAt = Date.now();

    position.realizedDemoPnL =
      (position.exitPrice - position.entry) *
      position.remainingQuantity;

    position.remainingQuantity = 0;

    return {
      status: "CLOSED",
      position
    };
  },

  getOpenPositions() {
    return this.positions.filter(p => p.status === "OPEN");
  }
};
