
// SKR AI TRADING BOT
// Market Structure Engine

const SKR_MARKET_STRUCTURE = {

  analyze(candles, lookback = 50) {
    if (!Array.isArray(candles) || candles.length < 20) {
      return {
        status: "INSUFFICIENT_DATA",
        supports: [],
        resistances: [],
        fvgs: [],
        orderBlocks: []
      };
    }

    const data = candles.slice(-lookback);
    const supports = [];
    const resistances = [];
    const fvgs = [];
    const orderBlocks = [];

    // Find swing highs and lows
    for (let i = 2; i < data.length - 2; i++) {
      const c = data[i];

      if (
        c.high > data[i - 1].high &&
        c.high > data[i - 2].high &&
        c.high >= data[i + 1].high &&
        c.high >= data[i + 2].high
      ) {
        resistances.push(Number(c.high));
      }

      if (
        c.low < data[i - 1].low &&
        c.low < data[i - 2].low &&
        c.low <= data[i + 1].low &&
        c.low <= data[i + 2].low
      ) {
        supports.push(Number(c.low));
      }
    }

    // Detect Fair Value Gaps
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

    // Detect simple displacement-based Order Blocks
    for (let i = 1; i < data.length - 1; i++) {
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

    const last = data[data.length - 1];
    const price = Number(last.close);

    const nearest = (levels, direction) => {
      const valid = levels.filter(Number.isFinite);

      if (direction === "BELOW") {
        return valid.filter(x => x <= price)
          .sort((a, b) => b - a)[0] ?? null;
      }

      return valid.filter(x => x >= price)
        .sort((a, b) => a - b)[0] ?? null;
    };

    const support = nearest(supports, "BELOW");
    const resistance = nearest(resistances, "ABOVE");

    const previousClose = Number(data[data.length - 2].close);

    const bullishBreak =
      resistance !== null &&
      price > resistance &&
      previousClose <= resistance;

    const bearishBreak =
      support !== null &&
      price < support &&
      previousClose >= support;

    return {
      status: "READY",
      price,
      supports: supports.slice(-5),
      resistances: resistances.slice(-5),
      nearestSupport: support,
      nearestResistance: resistance,
      structure: bullishBreak ? "BULLISH_BOS" :
        bearishBreak ? "BEARISH_BOS" : "RANGE",
      fvgs: fvgs.slice(-10),
      orderBlocks: orderBlocks.slice(-10)
    };
  }

};
