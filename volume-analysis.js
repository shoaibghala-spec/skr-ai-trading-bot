// SKR AI TRADING BOT
// Volume Analysis Module

const SKR_VOLUME = {

  analyze(candles) {
    if (!Array.isArray(candles) || candles.length < 21) {
      return { status: "INSUFFICIENT_DATA" };
    }

    const volumes = candles.map(c => Number(c.volume));

    if (volumes.some(v => !Number.isFinite(v) || v < 0)) {
      return { status: "INVALID_DATA" };
    }

    const current = volumes[volumes.length - 1];
    const previous = volumes.slice(-21, -1);

    const average =
      previous.reduce((a, b) => a + b, 0) / previous.length;

    const ratio = average > 0 ? current / average : null;

    let alert = "NORMAL";

    if (ratio !== null && ratio >= 3) {
      alert = "VERY_HIGH_VOLUME";
    } else if (ratio !== null && ratio >= 2) {
      alert = "HIGH_VOLUME";
    }

    return {
      status: "READY",
      currentVolume: current,
      averageVolume: average,
      volumeRatio: ratio,
      alert
    };
  }

};
