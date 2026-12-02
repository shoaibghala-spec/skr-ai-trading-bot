// SKR AI TRADING BOT
// Binance USDT-M Futures Scanner
// Public data only. No order execution.

const SKR_FUTURES_SCANNER = {

  baseURL: "https://fapi.binance.com",

  async scanAll() {
    try {
      const response = await fetch(
        `${this.baseURL}/fapi/v1/ticker/24hr`
      );

      if (!response.ok) {
        throw new Error("Futures scanner request failed");
      }

      const allMarkets = await response.json();
      const watchlist = SKR_WATCHLIST.getAll();

      const results = [];

      for (const symbol of watchlist) {
        const coin = allMarkets.find(
          item => item.symbol === symbol
        );

        if (!coin) continue;

        results.push({
          symbol: coin.symbol,
          price: Number(coin.lastPrice),
          change24h: Number(coin.priceChangePercent),
          volume: Number(coin.volume),
          quoteVolume: Number(coin.quoteVolume)
        });
      }

      return {
        status: "READY",
        count: results.length,
        markets: results
      };

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  }

};
