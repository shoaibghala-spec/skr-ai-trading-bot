
const SKR_CONTROLLER = {

  async start() {
    if (this.started) return;
    this.started = true;

    this.createPanel();
    this.createNewsPanel();

    document.getElementById("refresh")
      ?.addEventListener("click", async () => {
        await Promise.allSettled([
          this.refreshSignals(),
          this.refreshNews()
        ]);
      });

    document.getElementById("timeframe")
      ?.addEventListener("change", () => this.refreshSignals());

    document.getElementById("market")
      ?.addEventListener("change", () => this.refreshSignals());

    await Promise.allSettled([
      this.refreshSignals(),
      this.refreshNews()
    ]);
  },

  createPanel() {
    if (document.getElementById("signalPanel")) return;

    const existingList = document.getElementById("signalList");

    const panel = existingList?.closest(".panel") ||
      document.createElement("div");

    panel.id = "signalPanel";
    panel.className = "panel";

    let heading = panel.querySelector("h3");

    if (!heading) {
      heading = document.createElement("h3");
      panel.prepend(heading);
    }

    heading.textContent = "SKR AI Final Analysis";

    const note = document.createElement("p");
    note.textContent =
      "Technical analysis | Volume | Trend | Risk | Demo only";

    const newsList = document.createElement("div");
    newsList.id = "liveNewsList";
    newsList.textContent = "Loading live crypto news...";

    let list = existingList;

    if (!list) {
      list = document.createElement("div");
      list.id = "signalList";
      list.textContent = "Preparing analysis...";
    }

    panel.append(note, newsList, list);

    if (!panel.isConnected) {
      const coinPanel = document.getElementById("coins")
        ?.closest(".panel");

      if (coinPanel) coinPanel.after(panel);
      else document.body.append(panel);
    }
  },

  createNewsPanel() {
    if (document.getElementById("economicNewsPanel")) return;

    const panel = document.createElement("div");
    panel.id = "economicNewsPanel";
    panel.className = "panel";

    const heading = document.createElement("h3");
    heading.textContent = "SKR AI News & Economic Calendar";

    const note = document.createElement("p");
    note.textContent =
      "Upcoming events | 4-hour alerts | Market risk information";

    const list = document.createElement("div");
    list.id = "economicNewsList";
    list.textContent = "Loading economic calendar...";

    panel.append(heading, note, list);

    const signalPanel = document.getElementById("signalPanel");

    if (signalPanel) signalPanel.after(panel);
    else document.body.append(panel);
  },

  async refreshNews() {
    const newsList = document.getElementById("liveNewsList");

    if (newsList) {
      newsList.textContent = "Loading live crypto news...";

      try {
        if (typeof SKR_NEWS === "undefined") {
          newsList.textContent = "News module not loaded.";
        } else {
          const newsResult = await SKR_NEWS.getNews();
          const articles = Array.isArray(newsResult.articles)
            ? newsResult.articles
            : [];

          newsList.replaceChildren();

          if (newsResult.status !== "LIVE") {
            newsList.textContent =
              newsResult.message || "News unavailable.";
          } else if (!articles.length) {
            newsList.textContent = "No news available.";
          } else {
            if (typeof SKR_EARLY_WARNING !== "undefined") {
              const counts = {
                POSITIVE: 0,
                NEGATIVE: 0,
                NEUTRAL: 0
              };

              articles.forEach(article => {
                if (counts[article.sentiment] !== undefined) {
                  counts[article.sentiment]++;
                }
              });

              let newsSentiment = "NEUTRAL";

              if (counts.NEGATIVE > counts.POSITIVE) {
                newsSentiment = "NEGATIVE";
              } else if (counts.POSITIVE > counts.NEGATIVE) {
                newsSentiment = "POSITIVE";
              }

              const analysis = SKR_EARLY_WARNING.analyze({
                newsSentiment
              });

              const warningBox = document.createElement("div");
              warningBox.className = "coin";
              warningBox.style.padding = "12px";
              warningBox.style.marginBottom = "12px";

              const warningTitle = document.createElement("strong");
              warningTitle.textContent =
                "SKR AI NEWS: " + analysis.status;

              const warningMessage = document.createElement("p");
              warningMessage.textContent = analysis.message;

              const newsCount = document.createElement("p");
              newsCount.textContent =
                "Positive: " + counts.POSITIVE +
                " | Negative: " + counts.NEGATIVE +
                " | Neutral: " + counts.NEUTRAL;

              warningBox.append(
                warningTitle,
                warningMessage,
                newsCount
              );

              newsList.append(warningBox);
            }

            articles.forEach(article => {
              const row = document.createElement("div");
              row.className = "coin";
              row.style.display = "block";
              row.style.padding = "12px 3px";

              const title = document.createElement("strong");
              title.textContent = article.title || "Untitled news";

              const summary = document.createElement("p");
              summary.textContent = article.summary || "";

              const details = document.createElement("p");
              details.textContent =
                (article.source || "Unknown source") + " | " +
                (article.publishedAt || "Date unavailable") +
                " | Sentiment: " +
                (article.sentiment || "NEUTRAL");

              row.append(title, summary, details);

              if (
                article.url &&
                article.url.startsWith("https://")
              ) {
                const link = document.createElement("a");
                link.href = article.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Read Full News";
                row.append(link);
              }

              newsList.append(row);
            });
          }
        }
      } catch (error) {
        newsList.textContent =
          "News loading error: " + error.message;
      }
    }

    const list = document.getElementById("economicNewsList");
    if (!list) return;

    try {
      if (typeof SKR_ECONOMIC_CALENDAR === "undefined") {
        list.textContent = "Economic calendar module not loaded.";
        return;
      }

      list.textContent = "Checking upcoming events...";

      const result =
        await SKR_ECONOMIC_CALENDAR.getUpcomingEvents();

      list.replaceChildren();

      if (result.status !== "READY") {
        list.textContent =
          "Economic calendar unavailable. Live provider may not be configured.";
        return;
      }

      if (!Array.isArray(result.events) || !result.events.length) {
        list.textContent = "No upcoming events available.";
        return;
      }

      result.events.forEach(event => {
        const row = document.createElement("div");
        row.className = "coin";
        row.style.display = "block";
        row.style.padding = "12px 3px";

        const title = document.createElement("strong");
        title.textContent = event.title || "Untitled event";

        const impact = document.createElement("p");
        impact.textContent =
          "Country: " + (event.country || "--") +
          " | Impact: " + (event.impact || "--");

        const eventTime = new Date(event.time);

        const time = document.createElement("p");
        time.textContent =
          "Event time: " +
          (Number.isNaN(eventTime.getTime())
            ? "Time unavailable"
            : eventTime.toLocaleString());

        const alertText = document.createElement("p");

        if (!Number.isNaN(eventTime.getTime())) {
          const alert =
            SKR_ECONOMIC_CALENDAR.getAlert(event.time);

          if (alert.status === "ALERT_WINDOW") {
            alertText.textContent =
              "4-HOUR ALERT: Important event approaching. " +
              alert.remainingMinutes + " minutes remaining.";
            alertText.style.color = "#ffd166";
          } else {
            const remaining =
              eventTime.getTime() - Date.now();

            const hours = Math.floor(remaining / 3600000);
            const minutes = Math.floor(
              (remaining % 3600000) / 60000
            );

            alertText.textContent =
              remaining < 0
                ? "Event time has passed."
                : "Countdown: " + hours + "h " +
                  minutes + "m remaining";
          }
        } else {
          alertText.textContent = "Countdown unavailable.";
        }

        const forecast = document.createElement("p");
        forecast.textContent =
          "Forecast: " + (event.forecast || "--") +
          " | Previous: " + (event.previous || "--");

        row.append(title, impact, time, alertText, forecast);
        list.append(row);
      });

    } catch (error) {
      list.textContent =
        "Economic calendar error: " + error.message;
    }
  },

  async refreshSignals() {
    const list = document.getElementById("signalList");
    if (!list) return;

    if (document.getElementById("market")?.value === "futures") {
      list.textContent =
        "Futures analysis will be added in a later update.";
      return;
    }

    list.textContent = "Analyzing market...";

    try {
      if (
        typeof SKR_WATCHLIST === "undefined" ||
        typeof SKR_CANDLES === "undefined" ||
        typeof SKR_AI === "undefined" ||
        typeof SKR_VOLUME_CONFIRMATION === "undefined" ||
        typeof SKR_INDICATORS === "undefined" ||
        typeof SKR_RISK === "undefined" ||
        typeof SKR_VERDICT_ENGINE === "undefined"
      ) {
        list.textContent =
          "Required analysis module is missing. Check script loading.";
        return;
      }

     await SKR_WATCHLIST.load();
const symbols = SKR_WATCHLIST.getAll();

      if (!Array.isArray(symbols) || !symbols.length) {
        list.textContent = "No coins found in watchlist.";
        return;
      }

      const interval =
        document.getElementById("timeframe")?.value || "15m";

      const results = await Promise.all(
        symbols.map(async symbol => {
          try {
            const result = await SKR_CANDLES.getCandles(
              symbol, interval, 100
            );

            if (
              result.status !== "READY" ||
              !Array.isArray(result.candles)
            ) {
              return {
                symbol,
                verdict: "WAIT",
                status: "DATA ERROR",
                reason: "Candle data unavailable",
                warnings: []
              };
            }

            const candles = result.candles;
            const analysis = SKR_AI.analyze(candles, []);
            const volume =
              SKR_VOLUME_CONFIRMATION.analyze(candles);
            const trend =
              SKR_INDICATORS.getTrendLayers(candles);

            const rsi = Number(analysis.rsi);

            const technicalConfirmed =
              ["BUY", "SELL"].includes(analysis.signal) &&
              trend.ema === analysis.signal &&
              trend.macd === analysis.signal;

            const dataReady =
              candles.length >= 50 &&
              Number.isFinite(rsi) &&
              volume.status === "READY";

            const risk =
              SKR_RISK.detectMarketDanger(candles);

            const warnings = [];

            if (Number.isFinite(rsi) && rsi >= 75) {
              warnings.push("HIGH RSI WARNING");
            }

            if (
              volume.status === "READY" &&
              volume.confirmed === false
            ) {
              warnings.push("LOW VOLUME WARNING");
            }

            const rsiLayer =
              analysis.signal === "BUY" &&
              rsi > 50 && rsi < 70
                ? "BUY"
                : analysis.signal === "SELL" &&
                  rsi < 50 && rsi > 30
                  ? "SELL"
                  : Number.isFinite(rsi)
                    ? "NEUTRAL"
                    : "UNKNOWN";

            const volumeLayer =
              volume.status === "READY"
                ? volume.confirmed
                  ? analysis.signal
                  : "NEUTRAL"
                : "UNKNOWN";

            const validLayer = value =>
              ["BUY", "SELL", "NEUTRAL"].includes(value)
                ? value
                : "UNKNOWN";

            const layers = [
              rsiLayer,
              validLayer(volumeLayer),
              validLayer(trend.ema),
              validLayer(trend.macd),
              "UNKNOWN",
              "UNKNOWN",
              "UNKNOWN",
              "UNKNOWN"
            ];

            const danger =
              risk.status !== "READY" ||
              risk.danger === true;

            if (danger) {
              warnings.push("MARKET RISK WARNING");
            }

            const verdict = SKR_VERDICT_ENGINE.evaluate(
              layers,
              danger
            );

            let earlyWarningStatus = "WAIT";

            if (typeof SKR_EARLY_WARNING !== "undefined") {
              const earlyWarning = SKR_EARLY_WARNING.analyze({
                newsSentiment: "NEUTRAL",
                priceChange: null,
                volumeConfirmed:
                  volume.status === "READY"
                    ? volume.confirmed
                    : null,
                technicalConfirmed,
                dataReady,
                openInterestConfirmed: false,
                openInterestRisk: false
              });

              earlyWarningStatus = earlyWarning.status;
            }

            return {
              symbol,
              signal: analysis.signal,
              verdict: verdict.verdict,
              earlyWarning: earlyWarningStatus,
              warnings,
              status: verdict.status,
              reason: danger
                ? risk.reason
                : verdict.reason,
              rsi,
              volume: volume.volume,
              ratio: volume.ratio,
              ema: trend.ema,
              macd: trend.macd,
              risk: danger ? "DANGER" : "NORMAL",
              buy: verdict.buy,
              sell: verdict.sell
            };

          } catch (error) {
            return {
              symbol,
              verdict: "WAIT",
              status: "ERROR",
              reason: error.message,
              warnings: []
            };
          }
        })
      );

      list.replaceChildren();

      results.forEach(item => {
        const row = document.createElement("div");
        row.className = "coin";
        row.style.display = "block";
        row.style.padding = "12px 3px";

        const heading = document.createElement("strong");
        heading.textContent =
          item.symbol + " | " + (item.verdict || "WAIT");

        heading.style.color =
          item.verdict === "BUY" ? "#00e5a0" :
          item.verdict === "SELL" ? "#ff657a" :
          "#ffd166";

        const details = document.createElement("p");

        details.textContent =
          "RSI: " + (
            Number.isFinite(item.rsi)
              ? item.rsi.toFixed(1)
              : "--"
          ) +
          " | Volume: " + (item.volume ?? "--") +
          " | EMA: " + (item.ema || "--") +
          " | MACD: " + (item.macd || "--");

        const early = document.createElement("p");

        early.textContent =
          "SKR AI EARLY WARNING: " +
          (item.earlyWarning || "WAIT");

        early.style.fontWeight = "bold";

        early.style.color =
          item.earlyWarning === "RISK_WARNING"
            ? "#ff657a"
            : item.earlyWarning === "POSITIVE_CLEARANCE"
              ? "#00e5a0"
              : "#ffd166";

        const warningText = document.createElement("p");
        const itemWarnings = Array.isArray(item.warnings)
          ? item.warnings
          : [];

        warningText.textContent =
          itemWarnings.length > 0
            ? "WARNINGS: " + itemWarnings.join(" | ")
            : "WARNINGS: None";

        warningText.style.color =
          itemWarnings.length > 0
            ? "#ff657a"
            : "#00e5a0";

        const safety = document.createElement("p");

        safety.textContent =
          "Risk: " + (item.risk || "--") +
          " | Status: " + (item.status || "--");

        const reason = document.createElement("p");
        reason.textContent =
          "Reason: " + (item.reason || "Analysis incomplete");

        row.append(
          heading,
          details,
          early,
          warningText,
          safety,
          reason
        );

        list.append(row);
      });

    } catch (error) {
      list.textContent =
        "Signal analysis error: " + error.message;
    }
  }
};

window.addEventListener("load", () => {
  SKR_CONTROLLER.start();
});
