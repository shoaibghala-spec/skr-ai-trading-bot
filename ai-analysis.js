  
// SKR AI TRADING BOT
// Combined Technical + Market Structure + News Analysis
// Rule-based engine. No profit guarantee.

const SKR_AI = {

  ema(values, period) {
    if (!Array.isArray(values) || values.length < period) {
      return null;
    }

    const multiplier = 2 / (period + 1);
    let result = values[0];

    for (let i = 1; i < values.length; i++) {
      result =
        values[i] * multiplier +
        result * (1 - multiplier);
    }

    return result;
  },

  rsi(values, period = 14) {
    if (!Array.isArray(values) || values.length <= period) {
      return null;
    }

    let gains = 0;
    let losses = 0;

    for (let i = values.length - period; i < values.length; i++) {
      const change = values[i] - values[i - 1];

      if (change > 0) gains += change;
      else losses -= change;
    }

    if (losses === 0) return 100;

    const rs = gains / losses;
    return 100 - (100 / (1 + rs));
  },

  technicalAnalysis(candles) {

    if (!Array.isArray(candles) || candles.length < 30) {
      return { status: "INSUFFICIENT_DATA" };
    }

    const closes = candles.map(c => Number(c.close));

    if (closes.some(v => !Number.isFinite(v))) {
      return { status: "INVALID_DATA" };
    }

    const fastEMA = this.ema(closes, 7);
    const slowEMA = this.ema(closes, 25);
    const rsi = this.rsi(closes, 14);

    let score = 0;

    if (fastEMA > slowEMA) score += 2;
    else if (fastEMA < slowEMA) score -= 2;

    if (rsi !== null && rsi > 50 && rsi < 70) {
      score += 1;
    }

    if (rsi !== null && rsi < 50 && rsi > 30) {
      score -= 1;
    }

    return {
      status: "READY",
      fastEMA,
      slowEMA,
      rsi,
      score
    };
  },

  newsAnalysis(articles = []) {

    let score = 0;

    articles.forEach(article => {
      if (article.sentiment === "POSITIVE") score++;
      if (article.sentiment === "NEGATIVE") score--;
    });

    return {
      score: Math.max(-5, Math.min(5, score)),
      articleCount: articles.length
    };
  },

  analyze(candles, articles = []) {

    const technical = this.technicalAnalysis(candles);

    if (technical.status !== "READY") {
      return {
        status: technical.status,
        signal: "WAIT",
        reason: "Market data is insufficient or invalid"
      };
    }

    const news = this.newsAnalysis(articles);

    // Market structure
    let structure = null;

    if (typeof SKR_MARKET_STRUCTURE !== "undefined") {
      structure = SKR_MARKET_STRUCTURE.analyze(candles);
    }

    let structureScore = 0;

    if (structure && structure.status === "READY") {

      if (structure.structure === "BULLISH_BOS") {
        structureScore = 2;
      }

      if (structure.structure === "BEARISH_BOS") {
        structureScore = -2;
      }
    }

    // MACD and ATR from indicator engine
    let indicators = null;

    if (typeof SKR_INDICATORS !== "undefined") {
      indicators = SKR_INDICATORS.calculate(candles);
    }

    let macdScore = 0;

    if (indicators && indicators.status === "READY") {

      if (indicators.macd &&
          indicators.macd.macd > indicators.macd.signalLine) {
        macdScore = 1;
      }

      if (indicators.macd &&
          indicators.macd.macd < indicators.macd.signalLine) {
        macdScore = -1;
      }
    }

    const combinedScore =
      technical.score +
      news.score +
      structureScore +
      macdScore;

    let signal = "WAIT";

    if (combinedScore >= 3) signal = "BUY";
    if (combinedScore <= -3) signal = "SELL";

    return {
      status: "ANALYSIS_READY",
      signal,

      technicalScore: technical.score,
      newsScore: news.score,
      structureScore,
      macdScore,
      combinedScore,

      rsi: technical.rsi,
      ema7: technical.fastEMA,
      ema25: technical.slowEMA,

      structure: structure
        ? structure.structure
        : "UNAVAILABLE",

      choch: structure
        ? structure.choch
        : "UNAVAILABLE",

      nearestSupport: structure
        ? structure.nearestSupport
        : null,

      nearestResistance: structure
        ? structure.nearestResistance
        : null,

      fvgs: structure ? structure.fvgs : [],
      orderBlocks: structure ? structure.orderBlocks : [],

      atr: indicators && indicators.atr14
        ? indicators.atr14
        : null,

      macd: indicators && indicators.macd
        ? indicators.macd
        : null,

      articlesAnalyzed: news.articleCount,

      note: "Rule-based analysis only. Not a guaranteed prediction."
    };
  }
};
