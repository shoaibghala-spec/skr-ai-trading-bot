 
// SKR AI TRADING BOT
// Volume Confirmation Module
// Total volume + Buyer/Seller pressure analysis.

const SKR_VOLUME_CONFIRMATION = {

  analyze(candles) {
    if (!Array.isArray(candles) || candles.length < 21) {
      return {
        status: "INSUFFICIENT_DATA",
        volume: "UNKNOWN",
        ratio: 0,
        buyerVolumePercent: null,
        sellerVolumePercent: null,
        pressure: "UNKNOWN",
        confirmed: false
      };
    }

    const getData = candle => {
      if (Array.isArray(candle)) {
        return {
          volume: Number(candle[5]),
          takerBuy: Number(candle[9])
        };
      }

      return {
        volume: Number(candle.volume),
        takerBuy: Number(candle.takerBuyBaseVolume)
      };
    };

    const data = candles.map(getData);

    const valid = data.every(item =>
      Number.isFinite(item.volume) &&
      item.volume > 0 &&
      Number.isFinite(item.takerBuy) &&
      item.takerBuy >= 0 &&
      item.takerBuy <= item.volume
    );

    if (!valid) {
      return {
        status: "INVALID_DATA",
        volume: "UNKNOWN",
        ratio: 0,
        buyerVolumePercent: null,
        sellerVolumePercent: null,
        pressure: "UNKNOWN",
        confirmed: false
      };
    }

    const current = data[data.length - 1];
    const previous = data.slice(-21, -1);

    const average =
      previous.reduce((sum, item) => sum + item.volume, 0) /
      previous.length;

    if (average <= 0) {
      return {
        status: "INVALID_DATA",
        volume: "UNKNOWN",
        ratio: 0,
        buyerVolumePercent: null,
        sellerVolumePercent: null,
        pressure: "UNKNOWN",
        confirmed: false
      };
    }

    const ratio = current.volume / average;

    const buyerVolume = current.takerBuy;
    const sellerVolume = current.volume - buyerVolume;

    const buyerPercent =
      (buyerVolume / current.volume) * 100;

    const sellerPercent =
      (sellerVolume / current.volume) * 100;

    let volume = "NORMAL";

    if (ratio >= 2) {
      volume = "VERY HIGH";
    } else if (ratio >= 1.5) {
      volume = "HIGH";
    } else if (ratio < 0.7) {
      volume = "LOW";
    }

    let pressure = "BALANCED";

    if (buyerPercent >= 55) {
      pressure = "BUYERS";
    } else if (sellerPercent >= 55) {
      pressure = "SELLERS";
    }

    return {
      status: "READY",

      volume,
      ratio: Number(ratio.toFixed(2)),

      buyerVolume,
      sellerVolume,

      buyerVolumePercent: Number(buyerPercent.toFixed(2)),
      sellerVolumePercent: Number(sellerPercent.toFixed(2)),

      pressure,

      confirmed: ratio >= 1.5,

      buyerConfirmed:
        ratio >= 1.5 && pressure === "BUYERS",

      sellerConfirmed:
        ratio >= 1.5 && pressure === "SELLERS"
    };
  }

};
