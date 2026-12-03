  
const SKR_CONTROLLER = {

  async start() {
    this.createPanel();

    document.getElementById("refresh")
      ?.addEventListener("click", () => this.refreshSignals());

    document.getElementById("timeframe")
      ?.addEventListener("change", () => this.refreshSignals());

    document.getElementById("market")
      ?.addEventListener("change", () => this.refreshSignals());

    await this.refreshSignals();
  },

  createPanel() {
    if (document.getElementById("signalPanel")) return;

    const panel = document.createElement("div");
    panel.id = "signalPanel";
    panel.className = "panel";

    const heading = document.createElement("h3");
    heading.textContent = "SKR AI Final Analysis";

    const note = document.createElement("p");
    note.textContent =
      "Technical analysis | Volume | Trend | Risk | Demo only";

    const list = document.createElement("div");
    list.id = "signalList";
    list.textContent = "Preparing analysis...";

    panel.append(heading, note, list);

    const coinPanel = document.getElementById("coins")
      ?.closest(".panel");

    if (coinPanel) coinPanel.after(panel);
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

    const symbols = SKR_WATCHLIST.getAll();

    const interval =
      document.getElementById("timeframe")?.value || "15m";

    const results = await Promise.all(
      symbols.map(async symbol => {
        try {
          const result = await SKR_CANDLES.getCandles(
            symbol, interval, 100
          );

          if (result.status !== "READY") {
            return {
              symbol,
              verdict: "WAIT",
              status: "DATA ERROR",
              reason: "Candle data unavailable"
            };
          }

          const candles = result.candles;

          const analysis = SKR_AI.analyze(candles, []);

          const volume = SKR_VOLUME_CONFIRMATION.analyze(candles);

          const trend = SKR_INDICATORS.getTrendLayers(candles);

          const risk = SKR_RISK.detectMarketDanger(candles);

          const rsi = Number(analysis.rsi);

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
            risk.status !== "READY" || risk.danger === true;

          const verdict = SKR_VERDICT_ENGINE.evaluate(
            layers,
            danger
          );

          return {
            symbol,
            signal: analysis.signal,
            verdict: verdict.verdict,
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
            reason: error.message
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
        " | Volume: " + (item.volume || "--") +
        " | EMA: " + (item.ema || "--") +
        " | MACD: " + (item.macd || "--");

      const safety = document.createElement("p");

      safety.textContent =
        "Risk: " + (item.risk || "--") +
        " | Status: " + (item.status || "--");

      const reason = document.createElement("p");
      reason.textContent =
        "Reason: " + (item.reason || "Analysis incomplete");

      row.append(heading, details, safety, reason);
      list.append(row);
    });
  }

};

window.addEventListener("load", () => {
  SKR_CONTROLLER.start();
});
