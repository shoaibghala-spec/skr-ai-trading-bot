
// SKR AI TRADING BOT
// Smart Dynamic Coin Watchlist
// Binance Spot | Top 100 USDT Pairs | Gold Tokens

const SKR_WATCHLIST = {

  baseURL: "https://api.binance.com",

  maxCoins: 100,

  coins: [
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "SOLUSDT",
    "XRPUSDT",
    "DOGEUSDT",
    "ADAUSDT",
    "TRXUSDT",
    "AVAXUSDT",
    "LINKUSDT",
    "DOTUSDT",
    "LTCUSDT",
    "BCHUSDT",
    "SUIUSDT",
    "TONUSDT",
    "ETCUSDT",
    "NEARUSDT",
    "APTUSDT",
    "FILUSDT",
    "UNIUSDT",
    "INJUSDT"
  ],

  goldCoins: [
    "PAXGUSDT",
    "XAUTUSDT"
  ],

  stableCoins: [
    "USDC", "FDUSD", "TUSD", "USDP",
    "DAI", "USDE", "USDS", "BUSD"
  ],

  isValidPair(symbol) {
    if (!symbol.endsWith("USDT")) return false;

    const base = symbol.slice(0, -4);

    if (this.stableCoins.includes(base)) return false;

    if (
      /UP$|DOWN$|BULL$|BEAR$/.test(base)
    ) return false;

    return true;
  },

  async load() {
    try {
      const [exchangeResponse, tickerResponse] =
        await Promise.all([
          fetch(this.baseURL + "/api/v3/exchangeInfo"),
          fetch(this.baseURL + "/api/v3/ticker/24hr")
        ]);

      if (!exchangeResponse.ok || !tickerResponse.ok) {
        throw new Error("Binance market data unavailable");
      }

      const exchangeData = await exchangeResponse.json();
      const tickerData = await tickerResponse.json();

      if (
        !Array.isArray(exchangeData.symbols) ||
        !Array.isArray(tickerData)
      ) {
        throw new Error("Invalid Binance response");
      }

      const activePairs = new Set(
        exchangeData.symbols
          .filter(pair =>
            pair.status === "TRADING" &&
            pair.isSpotTradingAllowed === true &&
            pair.quoteAsset === "USDT"
          )
          .map(pair => pair.symbol)
      );

      const rankedCoins = tickerData
        .filter(item =>
          activePairs.has(item.symbol) &&
          this.isValidPair(item.symbol)
        )
        .map(item => ({
          symbol: item.symbol,
          quoteVolume: Number(item.quoteVolume || 0)
        }))
        .filter(item =>
          Number.isFinite(item.quoteVolume) &&
          item.quoteVolume > 0
        )
        .sort((a, b) =>
          b.quoteVolume - a.quoteVolume
        );

      const selected = rankedCoins
        .slice(0, this.maxCoins)
        .map(item => item.symbol);

      // Add Gold tokens when valid Binance Spot pairs exist.
      const availableGold = this.goldCoins.filter(
        symbol => activePairs.has(symbol)
      );

      this.coins = [
        ...new Set([
          ...selected,
          ...availableGold
        ])
      ];

      return {
        status: "READY",
        count: this.coins.length,
        coins: this.getAll(),
        gold: availableGold
      };

    } catch (error) {
      return {
        status: "FALLBACK",
        count: this.coins.length,
        coins: this.getAll(),
        message: error.message
      };
    }
  },

  getAll() {
    return [...this.coins];
  },

  add(symbol) {
    const coin = String(symbol).toUpperCase().trim();

    if (!/^[A-Z0-9]{2,20}USDT$/.test(coin)) {
      return false;
    }

    if (this.coins.includes(coin)) {
      return false;
    }

    this.coins.push(coin);
    return true;
  },

  remove(symbol) {
    const coin = String(symbol).toUpperCase().trim();

    if (this.goldCoins.includes(coin)) {
      return false;
    }

    const index = this.coins.indexOf(coin);

    if (index === -1) return false;

    this.coins.splice(index, 1);
    return true;
  }

};
