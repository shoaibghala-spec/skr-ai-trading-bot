
// SKR AI TRADING BOT
// Volume Confirmation Module
// Confirms signal strength using candle volume.

const SKR_VOLUME_CONFIRMATION = {

  analyze(candles) {
    if (!Array.isArray(candles) || candles.length < 21) {
      return {
        status: "INSUFFICIENT_DATA",
        volume: "UNKNOWN",
        ratio: 0,
        confirmed: false
      };
    }

    const getVolume = candle => {
      if (Array.isArray(candle)) {
        return Number(candle[5]);
      }
      return Number(candle.volume);
    };

    const volumes = candles
      .map(getVolume)
      .filter(v => Number.isFinite(v) && v > 0);

    if (volumes.length < 21) {
      return {
        status: "INVALID_DATA",
        volume: "UNKNOWN",
        ratio: 0,
        confirmed: false
      };
    }

    const current = volumes[volumes.length - 1];
    const previous = volumes.slice(-21, -1);

    const average =
      previous.reduce((sum, v) => sum + v, 0) / previous.length;

    const ratio = current / average;

    let volume = "NORMAL";

    if (ratio >= 2) {
      volume = "VERY HIGH";
    } else if (ratio >= 1.5) {
      volume = "HIGH";
    } else if (ratio < 0.7) {
      volume = "LOW";
    }

    return {
      status: "READY",
      volume,
      ratio: Number(ratio.toFixed(2)),
      confirmed: ratio >= 1.5
    };
  }

};
