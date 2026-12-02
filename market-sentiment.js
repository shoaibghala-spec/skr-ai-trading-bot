// SKR AI TRADING BOT
// Overall Market Sentiment Analysis

const SKR_SENTIMENT = {

  analyze(markets) {
    if (!Array.isArray(markets) || markets.length === 0) {
      return { status: "INSUFFICIENT_DATA" };
    }

    let bullish = 0;
    let bearish = 0;
    let neutral = 0;
    let totalChange = 0;
    let validCount = 0;

    markets.forEach(coin => {
      const change = Number(coin.change24h);
      const volume = Number(coin.quoteVolume);

      if (!Number.isFinite(change)) return;

      validCount++;
      totalChange += change;

      if (change > 0) bullish++;
      else if (change < 0) bearish++;
      else neutral++;

      // Volume is reported for later market-strength analysis.
      if (!Number.isFinite(volume)) {
        coin.volumeDataAvailable = false;
      }
    });

    if (validCount === 0) {
      return { status: "INVALID_DATA" };
    }

    const averageChange = totalChange / validCount;

    let sentiment = "NEUTRAL";

    if (bullish > bearish && averageChange > 0) {
      sentiment = "BULLISH";
    } else if (bearish > bullish && averageChange < 0) {
      sentiment = "BEARISH";
    }

    return {
      status: "READY",
      sentiment,
      bullishCoins: bullish,
      bearishCoins: bearish,
      neutralCoins: neutral,
      averageChange24h: averageChange,
      coinsAnalyzed: validCount
    };
  }

};
