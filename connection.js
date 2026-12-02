// SKR AI TRADING BOT
// Public API Connection Checker
// No API keys required.

const SKR_CONNECTION = {

  async checkSpot() {
    return this.check(
      "https://api.binance.com/api/v3/ping"
    );
  },

  async checkFutures() {
    return this.check(
      "https://fapi.binance.com/fapi/v1/ping"
    );
  },

  async check(url) {
    try {
      const controller = new AbortController();

      const timeout = setTimeout(
        () => controller.abort(),
        8000
      );

      const response = await fetch(url, {
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error("API unavailable");
      }

      return {
        status: "CONNECTED",
        checkedAt: new Date().toISOString()
      };

    } catch (error) {
      return {
        status: "DISCONNECTED",
        reason: error.message
      };
    }
  },

  async checkAll() {
    const spot = await this.checkSpot();
    const futures = await this.checkFutures();

    return {
      spot,
      futures,
      checkedAt: new Date().toISOString()
    };
  }

};
