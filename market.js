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

  async getVolumeConfirmation(symbol) {
    try {
      const pair = symbol.replace("/", "");

      const response = await fetch(
        `${this.baseUrl}/api/v3/klines?symbol=${pair}&interval=1h&limit=22`
      );

      if (!response.ok) {
        throw new Error("Volume data unavailable");
      }

      const candles = await response.json();

      // آخری مکمل ہونے والی candle
      const completed = candles.slice(0, -1);
      const currentVolume = Number(
        completed[completed.length - 1][7]
      );

      // پچھلی 20 مکمل candles کا اوسط
      const previous = completed.slice(-21, -1);

      const averageVolume =
        previous.reduce(
          (sum, candle) => sum + Number(candle[7]),
          0
        ) / previous.length;

      return {
        symbol,
        currentVolume,
        averageVolume,
        confirmed: currentVolume > averageVolume * 1.5,
        status: "LIVE"
      };

    } catch (error) {
      return {
        symbol,
        confirmed: null,
        status: "UNAVAILABLE"
      };
    }
  },
