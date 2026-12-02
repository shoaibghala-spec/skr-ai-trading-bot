// SKR AI TRADING BOT
// Application Settings

const SKR_SETTINGS = {

  values: {
    market: "SPOT",
    timeframe: "15m",
    riskPercent: 1,
    minSignalStrength: 2,
    highVolumeAlert: true,
    openInterestAnalysis: true,
    demoMode: true
  },

  getAll() {
    return { ...this.values };
  },

  update(key, value) {
    if (!(key in this.values)) {
      return false;
    }

    const allowed = {
      market: ["SPOT", "FUTURES"],
      timeframe: ["1m", "5m", "15m", "30m", "1h", "4h", "1d"],
      riskPercent: [0.5, 1, 2],
      minSignalStrength: [1, 2, 3, 4, 5],
      highVolumeAlert: [true, false],
      openInterestAnalysis: [true, false],
      demoMode: [true, false]
    };

    if (!allowed[key].includes(value)) {
      return false;
    }

    this.values[key] = value;
    return true;
  }

};
