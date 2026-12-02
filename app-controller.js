 
// SKR AI TRADING BOT
// Spot Technical Signal Dashboard
// Rule-based signals only. No real trades.

const SKR_CONTROLLER = {

  async start() {
    this.createPanel();
    await this.refreshSignals();

    document.getElementById("refresh")
      ?.addEventListener("click", () => this.refreshSignals());

    document.getElementById("timeframe")
      ?.addEventListener("change", () => this.refreshSignals());

    document.getElementById("market")
      ?.addEventListener("change", () => this.refreshSignals());
  },

  createPanel() {
    if (document.getElementById("signalPanel")) return;

    const panel = document.createElement("div");
    panel.id = "signalPanel";
    panel.className = "panel";

    const heading = document.createElement("h3");
    heading.textContent = "Technical Analysis Signals";

    const note = document.createElement("p");
    note.className = "small";
    note.textContent =
      "Spot candle analysis | Rule-based signals | Demo only";

    const list = document.createElement("div");
    list.id = "signalList";
    list.textContent = "Preparing signals...";

    panel.append(heading, note, list);

    const coinPanel = document.getElementById("coins")
      ?.closest(".panel");

    if (coinPanel) {
      coinPanel.after(panel);
    }
  },

  async refreshSignals() {
    const list = document.getElementById("signalList");
    if (!list) return;

    if (document.getElementById("market").value === "futures") {
      list.textContent =
        "Futures candle analysis will be added in the next step.";
      return;
    }

    list.textContent = "Analyzing 21 coins...";

    const symbols = SKR_WATCHLIST.getAll();
    const interval =
      document.getElementById("timeframe").value;

    const results = await Promise.all(
      symbols.map(async symbol => {
        try {
          const result = await SKR_CANDLES.getCandles(
            symbol, interval, 100
          );

          if (result.status !== "READY") {
            return { symbol, signal: "DATA ERROR" };
          }

          const analysis = SKR_AI.analyze(
            result.candles, []
          );

          return {
            symbol,
            signal: analysis.signal,
            rsi: analysis.rsi,
            score: analysis.technicalScore
          };

        } catch (error) {
          return { symbol, signal: "ERROR" };
        }
      })
    );

    list.replaceChildren();

    results.forEach(item => {
      const row = document.createElement("div");
      row.className = "coin";

      const name = document.createElement("span");
      name.textContent = item.symbol;

      const signal = document.createElement("strong");
      signal.textContent = item.signal;

      signal.style.color =
        item.signal === "BUY" ? "#00e5a0" :
        item.signal === "SELL" ? "#ff657a" :
        "#ffd166";

      const details = document.createElement("span");
      details.textContent =
        Number.isFinite(item.rsi)
          ? "RSI " + item.rsi.toFixed(1)
          : "--";

      row.append(name, signal, details);
      list.append(row);
    });
  }

};

if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    SKR_CONTROLLER.start();
  });
}
