  
// SKR AI TRADING BOT
// Advanced Demo Trade Signal Engine
// No real trades are executed.

const SKR_TRADE_SIGNALS = {

  generate({
    technical,
    volume,
    openInterest,
    sentiment,
    marketStructure,
    indicators,
    currentPrice,
    atr,
    market = "SPOT"
  }) {

    const wait = (reason, extra = {}) => ({
      status: "READY",
      signal: "WAIT",
      reason,
      tradeExecuted: false,
      ...extra
    });

    const mode = String(market).toUpperCase();

    if (!["SPOT", "FUTURES"].includes(mode)) {
      return wait("Invalid market type");
    }

    if (
      !technical ||
      technical.status !== "READY" ||
      !volume ||
      volume.status !== "READY"
    ) {
      return wait("Required market data is missing");
    }

    const price = Number(
      currentPrice ?? technical.price ?? indicators?.price
    );

    const atrValue = Number(
      atr ?? technical.atr14 ?? indicators?.atr14
    );

    if (!Number.isFinite(price) || price <= 0) {
      return wait("Valid current price is required");
    }

    if (!Number.isFinite(atrValue) || atrValue <= 0) {
      return wait("Valid ATR data is required");
    }

    const buyerPercent = Number(volume.buyerVolumePercent);
    const sellerPercent = Number(volume.sellerVolumePercent);

    if (
      !Number.isFinite(buyerPercent) ||
      !Number.isFinite(sellerPercent) ||
      buyerPercent < 55 ||
      volume.confirmed !== true ||
      volume.pressure !== "BUYERS" ||
      Math.abs(buyerPercent + sellerPercent - 100) >= 1
    ) {
      return wait("BUY blocked: Buyer volume confirmation insufficient", {
        buyerVolumePercent: Number.isFinite(buyerPercent) ? buyerPercent : null,
        sellerVolumePercent: Number.isFinite(sellerPercent) ? sellerPercent : null,
        volumePressure: volume.pressure ?? "UNKNOWN"
      });
    }

    let score = Number(technical.score) || 0;
    const reasons = [];

    const rsi = Number(technical.rsi14 ?? technical.rsi);

    if (Number.isFinite(rsi)) {
      if (rsi > 50 && rsi < 70) {
        score += 1;
        reasons.push("RSI bullish");
      } else if (rsi < 50 && rsi > 30) {
        score -= 1;
        reasons.push("RSI bearish");
      }

      if (rsi >= 70) reasons.push("RSI overbought caution");
      if (rsi <= 30) reasons.push("RSI oversold caution");
    }

    const macd = indicators?.macd ?? technical.macd;
    const macdLine = Number(macd?.macdLine ?? macd?.macd);
    const signalLine = Number(macd?.signalLine);

    if (Number.isFinite(macdLine) && Number.isFinite(signalLine)) {
      if (macdLine > signalLine) {
        score += 1;
        reasons.push("MACD bullish");
      } else if (macdLine < signalLine) {
        score -= 1;
        reasons.push("MACD bearish");
      }
    }

    const structure = marketStructure ?? technical.marketStructure;

    if (structure?.status === "READY") {
      if (structure.structure === "BULLISH_BOS") {
        score += 2;
        reasons.push("Bullish Break of Structure");
      } else if (structure.structure === "BEARISH_BOS") {
        score -= 2;
        reasons.push("Bearish Break of Structure");
      }
    }

    if (volume.confirmed === true && volume.pressure === "BUYERS") {
      score += 2;
      reasons.push(`High volume: Buyers ${buyerPercent.toFixed(2)}%`);
    }

    if (openInterest?.status === "READY") {
      reasons.push("Open Interest: " + String(openInterest.trend));
    }

    if (sentiment?.status === "READY") {
      if (sentiment.sentiment === "BULLISH") score += 1;
      else if (sentiment.sentiment === "BEARISH") score -= 1;

      reasons.push("Market sentiment: " + String(sentiment.sentiment));
    }

    // Hard safety rule: bearish structure blocks BUY/LONG.
    if (structure?.status === "READY" &&
        structure.structure === "BEARISH_BOS") {
      return wait("BUY blocked: Bearish market structure detected", {
        market: mode,
        score,
        reasons,
        buyerVolumePercent: buyerPercent,
        sellerVolumePercent: sellerPercent,
        volumePressure: volume.pressure
      });
    }

    let direction = "WAIT";

    if (score >= 3) direction = "LONG";
    else if (score <= -3) direction = "SHORT";

    // Spot does not open short positions.
    if (mode === "SPOT" && direction !== "LONG") {
      return wait(
        direction === "SHORT"
          ? "Spot market cannot open SHORT positions"
          : "Signal confirmation is not strong enough",
        {
          market: mode,
          score,
          reasons,
          buyerVolumePercent: buyerPercent,
          sellerVolumePercent: sellerPercent,
          volumePressure: volume.pressure
        }
      );
    }

    if (direction === "WAIT") {
      return wait("Signal confirmation is not strong enough", {
        market: mode,
        score,
        reasons
      });
    }

    const signal = mode === "SPOT" ? "BUY" : direction;

    const entry = price;
    const zoneDistance = atrValue * 0.15;
    const riskDistance = atrValue * 1.5;

    let stopLoss;
    let tp1;
    let tp2;
    let tp3;

    if (direction === "LONG") {
      stopLoss = entry - riskDistance;
      tp1 = entry + riskDistance;
      tp2 = entry + riskDistance * 2;
      tp3 = entry + riskDistance * 3;
    } else {
      stopLoss = entry + riskDistance;
      tp1 = entry - riskDistance;
      tp2 = entry - riskDistance * 2;
      tp3 = entry - riskDistance * 3;
    }

    const round = value => Number(value.toFixed(8));

    return {
      status: "READY",
      market: mode,
      signal,
      score,

      entry: round(entry),

      entryZone: {
        low: round(entry - zoneDistance),
        high: round(entry + zoneDistance)
      },

      stopLoss: round(stopLoss),

      takeProfit: {
        tp1: round(tp1),
        tp2: round(tp2),
        tp3: round(tp3)
      },

      riskReward: {
        tp1: 1,
        tp2: 2,
        tp3: 3
      },

      buyerVolumePercent: buyerPercent,
      sellerVolumePercent: sellerPercent,
      volumePressure: volume.pressure,

      atr: round(atrValue),
      reasons,
      marketStructure: structure?.structure ?? "UNKNOWN",

      tradeExecuted: false,

      warning:
        "Demo signal only. No order placed. Validate with backtesting and paper trading."
    };
  }

};
