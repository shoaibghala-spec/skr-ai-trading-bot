// SKR AI TRADING BOT
// Public API Configuration
// Never put private API keys in this file.

const SKR_API_CONFIG = {

  spot: {
    baseURL: "https://api.binance.com",
    ping: "/api/v3/ping",
    ticker: "/api/v3/ticker/24hr",
    candles: "/api/v3/klines"
  },

  futures: {
    baseURL: "https://fapi.binance.com",
    ping: "/fapi/v1/ping",
    ticker: "/fapi/v1/ticker/24hr",
    openInterest: "/fapi/v1/openInterest",
    candles: "/fapi/v1/klines"
  },

  timeout: 10000,

  demoMode: true

};
