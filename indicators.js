// SKR AI TRADING BOT
// Technical Indicators Library

const SKR_INDICATORS = {

  sma(values, period) {
    if (values.length < period) return null;

    const data = values.slice(-period);

    return data.reduce((a, b) => a + b, 0) / period;
  },

  ema(values, period) {
    if (values.length < period) return null;

    const multiplier = 2 / (period + 1);
    let result = values[0];

    for (let i = 1; i < values.length; i++) {
      result =
        values[i] * multiplier +
        result * (1 - multiplier);
    }

    return result;
  },

  rsi(values, period = 14) {
    if (values.length <= period) return null;

    let gains = 0;
    let losses = 0;

    for (let i = values.length - period; i < values.length; i++) {
      const change = values[i] - values[i - 1];

      if (change > 0) gains += change;
      else losses -= change;
    }

    if (losses === 0) return 100;

    const rs = gains / losses;

    return 100 - (100 / (1 + rs));
  },

  macd(values) {
    if (values.length < 35) return null;

    const fast = this.ema(values, 12);
    const slow = this.ema(values, 26);

    return {
      macdLine: fast - slow,
      signal: "Basic MACD estimate"
    };
  },

  bollinger(values, period = 20) {
    if (values.length < period) return null;

    const data = values.slice(-period);

    const middle =
      data.reduce((a, b) => a + b, 0) / period;

    const variance =
      data.reduce((sum, value) =>
        sum + Math.pow(value - middle, 2), 0
      ) / period;

    const deviation = Math.sqrt(variance);

    return {
      upper: middle + 2 * deviation,
      middle,
      lower: middle - 2 * deviation
    };
  },

  getTrendLayers(candles) {
    const data = this.calculate(candles);

    if (data.status !== "READY") {
      return {
        ema: "UNKNOWN",
        macd: "UNKNOWN"
      };
    }

    return {
      ema: data.ema7 > data.ema25
        ? "BUY"
        : data.ema7 < data.ema25
          ? "SELL"
          : "NEUTRAL",

      macd: data.macd.macdLine > 0
        ? "BUY"
        : data.macd.macdLine < 0
          ? "SELL"
          : "NEUTRAL"
    };
  },

  calculate(candles) {
    const closes = candles.map(c => Number(c.close));

    if (closes.length < 35) {
      return {
        status: "INSUFFICIENT_DATA"
      };
    }

    return {
      status: "READY",
      sma20: this.sma(closes, 20),
      ema7: this.ema(closes, 7),
      ema25: this.ema(closes, 25),
      rsi14: this.rsi(closes, 14),
      macd: this.macd(closes),
      bollinger: this.bollinger(closes, 20)
    };
  }

};
