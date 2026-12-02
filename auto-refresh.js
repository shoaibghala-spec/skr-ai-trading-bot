// SKR AI TRADING BOT
// Auto Refresh Manager
// Data refresh only. No trading.

const SKR_AUTO_REFRESH = {

  timer: null,
  interval: 30000,
  running: false,
  lastRefresh: null,

  async refresh() {
    const results = {};

    if (typeof SKR_SCANNER !== "undefined") {
      results.spot = await SKR_SCANNER.scanAll();
    }

    if (typeof SKR_FUTURES_SCANNER !== "undefined") {
      results.futures = await SKR_FUTURES_SCANNER.scanAll();
    }

    this.lastRefresh = new Date().toISOString();

    return {
      status: "REFRESHED",
      results,
      lastRefresh: this.lastRefresh
    };
  },

  start() {
    if (this.running) return;

    this.running = true;

    this.refresh();

    this.timer = setInterval(() => {
      this.refresh();
    }, this.interval);
  },

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
    }

    this.timer = null;
    this.running = false;
  },

  getStatus() {
    return {
      running: this.running,
      interval: this.interval,
      lastRefresh: this.lastRefresh
    };
  }

};
