// SKR AI TRADING BOT
// Binance USDT-M Futures Public Market Data
// No order execution. No API keys required.

const SKR_FUTURES = {

  baseURL: "https://fapi.binance.com",

  async getTicker(symbol) {
    try {
      const response = await fetch(
        `${this.baseURL}/fapi/v1/ticker/24hr?symbol=${encodeURIComponent(symbol)}`
      );

      if (!response.ok) {
        throw new Error("Futures API request failed");
      }

      const data = await response.json();

      return {
        status: "READY",
        symbol: data.symbol,
        price: Number(data.lastPrice),
        changePercent: Number(data.priceChangePercent),
        volume: Number(data.volume),
        quoteVolume: Number(data.quoteVolume)
      };

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  },

  async getOpenInterest(symbol) {
    try {
      const response = await fetch(
        `${this.baseURL}/fapi/v1/openInterest?symbol=${encodeURIComponent(symbol)}`
      );

      if (!response.ok) {
        throw new Error("Open Interest request failed");
      }

      const data = await response.json();

      return {
        status: "READY",
        symbol: data.symbol,
        openInterest: Number(data.openInterest),
        timestamp: data.time
      };

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  }

};
