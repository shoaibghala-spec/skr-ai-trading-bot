// SKR AI TRADING BOT
// Alert Management Module

const SKR_ALERTS = {

  history: [],

  create(type, symbol, message) {
    const allowedTypes = [
      "BUY",
      "SELL",
      "WAIT",
      "HIGH_VOLUME",
      "OPEN_INTEREST"
    ];

    if (!allowedTypes.includes(type)) {
      return null;
    }

    const alert = {
      id: Date.now(),
      type,
      symbol,
      message,
      timestamp: new Date().toISOString()
    };

    this.history.unshift(alert);

    if (this.history.length > 100) {
      this.history.pop();
    }

    return alert;
  },

  getAll() {
    return [...this.history];
  },

  clear() {
    this.history = [];
  }

};
