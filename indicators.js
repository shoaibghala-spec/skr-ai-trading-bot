 
 // SKR AI TRADING BOT
 // Enhanced Technical Indicators Library

const SKR_INDICATORS = {

  sma(values, period) {
    if (!Array.isArray(values) || values.length < period) {
      return null;
    }

    const data = values.slice(-period);

    return data.reduce((a, b) => a + b, 0) / period;
  },

  ema(values, period) {
    if (!Array.isArray(values) || values.length < period) {
      return null;
    }

    const multiplier = 2 / (period + 1);

    let result = this.sma(values.slice(0, period), period);

    for (let i = period; i < values.length; i++) {
      result =
        values[i] * multiplier +
        result * (1 - multiplier);
    }

    return result;
  },

  emaSeries(values, period) {
    if (!Array.isArray(values) || values.length < period) {
      return [];
    }

    const multiplier = 2 / (period + 1);
    let result = this.sma(values.slice(0, period), period);

    const output = Array(period - 1).fill(null);
    output.push(result);

    for (let i = period; i < values.length; i++) {
      result =
        values[i] * multiplier +
        result * (1 - multiplier);

      output.push(result);
    }

    return output;
  },

  rsi(values, period = 14) {
    if (!Array.isArray(values) || values.length <= period) {
      return null;
    }

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const change = values[i] - values[i - 1];

      if (change > 0) gains += change;
      else losses -= change;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    for (let i = period + 1; i < values.length; i++) {
      const change = values[i] - values[i - 1];

      avgGain =
        (avgGain * (period - 1) + Math.max(change, 0)) / period;

      avgLoss =
        (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
    }

    if (avgLoss === 0) {
      return avgGain === 0 ? 50 : 100;
    }

    const rs = avgGain / avgLoss;

    return 100 - (100 / (1 + rs));
  },

  macd(values) {
    if (!Array.isArray(values) || values.length < 35) {
      return null;
    }

    const fast = this.emaSeries(values, 12);
    const slow = this.emaSeries(values, 26);

    const macdValues = [];

    for (let i = 0; i < values.length; i++) {
      if (fast[i] === null || slow[i] === null) {
        macdValues.push(null);
      } else {
        macdValues.push(fast[i] - slow[i]);
      }
    }

    const validMacd = macdValues.filter(
      value => value !== null
    );

    const signalValues = this.emaSeries(validMacd, 9);

    if (!signalValues.length) return null;

    const macdLine = validMacd[validMacd.length - 1];
    const signalLine = signalValues[signalValues.length - 1];

    return {
      macdLine,
      signalLine,
      histogram: macdLine - signalLine,
      crossover:
        macdLine > signalLine ? "BULLISH" :
        macdLine < signalLine ? "BEARISH" :
        "NEUTRAL"
    };
  },

  bollinger(values, period = 20) {
    if (!Array.isArray(values) || values.length < period) {
      return null;
    }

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

  atr(candles, period = 14) {
    if (!Array.isArray(candles) || candles.length <= period) {
      return null;
    }

    const ranges = [];

    for (let i = 1; i < candles.length; i++) {
      const current = candles[i];
      const previous = candles[i - 1];

      const high = Number(current.high);
      const low = Number(current.low);
      const previousClose = Number(previous.close);

      ranges.push(Math.max(
        high - low,
        Math.abs(high - previousClose),
        Math.abs(low - previousClose)
      ));
    }

    return this.sma(ranges, period);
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
      ema:
        data.ema7 > data.ema25 ? "BUY" :
        data.ema7 < data.ema25 ? "SELL" :
        "NEUTRAL",

      macd:
        data.macd.macdLine > data.macd.signalLine ? "BUY" :
        data.macd.macdLine < data.macd.signalLine ? "SELL" :
        "NEUTRAL"
    };
  },

  calculate(candles) {
    if (!Array.isArray(candles) || candles.length < 35) {
      return {
        status: "INSUFFICIENT_DATA"
      };
    }

    const closes = candles.map(c => Number(c.close));

    if (!closes.every(Number.isFinite)) {
      return {
        status: "ERROR",
        reason: "Invalid closing prices"
      };
    }

    const macd = this.macd(closes);

    if (!macd) {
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
      macd,
      atr14: this.atr(candles, 14),
      bollinger: this.bollinger(closes, 20)
    };
  }

};
