  
// SKR AI TRADING BOT
// Improved Market Structure Engine

const SKR_MARKET_STRUCTURE = {

  analyze(candles, lookback = 100) {

    const empty = {
      status: "INSUFFICIENT_DATA",
      price: null,
      supports: [],
      resistances: [],
      nearestSupport: null,
      nearestResistance: null,
      structure: "UNKNOWN",
      choch: "NONE",
      fvgs: [],
      orderBlocks: []
    };

    if (!Array.isArray(candles) || candles.length < 20) {
      return empty;
    }

    const data = candles.slice(-lookback);

    const valid = data.every(c =>
      Number.isFinite(Number(c.open)) &&
      Number.isFinite(Number(c.high)) &&
      Number.isFinite(Number(c.low)) &&
      Number.isFinite(Number(c.close)) &&
      Number(c.high) >= Number(c.low)
    );

    if (!valid) return empty;

    const supports = [];
    const resistances = [];
    const fvgs = [];
    const orderBlocks = [];

    const price = Number(data[data.length - 1].close);

    // 1. Swing Highs and Lows
    for (let i = 2; i < data.length - 2; i++) {

      const c = data[i];

      if (
        Number(c.high) > Number(data[i - 1].high) &&
        Number(c.high) > Number(data[i - 2].high) &&
        Number(c.high) >= Number(data[i + 1].high) &&
        Number(c.high) >= Number(data[i + 2].high)
      ) {
        resistances.push({
          price: Number(c.high),
          index: i
        });
      }

      if (
        Number(c.low) < Number(data[i - 1].low) &&
        Number(c.low) < Number(data[i - 2].low) &&
        Number(c.low) <= Number(data[i + 1].low) &&
        Number(c.low) <= Number(data[i + 2].low)
      ) {
        supports.push({
          price: Number(c.low),
          index: i
        });
      }
    }

    // 2. Fair Value Gaps
    for (let i = 2; i < data.length; i++) {

      const previous = data[i - 2];
      const current = data[i];

      if (Number(current.low) > Number(previous.high)) {
        fvgs.push({
          type: "BULLISH",
          low: Number(previous.high),
          high: Number(current.low),
          index: i
        });
      }

      if (Number(current.high) < Number(previous.low)) {
        fvgs.push({
          type: "BEARISH",
          low: Number(current.high),
          high: Number(previous.low),
          index: i
        });
      }
    }

    // 3. Simple Order Blocks
    for (let i = 1; i < data.length; i++) {

      const previous = data[i - 1];
      const current = data[i];

      const previousBullish =
        Number(previous.close) > Number(previous.open);

      const previousBearish =
        Number(previous.close) < Number(previous.open);

      const bullishMove =
        Number(current.close) > Number(current.open) &&
        Number(current.close) > Number(previous.high);

      const bearishMove =
        Number(current.close) < Number(current.open) &&
        Number(current.close) < Number(previous.low);

      if (previousBearish && bullishMove) {
        orderBlocks.push({
          type: "BULLISH",
          low: Number(previous.low),
          high: Number(previous.high),
          index: i - 1
        });
      }

      if (previousBullish && bearishMove) {
        orderBlocks.push({
          type: "BEARISH",
          low: Number(previous.low),
          high: Number(previous.high),
          index: i - 1
        });
      }
    }

    // 4. Nearest Support and Resistance
    const validSupports = supports
      .filter(x => x.price <= price);

    const validResistances = resistances
      .filter(x => x.price >= price);

    const nearestSupport = validSupports.length
      ? validSupports.sort((a, b) => b.price - a.price)[0].price
      : null;

    const nearestResistance = validResistances.length
      ? validResistances.sort((a, b) => a.price - b.price)[0].price
      : null;

    // 5. Structure Break Detection
    // Use previously confirmed swing levels,
    // excluding the latest candle.

    const previousCandle = data[data.length - 2];
    const previousClose = Number(previousCandle.close);

    const brokenHighs = resistances.filter(x =>
      x.index < data.length - 2 &&
      previousClose <= x.price &&
      price > x.price
    );

    const brokenLows = supports.filter(x =>
      x.index < data.length - 2 &&
      previousClose >= x.price &&
      price < x.price
    );

    const bullishBreak = brokenHighs.length > 0;
    const bearishBreak = brokenLows.length > 0;

    let structure = "RANGE";
    let choch = "NONE";

    if (bullishBreak) {
      structure = "BULLISH_BOS";
    }

    if (bearishBreak) {
      structure = "BEARISH_BOS";
    }

    // CHOCH is a preliminary reversal hint.
    // It is not a fully validated trend-state model.

    if (bullishBreak && brokenHighs.length > 0) {
      choch = "POSSIBLE_BULLISH_CHOCH";
    }

    if (bearishBreak && brokenLows.length > 0) {
      choch = "POSSIBLE_BEARISH_CHOCH";
    }

    return {
      status: "READY",
      price,

      supports: supports
        .slice(-10)
        .map(x => x.price),

      resistances: resistances
        .slice(-10)
        .map(x => x.price),

      nearestSupport,
      nearestResistance,

      structure,
      choch,

      fvgs: fvgs.slice(-10),
      orderBlocks: orderBlocks.slice(-10)
    };
  }

};
