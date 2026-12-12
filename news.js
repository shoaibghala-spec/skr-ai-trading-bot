
// SKR AI TRADING BOT
// Live Crypto News Center

const SKR_NEWS = {
  endpoint: "https://skr-ai-news-api.shoaibghala.workers.dev/api/news",

  classifySentiment(text) {
    const positive = [
      "approval", "adoption", "partnership",
      "surge", "growth", "bullish", "rally",
      "gain", "recovery", "upgrade"
    ];

    const negative = [
      "hack", "ban", "lawsuit", "crash",
      "fraud", "bearish", "drop", "fall",
      "loss", "risk", "selloff"
    ];

    const content = String(text).toLowerCase();

    const good = positive.filter(
      word => content.includes(word)
    ).length;

    const bad = negative.filter(
      word => content.includes(word)
    ).length;

    if (good > bad) return "POSITIVE";
    if (bad > good) return "NEGATIVE";

    return "NEUTRAL";
  },

  async getNews() {
    try {
      const response = await fetch(this.endpoint);

      if (!response.ok) {
        throw new Error("News service unavailable");
      }

      const data = await response.json();

      if (!Array.isArray(data.articles)) {
        throw new Error("Invalid news data");
      }

      const articles = data.articles.map(article => {
        const title = article.title || "Untitled";
        const summary = article.summary || "No summary available.";

        return {
          title,
          summary,
          source: article.source || "Unknown",
          url: article.url || "",
          publishedAt: article.publishedAt || "",
          sentiment: this.classifySentiment(
            title + " " + summary
          )
        };
      });

      return {
        status: "LIVE",
        articles,
        message: articles.length
          ? "Live crypto news loaded successfully."
          : "No news articles available."
      };

    } catch (error) {
      return {
        status: "UNAVAILABLE",
        articles: [],
        message: "Live news service is temporarily unavailable."
      };
    }
  }
};
