// SKR AI TRADING BOT
// Browser Notification Manager

const SKR_NOTIFICATIONS = {

  async requestPermission() {
    if (!("Notification" in window)) {
      return "NOT_SUPPORTED";
    }

    return await Notification.requestPermission();
  },

  send(title, message) {
    if (!("Notification" in window)) {
      return false;
    }

    if (Notification.permission !== "granted") {
      return false;
    }

    new Notification(title, {
      body: message,
      icon: "./icon-192.png",
      tag: "skr-trading-alert"
    });

    return true;
  },

  signal(symbol, signal) {
    if (!["BUY", "SELL", "WAIT"].includes(signal)) {
      return false;
    }

    return this.send(
      `${symbol} - ${signal}`,
      `SKR AI Trading Bot detected ${signal}. Demo alert only.`
    );
  },

  highVolume(symbol) {
    return this.send(
      `${symbol} - HIGH VOLUME`,
      "Unusual trading volume detected."
    );
  },

  openInterest(symbol, trend) {
    return this.send(
      `${symbol} - OPEN INTEREST`,
      `Open Interest trend: ${trend}`
    );
  }

};
