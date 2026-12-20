 
// SKR AI TRADING BOT
// Binance public market data
// Read-only demo module. No trading orders.

const SKR_MARKET = {
  baseUrl: "https://api.binance.com",
  coins: SKR_APP.coins,

  async getPrice(symbol) {
    try {
      const pair = symbol.replace("/", "");

      const response = await fetch(
        `${this.baseUrl}/api/v3/ticker/price?symbol=${pair}`
      );

      if (!response.ok) {
        throw new Error("Market API unavailable");
      }

      const data = await response.json();
      const price = Number(data.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid price data");
      }

      return {
        symbol,
        price,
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

      if (!response.ok) {
        throw new Error("Unavailable");
      }

      const data = await response.json();

      const price = Number(data.lastPrice);
      const change = Number(data.priceChangePercent);
      const volume = Number(data.quoteVolume);
      const high = Number(data.highPrice);
      const low = Number(data.lowPrice);

      if (
        !Number.isFinite(price) ||
        !Number.isFinite(change) ||
        !Number.isFinite(volume) ||
        !Number.isFinite(high) ||
        !Number.isFinite(low)
      ) {
        throw new Error("Invalid market data");
      }

      return {
        symbol,
        price,
        change,
        volume,
        high,
        low,
        status: "LIVE"
      };

    } catch (error) {
      return {
        symbol,
        status: "UNAVAILABLE"
      };
    }
  },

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

      if (!Array.isArray(candles) || candles.length < 22) {
        throw new Error("Insufficient candle data");
      }

      // آخری نامکمل candle کو خارج کریں
      const completed = candles.slice(0, -1);

      // آخری مکمل candle کا Quote Volume
      const currentVolume = Number(
        completed[completed.length - 1][7]
      );

      // پچھلی 20 مکمل candles کا اوسط
      const previous = completed.slice(-21, -1);

      const previousVolumes = previous.map(
        candle => Number(candle[7])
      );

      if (
        !Number.isFinite(currentVolume) ||
        currentVolume < 0 ||
        previousVolumes.length !== 20 ||
        previousVolumes.some(
          volume => !Number.isFinite(volume) || volume < 0
        )
      ) {
        throw new Error("Invalid volume data");
      }

      const averageVolume =
        previousVolumes.reduce((sum, volume) => sum + volume, 0) /
        previousVolumes.length;

      if (averageVolume <= 0) {
        throw new Error("Invalid average volume");
      }

      const ratio = currentVolume / averageVolume;

      return {
        symbol,
        currentVolume,
        averageVolume,
        volumeRatio: ratio,
        confirmed: ratio >= 1.5,
        status: "LIVE"
      };

    } catch (error) {
      return {
        symbol,
        currentVolume: null,
        averageVolume: null,
        volumeRatio: null,
        confirmed: null,
        status: "UNAVAILABLE"
      };
    }
  }
};
