// SKR AI TRADING BOT
// Crypto News Center
// News is loaded from a future secure backend.

const SKR_NEWS = {
  endpoint: "https://skr-ai-news-api.shoaibghala.workers.dev/api/news",

  classifySentiment(text) {
    const positive = [
      "approval", "adoption", "partnership",
      "surge", "growth", "bullish"
    ];

    const negative = [
      "hack", "ban", "lawsuit", "crash",
      "fraud", "bearish"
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

      return {
        status: "LIVE",
        articles: Array.isArray(data.articles)
          ? data.articles.map(article => ({
              title: article.title || "Untitled",
              source: article.source || "Unknown",
              url: article.url || "",
              publishedAt: article.publishedAt || "",
              sentiment: this.classifySentiment(
                article.title || ""
              )
            }))
          : []
      };
    } catch (error) {
      return {
        status: "UNAVAILABLE",
        articles: [],
        message: "Secure news backend is not connected yet."
      };
    }
  }
};
