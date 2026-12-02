// SKR AI TRADING BOT
// Coin Watchlist Module

const SKR_WATCHLIST = {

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
    const index = this.coins.indexOf(
      String(symbol).toUpperCase().trim()
    );

    if (index === -1) return false;

    this.coins.splice(index, 1);
    return true;
  }

};
