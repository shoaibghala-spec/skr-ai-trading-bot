
// SKR AI TRADING BOT
// Economic Calendar Module
// Secure backend required for live economic events.

const SKR_ECONOMIC_CALENDAR = {

  endpoint: "https://skr-ai-news-api.shoaibghala.workers.dev/api/economic-calendar",

  alertHours: 4,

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
        .map(event => ({
          title: event.title || "Unknown Event",
          country: event.country || "Unknown",
          impact: ["HIGH", "MEDIUM", "LOW"].includes(
            event.impact
          ) ? event.impact : "UNKNOWN",
          time: event.time || "",
          forecast: event.forecast || "N/A",
          previous: event.previous || "N/A"
        }))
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
        events
      };

    } catch (error) {
      return {
        status: "UNAVAILABLE",
        events: [],
        message:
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
