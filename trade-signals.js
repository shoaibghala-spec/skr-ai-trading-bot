 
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
    market = "FUTURES"
  }) {

    const wait = reason => ({
      status: "WAIT",
      signal: "WAIT",
      reason,
      tradeExecuted: false
    });

    const mode = String(market).toUpperCase();

    if (!["SPOT", "FUTURES"].includes(mode)) {
      return wait("Invalid market type");
    }

    // Required data validation
    if (
      !technical ||
      technical.status !== "READY" ||
      !volume ||
      volume.status !== "READY"
    ) {
      return wait("Required market data is missing");
    }

    const price = Number(
      currentPrice ??
      technical.price ??
      indicators?.price
    );

    if (!Number.isFinite(price) || price <= 0) {
      return wait("Valid current price is required");
    }

    const atrValue = Number(
      atr ??
      technical.atr14 ??
      indicators?.atr14
    );

    if (!Number.isFinite(atrValue) || atrValue <= 0) {
      return wait("Valid ATR data is required");
    }

    let score = Number(technical.score) || 0;
    const reasons = [];

    // RSI confirmation
    const rsi = Number(
      technical.rsi14 ?? technical.rsi
    );

    if (Number.isFinite(rsi)) {
      if (rsi > 50 && rsi < 70) {
        score += 1;
        reasons.push("RSI bullish");
      } else if (rsi < 50 && rsi > 30) {
        score -= 1;
        reasons.push("RSI bearish");
      }

      if (rsi >= 70) {
        reasons.push("RSI overbought caution");
      }

      if (rsi <= 30) {
        reasons.push("RSI oversold caution");
      }
    }

    // MACD: supports both property formats
    const macd = indicators?.macd ??
      technical.macd;

    const macdLine = Number(
      macd?.macdLine ?? macd?.macd
    );

    const signalLine = Number(macd?.signalLine);

    if (
      Number.isFinite(macdLine) &&
      Number.isFinite(signalLine)
    ) {
      if (macdLine > signalLine) {
        score += 1;
        reasons.push("MACD bullish");
      } else if (macdLine < signalLine) {
        score -= 1;
        reasons.push("MACD bearish");
      }
    }

    // Market structure
    const structure =
      marketStructure ??
      technical.marketStructure;

    if (structure?.status === "READY") {
      if (structure.structure === "BULLISH_BOS") {
        score += 2;
        reasons.push("Bullish Break of Structure");
      } else if (structure.structure === "BEARISH_BOS") {
        score -= 2;
        reasons.push("Bearish Break of Structure");
      }
    }

    // Buyer / Seller volume pressure
    const buyerPercent = Number(volume.buyerVolumePercent);
    const sellerPercent = Number(volume.sellerVolumePercent);

    if (
      Number.isFinite(buyerPercent) &&
      Number.isFinite(sellerPercent) &&
      buyerPercent >= 0 &&
      sellerPercent >= 0 &&
      Math.abs(buyerPercent + sellerPercent - 100) < 1
    ) {
      if (
        volume.confirmed === true &&
        volume.pressure === "BUYERS" &&
        buyerPercent >= 55
      ) {
        score += 2;
        reasons.push(
          `High volume: Buyers ${buyerPercent}%`
        );
      } else if (
        volume.confirmed === true &&
        volume.pressure === "SELLERS" &&
        sellerPercent >= 55
      ) {
        score -= 2;
        reasons.push(
          `High volume: Sellers ${sellerPercent}%`
        );
      } else {
        reasons.push(
          `Volume pressure: Buyers ${buyerPercent}%, Sellers ${sellerPercent}%`
        );
      }
    } else {
      reasons.push("Buyer/Seller volume unavailable");
    }

    // Open Interest context
    if (openInterest?.status === "READY") {
      reasons.push(
        "Open Interest: " + String(openInterest.trend)
      );
    }

    // Market sentiment
    if (sentiment?.status === "READY") {
      if (sentiment.sentiment === "BULLISH") {
        score += 1;
      } else if (sentiment.sentiment === "BEARISH") {
        score -= 1;
      }

      reasons.push(
        "Market sentiment: " + String(sentiment.sentiment)
      );
    }

    // Determine signal
    let signal = "WAIT";

    if (score >= 3) {
      signal = "LONG";
    } else if (score <= -3) {
      signal = "SHORT";
    }

    // Spot does not support opening SHORT positions
    if (mode === "SPOT" && signal === "SHORT") {
      return {
        status: "READY",
        signal: "WAIT",
        score,
        reasons,
        tradeExecuted: false,
        reason: "Spot market cannot open SHORT positions"
      };
    }

    if (signal === "WAIT") {
      return {
        status: "READY",
        signal: "WAIT",
        score,
        reasons,
        tradeExecuted: false,
        reason: "Signal confirmation is not strong enough"
      };
    }

    // Entry Zone
    const entry = price;
    const zoneDistance = atrValue * 0.15;

    // Stop Loss and Targets
    const riskDistance = atrValue * 1.5;

    let stopLoss;
    let tp1;
    let tp2;
    let tp3;

    if (signal === "LONG") {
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

    const round = value =>
      Number(value.toFixed(8));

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

      buyerVolumePercent: Number.isFinite(buyerPercent)
        ? buyerPercent
        : null,

      sellerVolumePercent: Number.isFinite(sellerPercent)
        ? sellerPercent
        : null,

      volumePressure: volume.pressure ?? "UNKNOWN",

      atr: round(atrValue),
      reasons,

      marketStructure: structure?.structure ?? "UNKNOWN",

      tradeExecuted: false,

      warning:
        "Demo signal only. No order placed. Validate with backtesting and paper trading."
    };
  }

};
