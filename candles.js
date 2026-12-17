 
// SKR AI TRADING BOT
// Enhanced Binance Spot Candlestick Data

const SKR_CANDLES = {

  baseURL: "https://api.binance.com",

  allowedIntervals: [
    "1m", "5m", "15m", "30m",
    "1h", "4h", "1d", "1w"
  ],

  async getCandles(symbol, interval = "15m", limit = 100) {

    if (!this.allowedIntervals.includes(interval)) {
      return {
        status: "ERROR",
        reason: "Invalid timeframe"
      };
    }

    if (!/^[A-Z0-9]{2,20}USDT$/.test(symbol)) {
      return {
        status: "ERROR",
        reason: "Invalid trading symbol"
      };
    }

    const safeLimit = Math.max(
      30,
      Math.min(500, Number(limit) || 100)
    );

    try {
      const url =
        `${this.baseURL}/api/v3/klines` +
        `?symbol=${encodeURIComponent(symbol)}` +
        `&interval=${interval}` +
        `&limit=${safeLimit}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          `Binance API error: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("No candle data available");
      }

      const candles = data.map(c => ({
        openTime: c[0],
        open: Number(c[1]),
        high: Number(c[2]),
        low: Number(c[3]),
        close: Number(c[4]),
        volume: Number(c[5]),
        closeTime: c[6],

        quoteVolume: Number(c[7]),
        trades: Number(c[8]),
        takerBuyBaseVolume: Number(c[9]),
        takerBuyQuoteVolume: Number(c[10])
      }));

      const valid = candles.every(c =>
        Number.isFinite(c.open) &&
        Number.isFinite(c.high) &&
        Number.isFinite(c.low) &&
        Number.isFinite(c.close) &&
        Number.isFinite(c.volume) &&
        Number.isFinite(c.quoteVolume)
      );

      if (!valid) {
        throw new Error("Invalid candle values");
      }

      return {
        status: "READY",
        symbol,
        interval,
        candles
      };

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  }

};
