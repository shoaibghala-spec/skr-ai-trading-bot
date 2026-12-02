// SKR AI TRADING BOT
// Combined Technical + News Analysis
// Rule-based analysis engine. Not an AI prediction guarantee.

const SKR_AI = {

  ema(values, period) {
    if (values.length < period) return null;

    const multiplier = 2 / (period + 1);
    let result = values[0];

    for (let i = 1; i < values.length; i++) {
      result =
        (values[i] * multiplier) +
        (result * (1 - multiplier));
    }

    return result;
  },

  rsi(values, period = 14) {
    if (values.length <= period) return null;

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
    const closes = candles.map(c => Number(c.close));

    if (closes.length < 30 || closes.some(v => !Number.isFinite(v))) {
      return { status: "INSUFFICIENT_DATA" };
    }

    const fastEMA = this.ema(closes, 7);
    const slowEMA = this.ema(closes, 25);
    const rsi = this.rsi(closes);

    let score = 0;

    if (fastEMA > slowEMA) score += 2;
    else score -= 2;

    if (rsi !== null && rsi > 50 && rsi < 70) score += 1;
    if (rsi !== null && rsi < 50 && rsi > 30) score -= 1;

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
      if (article.sentiment === "POSITIVE") score += 1;
      if (article.sentiment === "NEGATIVE") score -= 1;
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
        signal: "WAIT",
        reason: "Not enough market data",
        status: "INSUFFICIENT_DATA"
      };
    }

    const news = this.newsAnalysis(articles);

    const combinedScore =
      technical.score + news.score;

    let signal = "WAIT";

    if (combinedScore >= 2) signal = "BUY";
    if (combinedScore <= -2) signal = "SELL";

    return {
      status: "ANALYSIS_READY",
      signal,
      technicalScore: technical.score,
      newsScore: news.score,
      combinedScore,
      rsi: technical.rsi,
      ema7: technical.fastEMA,
      ema25: technical.slowEMA,
      articlesAnalyzed: news.articleCount,
      note: "Rule-based analysis. Verify data and risk before trading."
    };
  }
};
