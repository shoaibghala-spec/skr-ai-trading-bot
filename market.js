// SKR AI TRADING BOT
// Binance public market data
// Read-only demo module. No trading orders.

const SKR_MARKET = {
  baseUrl: "https://api.binance.com",
  coins: SKR_APP.coins,

  async getPrice(symbol) {
    try {
      const url =
        `${this.baseUrl}/api/v3/ticker/price?symbol=${symbol.replace("/", "")}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Market API unavailable");
      }

      const data = await response.json();

      return {
        symbol,
        price: Number(data.price),
        status: "LIVE"
      };
    } catch (error) {
      return {
        symbol,
        price: null,
        status: "UNAVAILABLE"
      };
    }
  },

  async getAllPrices() {
    return Promise.all(
      this.coins.map(coin => this.getPrice(coin))
    );
  },

  async get24HourStats(symbol) {
    try {
      const pair = symbol.replace("/", "");
      const response = await fetch(
        `${this.baseUrl}/api/v3/ticker/24hr?symbol=${pair}`
      );

      if (!response.ok) throw new Error("Unavailable");

      const data = await response.json();

      return {
        symbol,
        price: Number(data.lastPrice),
        change: Number(data.priceChangePercent),
        volume: Number(data.quoteVolume),
        high: Number(data.highPrice),
        low: Number(data.lowPrice),
        status: "LIVE"
      };
    } catch {
      return {
        symbol,
        status: "UNAVAILABLE"
      };
    }
  }
};
