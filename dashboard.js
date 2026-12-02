// SKR AI TRADING BOT
// Dashboard Data Manager
// Demo display only.

const SKR_DASHBOARD = {

  build(data = {}) {

    const settings =
      typeof SKR_SETTINGS !== "undefined"
        ? SKR_SETTINGS.getAll()
        : {};

    const watchlist =
      typeof SKR_WATCHLIST !== "undefined"
        ? SKR_WATCHLIST.getAll()
        : [];

    const portfolio =
      typeof SKR_PORTFOLIO !== "undefined"
        ? SKR_PORTFOLIO.getSummary()
        : {};

    return {
      status: "READY",

      marketMode: settings.market || "DEMO",

      timeframe: settings.timeframe || "15m",

      totalCoins: watchlist.length,

      sentiment:
        data.sentiment?.sentiment || "WAITING",

      highVolumeAlerts:
        data.highVolumeAlerts || 0,

      signals: {
        buy: data.buySignals || 0,
        sell: data.sellSignals || 0,
        wait: data.waitSignals || 0
      },

      demoBalance:
        portfolio.demoBalance ?? 1000,

      totalTrades:
        portfolio.totalTrades ?? 0,

      demoMode: true,

      updatedAt: new Date().toISOString()
    };
  }

};
