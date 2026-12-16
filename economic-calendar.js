
// SKR AI TRADING BOT
// Economic Calendar Module
// Secure backend required for live economic events.

const SKR_ECONOMIC_CALENDAR = {

  endpoint:
    "https://skr-ai-news-api.shoaibghala.workers.dev/api/economic-calendar",

  alertHours: 4,

  classifyEvent(title = "") {
    const name = title.toUpperCase();

    const categories = [
      ["CORE CPI", "CORE CPI"],
      ["CPI", "CPI"],
      ["CORE PPI", "CORE PPI"],
      ["PPI", "PPI"],
      ["PCE", "PCE"],
      ["NON-FARM", "NFP"],
      ["NONFARM", "NFP"],
      ["PAYROLL", "NFP"],
      ["FOMC", "FOMC"],
      ["INTEREST RATE", "INTEREST RATE"],
      ["RATE DECISION", "INTEREST RATE"],
      ["GDP", "GDP"],
      ["RETAIL SALES", "RETAIL SALES"],
      ["UNEMPLOYMENT", "UNEMPLOYMENT"],
      ["JOBLESS", "JOBLESS CLAIMS"],
      ["PMI", "PMI"],
      ["ISM", "ISM"],
      ["CONSUMER CONFIDENCE", "CONSUMER CONFIDENCE"],
      ["DURABLE GOODS", "DURABLE GOODS"]
    ];

    for (const [keyword, category] of categories) {
      if (name.includes(keyword)) {
        return category;
      }
    }

    return "OTHER";
  },

  async getUpcomingEvents() {
    try {
      const response = await fetch(this.endpoint);

      if (!response.ok) {
        throw new Error("Economic calendar unavailable");
      }

      const data = await response.json();

      if (!Array.isArray(data.events)) {
        throw new Error("Invalid calendar data");
      }

      const events = data.events
        .map(event => {
          const title = event.title || "Unknown Event";

          return {
            title,
            category: this.classifyEvent(title),

            country: event.country || "Unknown",
            currency: event.currency || "USD",

            impact: ["HIGH", "MEDIUM", "LOW"].includes(
              String(event.impact || "").toUpperCase()
            )
              ? String(event.impact).toUpperCase()
              : "UNKNOWN",

            time: event.time || "",

            actual: event.actual ?? "N/A",
            forecast: event.forecast ?? "N/A",
            previous: event.previous ?? "N/A"
          };
        })
        .filter(event => {
          const time = new Date(event.time).getTime();

          return Number.isFinite(time) &&
            time > Date.now();
        })
        .sort((a, b) =>
          new Date(a.time) - new Date(b.time)
        );

      return {
        status: "READY",
        events,
        message: data.message || ""
      };

    } catch (error) {
      return {
        status: "UNAVAILABLE",
        events: [],
        message: error.message ||
          "Live economic calendar backend is not connected."
      };
    }
  },

  getAlert(eventTime) {
    const event = new Date(eventTime).getTime();

    if (!Number.isFinite(event)) {
      return {
        status: "INVALID_TIME",
        message: "Invalid event time"
      };
    }

    const remaining = event - Date.now();

    if (remaining <= 0) {
      return {
        status: "EVENT_PASSED",
        message: "Event time has passed"
      };
    }

    const hours = remaining / 3600000;

    if (hours <= this.alertHours) {
      return {
        status: "ALERT_WINDOW",
        message: "Important event is within 4 hours",
        remainingMinutes: Math.floor(remaining / 60000)
      };
    }

    return {
      status: "WAITING",
      message: "Event is more than 4 hours away",
      remainingHours: Number(hours.toFixed(2))
    };
  }

};
