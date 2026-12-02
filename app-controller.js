  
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
    heading.textContent = "Technical Analysis Signals";

    const note = document.createElement("p");
    note.textContent =
      "Spot candle analysis | Rule-based signals | Demo only";

    const list = document.createElement("div");
    list.id = "signalList";
    list.textContent = "Preparing signals...";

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
        "Futures analysis will be added later.";
      return;
    }

    list.textContent = "Analyzing coins...";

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
            return { symbol, signal: "DATA ERROR" };
          }

          const analysis = SKR_AI.analyze(
            result.candles, []
          );

          const volume =
            typeof SKR_VOLUME_CONFIRMATION !== "undefined"
              ? SKR_VOLUME_CONFIRMATION.analyze(result.candles)
              : null;
const rsi = analysis.rsi;

const rsiConfirmed =
  analysis.signal === "BUY"
    ? rsi > 50 && rsi < 70
    : analysis.signal === "SELL"
      ? rsi < 50 && rsi > 30
      : false;

const confirmed =
  rsiConfirmed && volume?.confirmed === true;

return {
  symbol,
  signal: analysis.signal,
  rsi,
  volume: volume?.volume || "NOT LOADED",
  ratio: volume?.ratio,
  confirmation: confirmed ? "CONFIRMED" : "NOT CONFIRMED"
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
  "RSI " + (Number.isFinite(item.rsi)
    ? item.rsi.toFixed(1) : "--") +
  " | Vol: " + item.volume +
  (Number.isFinite(item.ratio)
    ? " (" + item.ratio + "x)" : "") +
  " | " + (item.confirmation || "NOT CONFIRMED");
        "RSI " + (Number.isFinite(item.rsi)
          ? item.rsi.toFixed(1) : "--") +
        " | Vol: " + item.volume +
        (Number.isFinite(item.ratio)
          ? " (" + item.ratio + "x)" : "");

      row.append(name, signal, details);
      list.append(row);
    });
  }

};

window.addEventListener("load", () => {
  SKR_CONTROLLER.start();
});
