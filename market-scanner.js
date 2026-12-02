// SKR AI TRADING BOT
// Multi-Coin Spot Market Scanner
// Public market data only. No trading.

const SKR_SCANNER = {

  baseURL: "https://api.binance.com",

  async scanAll() {
    try {
      const response = await fetch(
        `${this.baseURL}/api/v3/ticker/24hr`
      );

      if (!response.ok) {
        throw new Error("Market scanner request failed");
      }

      const allMarkets = await response.json();

      const watchlist = SKR_WATCHLIST.getAll();

      return watchlist
        .map(symbol => {
          const coin = allMarkets.find(
            item => item.symbol === symbol
          );

          if (!coin) return null;

          return {
            symbol: coin.symbol,
            price: Number(coin.lastPrice),
            change24h: Number(coin.priceChangePercent),
            volume: Number(coin.volume),
            quoteVolume: Number(coin.quoteVolume),
            high24h: Number(coin.highPrice),
            low24h: Number(coin.lowPrice)
          };
        })
        .filter(Boolean);

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  }

};
