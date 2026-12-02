// SKR AI TRADING BOT
// Main application controller
// Demo version: no live orders or trading

const SKR_APP = {
  market: "SPOT",
  timeframe: "15m",
  mode: "DEMO",

  coins: [
    "BTC/USDT",
    "ETH/USDT",
    "BNB/USDT",
    "SOL/USDT",
    "XRP/USDT",
    "DOGE/USDT",
    "ADA/USDT",
    "TRX/USDT",
    "AVAX/USDT",
    "LINK/USDT",
    "DOT/USDT",
    "LTC/USDT",
    "BCH/USDT",
    "SUI/USDT",
    "TON/USDT",
    "ETC/USDT",
    "NEAR/USDT",
    "APT/USDT",
    "FIL/USDT",
    "UNI/USDT",
    "INJ/USDT"
  ],

  selectMarket(market) {
    this.market = market;
    this.update();
  },

  selectTimeframe(timeframe) {
    this.timeframe = timeframe;
    this.update();
  },

  update() {
    const marketElement =
      document.getElementById("market");

    const timeElement =
      document.getElementById("time");

    if (marketElement) {
      marketElement.textContent =
        "Selected: " + this.market;
    }

    if (timeElement) {
      timeElement.textContent =
        "Selected: " + this.timeframe;
    }

    document.dispatchEvent(
      new CustomEvent("skr:settings-changed", {
        detail: {
          market: this.market,
          timeframe: this.timeframe
        }
      })
    );
  },

  renderWatchlist() {
    const container =
      document.getElementById("coins");

    if (!container) return;

    container.innerHTML = this.coins.map(coin => `
      <div class="coin">
        <strong>${coin}</strong>
        <span class="yellow">WAIT</span>
      </div>
    `).join("");
  },

  start() {
    this.renderWatchlist();
    this.update();

    console.log(
      "SKR AI Trading Bot initialized in DEMO mode."
    );
  }
};

document.addEventListener("DOMContentLoaded", () => {
  SKR_APP.start();
});
