
// SKR AI TRADING BOT
// Main App Controller
// Public market data only - no real trades

const SKR_CONTROLLER = {

  async start() {
    console.log("SKR AI TRADING BOT starting...");

    if (typeof SKR_SCANNER === "undefined") {
      console.error("Market scanner not loaded");
      return;
    }

    await this.refresh();
  },

  async refresh() {
    try {
      const result = await SKR_SCANNER.scanAll();

      if (!result || !result.markets) {
        console.log("Market data not available");
        return;
      }

      console.log("Market data loaded:", result.markets);

      return result.markets;

    } catch (error) {
      console.error("Refresh error:", error);
    }
  }

};

// Start only after page loads
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    SKR_CONTROLLER.start();
  });
}
