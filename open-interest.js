// SKR AI TRADING BOT
// Futures Open Interest Analysis

const SKR_OPEN_INTEREST = {

  baseURL: "https://fapi.binance.com",

  async getCurrent(symbol) {
    try {
      const response = await fetch(
        `${this.baseURL}/fapi/v1/openInterest?symbol=${encodeURIComponent(symbol)}`
      );

      if (!response.ok) {
        throw new Error("Open Interest request failed");
      }

      const data = await response.json();

      return {
        status: "READY",
        symbol: data.symbol,
        openInterest: Number(data.openInterest),
        timestamp: data.time
      };

    } catch (error) {
      return {
        status: "ERROR",
        reason: error.message
      };
    }
  },

  compare(previous, current) {
    const oldValue = Number(previous);
    const newValue = Number(current);

    if (
      !Number.isFinite(oldValue) ||
      !Number.isFinite(newValue) ||
      oldValue <= 0 ||
      newValue < 0
    ) {
      return {
        status: "ERROR",
        reason: "Invalid Open Interest values"
      };
    }

    const changePercent =
      ((newValue - oldValue) / oldValue) * 100;

    let trend = "UNCHANGED";

    if (changePercent > 0) trend = "INCREASING";
    if (changePercent < 0) trend = "DECREASING";

    return {
      status: "READY",
      previous: oldValue,
      current: newValue,
      changePercent,
      trend
    };
  }

};
