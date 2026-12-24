 
// SKR AI TRADING BOT
// Integrated Demo Trading Controller
// No real Binance orders are executed.

const SKR_CONTROLLER = {

  started: false,
  openedSignalKeys: new Set(),

  async start() {
    if (this.started) return;
    this.started = true;

this.createPanel();
       // SKR BOT EMERGENCY PAUSE
    let pausePanel = document.getElementById("skrBotControls");

    if (!pausePanel) {
      pausePanel = document.createElement("div");
      pausePanel.id = "skrBotControls";
      pausePanel.className = "panel";

      const pauseButton = document.createElement("button");
      pauseButton.id = "skrPauseButton";
      pauseButton.textContent = "PAUSE BOT";

      pauseButton.addEventListener("click", () => {
        SKR_DEMO_POSITION_MANAGER.autoEntryEnabled = false;
        pauseButton.textContent = "BOT PAUSED";
        pauseButton.disabled = true;
      });

      pausePanel.append(pauseButton);
      document.body.prepend(pausePanel);
    }
this.refreshWalletPanel();
this.refreshOpenPositionsPanel();
this.createPerformancePanel();
this.refreshPerformancePanel();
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

  refreshWalletPanel() {
    if (typeof SKR_PORTFOLIO === "undefined") return;

    const summary = SKR_PORTFOLIO.getSummary();

    const balance = document.getElementById("walletBalance");
    const invested = document.getElementById("walletInvested");
    const reserve = document.getElementById("walletReserve");
    const positions = document.getElementById("walletPositions");
    const pnl = document.getElementById("walletPnL");

    if (balance) {
      balance.textContent = "$" + summary.availableBalance.toFixed(2);
    }

    if (invested) {
      invested.textContent = "$" + summary.invested.toFixed(2);
    }

    if (reserve) {
      reserve.textContent =
        "$" + SKR_PORTFOLIO.reserveBalance.toFixed(2);
    }

    if (positions) {
      positions.textContent = String(summary.openPositions);
    }

    const closedPnL = SKR_PORTFOLIO.history.reduce(
      (total, item) => total + (Number(item.demoPnL) || 0),
      0
    );

    const openPartialPnL =
      typeof SKR_DEMO_POSITION_MANAGER !== "undefined"
        ? SKR_DEMO_POSITION_MANAGER.getOpenPositions().reduce(
            (total, item) =>
              total + (Number(item.realizedDemoPnL) || 0),
            0
          )
        : 0;

    if (pnl) {
      pnl.textContent =
        "$" + (closedPnL + openPartialPnL).toFixed(2);
    }
  },

  refreshOpenPositionsPanel() {
    if (typeof SKR_DEMO_POSITION_MANAGER === "undefined") return;

    const walletBalance = document.getElementById("walletBalance");
    const walletPanel = walletBalance?.closest(".panel");

    let panel = document.getElementById("openPositionsPanel");

    if (!panel) {
      panel = document.createElement("div");
      panel.id = "openPositionsPanel";
      panel.className = "panel";
    }

    // Place Open Positions immediately after Demo Wallet.
    if (walletPanel) {
      walletPanel.after(panel);
    } else {
      const signalPanel = document.getElementById("signalPanel");

      if (signalPanel) {
        signalPanel.before(panel);
      } else if (!panel.isConnected) {
        document.body.append(panel);
      }
    }

    panel.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "SKR AI OPEN DEMO POSITIONS";
    panel.append(heading);

    const positions = SKR_DEMO_POSITION_MANAGER.getOpenPositions();

    const count = document.createElement("p");
    count.textContent = "Open Positions: " + positions.length;
    panel.append(count);

    if (!positions.length) {
      const empty = document.createElement("p");
      empty.textContent = "No open demo positions.";
      panel.append(empty);
      return;
    }

    positions.forEach(position => {
      const card = document.createElement("div");
      card.className = "coin";
      card.style.display = "block";
      card.style.padding = "12px";
      card.style.marginBottom = "10px";

      const title = document.createElement("strong");
      title.textContent = position.symbol + " | OPEN";
      title.style.color = "#00e5a0";

      const entry = document.createElement("p");
      entry.textContent = "Entry: " + position.entry;

      const invested = document.createElement("p");
      invested.textContent =
        "Invested: $" +
        (Number(position.invested) || 0).toFixed(2);

      const stop = document.createElement("p");
      stop.textContent = "Stop Loss: " + position.stopLoss;

      const targets = document.createElement("p");
      targets.textContent =
        "TP1: " + position.tp1 +
        " | TP2: " + position.tp2 +
        " | TP3: " + position.tp3;

      const quantity = document.createElement("p");
      quantity.textContent =
        "Remaining Quantity: " + position.remainingQuantity;

      const pnl = document.createElement("p");
      pnl.textContent =
        "Realized Demo P&L: $" +
        (Number(position.realizedDemoPnL) || 0).toFixed(4);

      card.append(
        title,
        entry,
        invested,
        stop,
        targets,
        quantity,
        pnl
      );

      panel.append(card);
    });
  },

  createPerformancePanel() {
    let panel = document.getElementById("performancePanel");

    if (!panel) {
      panel = document.createElement("div");
      panel.id = "performancePanel";
      panel.className = "panel";
    }

    const openPanel = document.getElementById("openPositionsPanel");

    if (openPanel) {
      openPanel.after(panel);
    } else {
      const wallet = document.getElementById("walletBalance");
      const walletPanel = wallet?.closest(".panel");

      if (walletPanel) walletPanel.after(panel);
      else document.body.append(panel);
    }

    this.refreshPerformancePanel();
  },

  refreshPerformancePanel() {
    const panel = document.getElementById("performancePanel");

    if (!panel) return;

    panel.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "SKR AI TRADING PERFORMANCE";
    panel.append(heading);

    if (typeof SKR_TRADE_JOURNAL === "undefined") {
      const message = document.createElement("p");
      message.textContent = "Trade Journal not loaded.";
      panel.append(message);
      return;
    }

    const summary = SKR_TRADE_JOURNAL.getSummary();
    const trades = SKR_TRADE_JOURNAL.getAll();

    const addStat = (label, value) => {
      const row = document.createElement("p");
      row.textContent = label + ": " + value;
      panel.append(row);
    };

    addStat("Total Closed Trades", summary.totalTrades);
    addStat("Profitable Trades", summary.profitableTrades);
    addStat("Losing Trades", summary.losingTrades);
    addStat("Breakeven Trades", summary.breakevenTrades);
    addStat("Total Profit", "$" + summary.totalProfit.toFixed(4));
    addStat("Total Loss", "$" + summary.totalLoss.toFixed(4));

    const net = document.createElement("p");
    net.textContent = "Net P&L: $" + summary.netPnL.toFixed(4);
    net.style.color = summary.netPnL >= 0 ? "#00e5a0" : "#ff6464";
    panel.append(net);

    addStat("Win Rate", summary.winRate + "%");

    const divider = document.createElement("hr");
    panel.append(divider);

    const recentHeading = document.createElement("h4");
    recentHeading.textContent = "RECENT CLOSED TRADES";
    panel.append(recentHeading);

    if (!trades.length) {
      const empty = document.createElement("p");
      empty.textContent = "No completed trades recorded yet.";
      panel.append(empty);
      return;
    }

    trades.slice(0, 10).forEach(trade => {
      const row = document.createElement("div");
      row.className = "coin";
      row.style.display = "block";
      row.style.padding = "10px";

      const title = document.createElement("strong");
      title.textContent =
        trade.symbol + " | " +
        (trade.pnl > 0 ? "PROFIT" : trade.pnl < 0 ? "LOSS" : "BREAKEVEN");

      title.style.color =
        trade.pnl > 0 ? "#00e5a0" :
        trade.pnl < 0 ? "#ff6464" : "#ffd166";

      const result = document.createElement("p");
      result.textContent =
        "P&L: $" + Number(trade.pnl).toFixed(4);

      const details = document.createElement("p");
      details.textContent =
        "Entry: " + trade.entryPrice +
        " | Exit: " + trade.exitPrice;

      const reason = document.createElement("p");
      reason.textContent = "Close Reason: " + trade.exitReason;

      const date = document.createElement("p");
      date.textContent =
        "Closed: " +
        new Date(trade.closedAt).toLocaleString();

      row.append(title, result, details, reason, date);
      panel.append(row);
    });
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
      "Technical Analysis | Market Structure | Risk | Demo Only";

    const newsList = document.createElement("div");
    newsList.id = "liveNewsList";
    newsList.textContent = "Loading crypto news...";

    let list = existingList;

    if (!list) {
      list = document.createElement("div");
      list.id = "signalList";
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
      "Crypto news | Economic events | Market risk information";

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
      newsList.textContent = "Loading crypto news...";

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

              const title = document.createElement("strong");
              title.textContent = "SKR AI NEWS: " + analysis.status;

              const message = document.createElement("p");
              message.textContent = analysis.message || "";

              const count = document.createElement("p");
              count.textContent =
                "Positive: " + counts.POSITIVE +
                " | Negative: " + counts.NEGATIVE +
                " | Neutral: " + counts.NEUTRAL;

              warningBox.append(title, message, count);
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
                (article.source || "Unknown source") +
                " | " +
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
        newsList.textContent = "News error: " + error.message;
      }
    }

    const list = document.getElementById("economicNewsList");
    if (!list) return;

    try {
      if (typeof SKR_ECONOMIC_CALENDAR === "undefined") {
        list.textContent = "Economic calendar module not loaded.";
        return;
      }

      list.textContent = "Checking economic events...";

      const result =
        await SKR_ECONOMIC_CALENDAR.getUpcomingEvents();

      list.replaceChildren();

      if (result.status !== "READY") {
        list.textContent =
          result.message || "Economic calendar provider unavailable.";
        return;
      }

      if (!Array.isArray(result.events) || !result.events.length) {
        list.textContent =
          "No economic events available. Live provider may not be configured.";
        return;
      }

      result.events.forEach(event => {
        const row = document.createElement("div");
        row.className = "coin";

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

        row.append(title, impact, time);

        if (!Number.isNaN(eventTime.getTime())) {
          const alertText = document.createElement("p");
          const alert = SKR_ECONOMIC_CALENDAR.getAlert(event.time);

          if (alert.status === "ALERT_WINDOW") {
            alertText.textContent =
              "4-HOUR ALERT: " +
              alert.remainingMinutes +
              " minutes remaining.";
          } else {
            alertText.textContent =
              eventTime.getTime() < Date.now()
                ? "Event time has passed."
                : "Upcoming event.";
          }

          row.append(alertText);
        }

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

    const market =
      document.getElementById("market")?.value || "spot";

    if (market === "futures") {
      list.textContent =
        "Futures analysis is not integrated yet. Please use Spot Demo mode.";
      return;
    }

    list.textContent = "Analyzing Spot market...";

    try {
      if (
        typeof SKR_WATCHLIST === "undefined" ||
        typeof SKR_CANDLES === "undefined" ||
        typeof SKR_AI === "undefined" ||
        typeof SKR_VOLUME_CONFIRMATION === "undefined" ||
        typeof SKR_INDICATORS === "undefined" ||
        typeof SKR_MARKET_STRUCTURE === "undefined" ||
        typeof SKR_TRADE_SIGNALS === "undefined" ||
        typeof SKR_RISK === "undefined" ||
        typeof SKR_DEMO_POSITION_MANAGER === "undefined"
      ) {
        list.textContent =
          "One or more required modules are not loaded.";
        return;
      }

      await SKR_WATCHLIST.load();

      const symbols = SKR_WATCHLIST.getAll();

      if (!Array.isArray(symbols) || !symbols.length) {
        list.textContent = "No coins found.";
        return;
      }

      const interval =
        document.getElementById("timeframe")?.value || "15m";

      list.textContent =
        "Analyzing " + symbols.length + " coins...";
      if (!SKR_DEMO_POSITION_MANAGER.autoEntryEnabled) {
        list.textContent =
          "BOT PAUSED - New Demo Trades are disabled.";

        this.refreshWalletPanel();
        this.refreshOpenPositionsPanel();
        this.refreshPerformancePanel();

        return;
      }
      const results = [];

      for (let i = 0; i < symbols.length; i += 8) {
        const batch = symbols.slice(i, i + 8);

        const batchResults = await Promise.all(
          batch.map(async symbol => {
            try {
              const result = await SKR_CANDLES.getCandles(
                symbol,
                interval,
                100
              );

              if (
                result.status !== "READY" ||
                !Array.isArray(result.candles) ||
                result.candles.length < 31
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: "Insufficient candle data",
                  status: "DATA ERROR"
                };
              }

              const candles = result.candles.slice(0, -1);

              if (candles.length < 30) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: "Insufficient completed candles",
                  status: "DATA ERROR"
                };
              }

              const lastCandle = candles[candles.length - 1];
              const currentPrice = Number(lastCandle.close);

              const analysis = SKR_AI.analyze(candles, []);

              if (
                analysis.status !== "ANALYSIS_READY" ||
                !Number.isFinite(currentPrice) ||
                currentPrice <= 0
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: "Technical analysis incomplete",
                  status: "WAIT"
                };
              }

              const indicators =
                SKR_INDICATORS.calculate(candles);

              if (
                !indicators ||
                indicators.status !== "READY" ||
                !Number.isFinite(Number(indicators.atr14)) ||
                Number(indicators.atr14) <= 0
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: "ATR or indicator data unavailable",
                  status: "WAIT"
                };
              }

              const structure =
                SKR_MARKET_STRUCTURE.analyze(candles);

              // Update existing Demo position first.
              const hadOpenPosition =
                SKR_DEMO_POSITION_MANAGER
                  .getOpenPositions()
                  .some(p => p.symbol === symbol);

              let positionUpdate = null;

              if (hadOpenPosition) {
                positionUpdate =
                  SKR_DEMO_POSITION_MANAGER.update(
                    symbol,
                    currentPrice,
                    analysis.rsi,
                    analysis.ema7,
                    analysis.ema25,
                    structure,
                    indicators.atr14
                  );
              }

              const volume =
                SKR_VOLUME_CONFIRMATION.analyze(candles);

              if (!volume || volume.status !== "READY") {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: "Volume data unavailable",
                  status: "WAIT",
                  positionUpdate
                };
              }

              const buyerPercent =
                Number(volume.buyerVolumePercent);

              if (
                volume.confirmed !== true ||
                volume.pressure !== "BUYERS" ||
                !Number.isFinite(buyerPercent) ||
                buyerPercent < 55
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason:
                    "BUY blocked: Buyer volume confirmation is insufficient",
                  status: "WAIT",
                  positionUpdate
                };
              }

              const risk =
                SKR_RISK.detectMarketDanger(candles);

              if (
                !risk ||
                risk.status !== "READY" ||
                risk.danger === true
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason: risk?.reason || "Market risk detected",
                  status: "RISK WARNING",
                  positionUpdate
                };
              }

              let emaScore = 0;

              if (analysis.ema7 > analysis.ema25) {
                emaScore = 2;
              } else if (analysis.ema7 < analysis.ema25) {
                emaScore = -2;
              }

              const technical = {
                status: "READY",
                score: emaScore,
                rsi14: analysis.rsi,
                price: currentPrice
              };

              const trade = SKR_TRADE_SIGNALS.generate({
                technical,
                volume,
                openInterest: null,
                sentiment: null,
                marketStructure: structure,
                indicators,
                currentPrice,
                atr: indicators.atr14,
                market: "SPOT"
              });

              if (
                !trade ||
                trade.status !== "READY" ||
                !["BUY", "WAIT"].includes(trade.signal)
              ) {
                return {
                  symbol,
                  signal: "WAIT",
                  reason:
                    trade?.reason ||
                    "Signal confirmation insufficient",
                  status: "WAIT",
                  score: trade?.score ?? "--",
                  positionUpdate
                };
              }

              let demoPositionStatus = "NO_NEW_POSITION";

              // Open one Demo position for a new BUY setup.
              if (trade.signal === "BUY" && !hadOpenPosition) {
                const signalKey = [
                  symbol,
                  interval,
                  trade.entry,
                  trade.stopLoss,
                  trade.takeProfit?.tp1
                ].join("|");

                if (!this.openedSignalKeys.has(signalKey)) {
                  const opened =
                    SKR_DEMO_POSITION_MANAGER.open({
                      ...trade,
                      symbol,
                      quantity: 1
                    });

                  demoPositionStatus = opened.status;

                  if (opened.status === "OPEN") {
                    this.openedSignalKeys.add(signalKey);
                  } else {
                    demoPositionStatus =
                      opened.message || opened.status;
                  }
                } else {
                  demoPositionStatus = "SIGNAL_ALREADY_PROCESSED";
                }
              } else if (hadOpenPosition) {
                demoPositionStatus = "POSITION_ALREADY_OPEN";
              }

              return {
                symbol,
                signal: trade.signal,
                status: "DEMO SIGNAL",
                score: trade.score,
                reason: trade.reason,
                entry: trade.entry,
                entryZone: trade.entryZone,
                stopLoss: trade.stopLoss,
                takeProfit: trade.takeProfit,
                riskReward: trade.riskReward,
                rsi: analysis.rsi,
                atr: trade.atr,
                structure: trade.marketStructure,
                reasons: trade.reasons,
                buyerVolumePercent: trade.buyerVolumePercent,
                sellerVolumePercent: trade.sellerVolumePercent,
                volumePressure: trade.volumePressure,
                demoPositionStatus,
                positionUpdate,
                tradeExecuted: false
              };

            } catch (error) {
              return {
                symbol,
                signal: "WAIT",
                reason: error.message,
                status: "ERROR"
              };
            }
          })
        );

        results.push(...batchResults);
      }

      this.refreshWalletPanel();
      this.refreshOpenPositionsPanel();

      list.replaceChildren();

      const summary = document.createElement("p");

      const buyCount =
        results.filter(x => x.signal === "BUY").length;

      const waitCount =
        results.filter(x => x.signal === "WAIT").length;

      summary.textContent =
        "BUY: " + buyCount +
        " | WAIT: " + waitCount +
        " | Total: " + results.length;

      list.append(summary);

      results.forEach(item => {
        const row = document.createElement("div");
        row.className = "coin";
        row.style.display = "block";
        row.style.padding = "12px";
        row.style.marginBottom = "10px";

        const heading = document.createElement("strong");
        heading.textContent = item.symbol + " | " + item.signal;

        heading.style.color =
          item.signal === "BUY" ? "#00e5a0" : "#ffd166";

        row.append(heading);

        const status = document.createElement("p");
        status.textContent =
          "Status: " + (item.status || "WAIT") +
          " | Score: " + (item.score ?? "--");

        row.append(status);

        if (item.signal === "BUY") {
          const entry = document.createElement("p");
          entry.textContent =
            "Entry: " + item.entry +
            " | Zone: " +
            item.entryZone.low + " - " +
            item.entryZone.high;

          const stop = document.createElement("p");
          stop.textContent = "Stop Loss: " + item.stopLoss;

          const targets = document.createElement("p");
          targets.textContent =
            "TP1: " + item.takeProfit.tp1 +
            " | TP2: " + item.takeProfit.tp2 +
            " | TP3: " + item.takeProfit.tp3;

          const rr = document.createElement("p");
          rr.textContent =
            "Risk/Reward: 1:" +
            item.riskReward.tp1 +
            " | 1:" +
            item.riskReward.tp2 +
            " | 1:" +
            item.riskReward.tp3;

          const details = document.createElement("p");
          details.textContent =
            "RSI: " +
            (Number.isFinite(item.rsi)
              ? item.rsi.toFixed(2)
              : "--") +
            " | ATR: " + item.atr +
            " | Structure: " + item.structure;

          const volumeDetails = document.createElement("p");
          volumeDetails.textContent =
            "Buyer Volume: " +
            (item.buyerVolumePercent ?? "--") +
            "% | Seller Volume: " +
            (item.sellerVolumePercent ?? "--") +
            "% | Pressure: " +
            (item.volumePressure || "UNKNOWN");

          const reasons = document.createElement("p");
          reasons.textContent =
            "Confirmation: " +
            (Array.isArray(item.reasons)
              ? item.reasons.join(" | ")
              : "Not available");

          const demoStatus = document.createElement("p");
          demoStatus.textContent =
            "Demo Position: " +
            (item.demoPositionStatus || "Not opened");

          row.append(
            entry,
            stop,
            targets,
            rr,
            details,
            volumeDetails,
            reasons,
            demoStatus
          );
        } else {
          const reason = document.createElement("p");
          reason.textContent =
            "Reason: " + (item.reason || "No confirmed setup");

          row.append(reason);
        }

        if (item.positionUpdate) {
          const positionInfo = document.createElement("p");
          positionInfo.textContent =
            "Position update: " + item.positionUpdate.status;

          if (item.positionUpdate.position) {
            positionInfo.textContent +=
              " | Demo PnL: " +
              item.positionUpdate.position.realizedDemoPnL;
          }

          row.append(positionInfo);
        }

        const demo = document.createElement("p");
        demo.textContent =
          "DEMO ONLY — No Binance order has been placed.";
        demo.style.color = "#ffd166";

        row.append(demo);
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
