 
const SKR_DEMO_POSITION_MANAGER = {

  positions: [],

  open(signal) {
    if (
      !signal ||
      signal.signal !== "BUY" ||
      !signal.symbol ||
      !Number.isFinite(Number(signal.entry)) ||
      !Number.isFinite(Number(signal.stopLoss)) ||
      !signal.takeProfit
    ) {
      return { status: "ERROR", message: "Invalid BUY signal" };
    }

    const entry = Number(signal.entry);
    const stopLoss = Number(signal.stopLoss);
    const tp1 = Number(signal.takeProfit.tp1);
    const tp2 = Number(signal.takeProfit.tp2);
    const tp3 = Number(signal.takeProfit.tp3);
    const quantity = Number(signal.quantity ?? 1);

    if (
      ![stopLoss, tp1, tp2, tp3, quantity].every(Number.isFinite) ||
      quantity <= 0 ||
      stopLoss >= entry ||
      tp1 <= entry ||
      tp2 <= tp1 ||
      tp3 <= tp2
    ) {
      return { status: "ERROR", message: "Invalid trade levels" };
    }

    if (this.positions.some(p =>
      p.symbol === signal.symbol && p.status === "OPEN"
    )) {
      return { status: "ERROR", message: "Position already open" };
    }

    const position = {
      id: Date.now(),
      symbol: signal.symbol,
      entry,
      stopLoss,
      tp1,
      tp2,
      tp3,

      initialQuantity: quantity,
      remainingQuantity: quantity,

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

    return { status: "OPEN", position };
  },

  takePartial(position, fraction, price, reason) {
    const quantity = Math.min(
      position.initialQuantity * fraction,
      position.remainingQuantity
    );

    if (quantity <= 0) return;

    const pnl = (price - position.entry) * quantity;

    position.remainingQuantity -= quantity;
    position.realizedDemoPnL += pnl;

    position.partialExits.push({
      reason,
      price,
      quantity,
      pnl,
      time: Date.now()
    });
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

    // Check existing Stop Loss first
    if (price <= p.stopLoss) {
      return this.close(p, price, "STOP_LOSS");
    }

    // TP1: close 40%, move SL to Entry
    if (!p.tp1Hit && price >= p.tp1) {
      p.tp1Hit = true;

      this.takePartial(p, 0.40, p.tp1, "TP1");

      p.stopLoss = Math.max(p.stopLoss, p.entry);

      updates.push("TP1: 40% closed, SL moved to Entry");
    }

    // TP2: close 30%, move SL to TP1
    if (p.tp1Hit && !p.tp2Hit && price >= p.tp2) {
      p.tp2Hit = true;

      this.takePartial(p, 0.30, p.tp2, "TP2");

      p.stopLoss = Math.max(p.stopLoss, p.tp1);

      updates.push("TP2: 30% closed, SL moved to TP1");
    }

    // TP3: close 20%, activate trailing stop for remaining 10%
    if (p.tp2Hit && !p.tp3Hit && price >= p.tp3) {
      p.tp3Hit = true;

      this.takePartial(p, 0.20, p.tp3, "TP3");

      p.stopLoss = Math.max(p.stopLoss, p.tp2);
      p.trailingActive = true;

      updates.push("TP3: 20% closed, trailing stop activated");
    }

    // Trailing Stop for remaining quantity
    if (
      p.trailingActive &&
      Number.isFinite(atr) &&
      atr > 0
    ) {
      const trailingStop = price - (1.5 * atr);

      p.stopLoss = Math.max(
        p.stopLoss,
        trailingStop
      );
    }

    // RSI reversal with bearish confirmation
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
      position: p,
      updates
    };
  },

  close(position, price, reason) {
    const remainingPnL =
      (Number(price) - position.entry) *
      position.remainingQuantity;

    position.realizedDemoPnL += remainingPnL;

    position.partialExits.push({
      reason,
      price: Number(price),
      quantity: position.remainingQuantity,
      pnl: remainingPnL,
      time: Date.now()
    });

    position.remainingQuantity = 0;
    position.status = "CLOSED";
    position.exitPrice = Number(price);
    position.exitReason = reason;
    position.closedAt = Date.now();

    return {
      status: "CLOSED",
      position
    };
  },

  getOpenPositions() {
    return this.positions.filter(p => p.status === "OPEN");
  },

  getClosedPositions() {
    return this.positions.filter(p => p.status === "CLOSED");
  }
};
