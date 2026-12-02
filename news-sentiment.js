// SKR AI TRADING BOT
// News Sentiment Analysis
// Basic keyword analysis, not financial advice.

const SKR_NEWS_SENTIMENT = {

  positiveWords: [
    "approval", "adoption", "partnership",
    "growth", "bullish", "surge", "upgrade",
    "launch", "profit", "突破"
  ],

  negativeWords: [
    "hack", "scam", "lawsuit", "ban",
    "crash", "bearish", "decline",
    "exploit", "bankruptcy", "liquidation"
  ],

  analyze(articles = []) {

    if (!Array.isArray(articles)) {
      return { status: "INVALID_DATA" };
    }

    let positive = 0;
    let negative = 0;
    let neutral = 0;

    const results = articles.map(article => {

      const text = String(
        article.title || article.headline || ""
      ).toLowerCase();

      let score = 0;

      this.positiveWords.forEach(word => {
        if (text.includes(word)) score++;
      });

      this.negativeWords.forEach(word => {
        if (text.includes(word)) score--;
      });

      let sentiment = "NEUTRAL";

      if (score > 0) {
        sentiment = "POSITIVE";
        positive++;
      } else if (score < 0) {
        sentiment = "NEGATIVE";
        negative++;
      } else {
        neutral++;
      }

      return {
        title: article.title || article.headline || "",
        sentiment,
        score
      };
    });

    return {
      status: "READY",
      positive,
      negative,
      neutral,
      total: articles.length,
      results
    };
  }

};
