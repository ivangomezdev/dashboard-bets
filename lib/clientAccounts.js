import { canonicalBooker } from "./accountReporting.js";

const VPS_BY_BOOKER = {
  ArtLine: [2, 3, 11],
  FortuneJack: [2, 14, 13, 8, 15],
  Shuffle: [2, 14, 8, 11],
  BetFury: [2, 3, 1, 14, 15],
  Kalshi: [2],
  Polymarket: [2],
  PokerStars: [2, 1, 14],
  Codere: [11, 12, 13, 2],
  Betsson: [11, 12, 13, 2],
  Jack: [2, 8, 11, 14],
  MyStake: [13, 14],
  PS3838: [2],
  Betpanda: [13, 14, 2, 8],
  Stake: [6, 9, 10, 15],
  Sportsbetio: [8, 9, 10],
  Gamdom: [1, 2, 3, 12]
};

const ADDED_FROM_BY_ACCOUNT = new Map([
  ["artline:VPS 11", "2026-12-08"],
  ["fortunejack:VPS 8", "2026-12-08"],
  ["shuffle:VPS 8", "2026-12-08"],
  ["shuffle:VPS 11", "2026-12-08"],
  ["betpanda:VPS 8", "2026-12-08"],
  ["betfury:VPS 15", "2026-12-09"],
  ["fortunejack:VPS 15", "2026-12-09"],
  ["stake:VPS 15", "2026-12-09"]
]);

const REMOVED_FROM_BY_ACCOUNT = new Map([
  ["betfury:VPS 1", "2026-12-05"],
  ["betpanda:VPS 2", "2026-12-05"],
  ["fortunejack:VPS 14", "2026-12-05"],
  ["pokerstars:VPS 2", "2026-12-05"],
  ["betsson:VPS 12", "2026-12-05"],
  ["betsson:VPS 2", "2026-12-05"],
  ["gamdom:VPS 1", "2026-12-05"]
]);

const HISTORICAL_ACCOUNTS = [
  {
    "vps": "VPS 1",
    "booker": "Melbet",
    "status": "ON",
    "balance": 76,
    "currency": "USD",
    "note": "Baneada"
  },
  {
    "vps": "VPS 1",
    "booker": "Gamdom",
    "status": "BLK",
    "balance": 0,
    "currency": "USD",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 1",
    "booker": "BetFury",
    "status": "BLK",
    "balance": 14.22,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 1",
    "booker": "1win",
    "status": "BLK",
    "balance": 0,
    "currency": "USDT",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 1",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 1",
    "booker": "PokerStars",
    "status": "BLK",
    "balance": 124.66,
    "currency": "USD",
    "note": "Baneada"
  },
  {
    "vps": "VPS 2",
    "booker": "Shuffle",
    "status": "ON",
    "balance": 3.07,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Vavada",
    "status": "OFF",
    "balance": 0,
    "currency": "USD",
    "note": "Baneada"
  },
  {
    "vps": "VPS 2",
    "booker": "888sport",
    "status": "BLK",
    "balance": 0,
    "currency": "USD",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "BetOnline",
    "status": "BLK",
    "balance": 39.82,
    "currency": "USD",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "Betway",
    "status": "ON",
    "balance": 111.31,
    "currency": "USD"
  },
  {
    "vps": "VPS 2",
    "booker": "Jackbit",
    "status": "ON",
    "balance": 54,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Gamdom",
    "status": "ON",
    "balance": 5.96,
    "currency": "USD"
  },
  {
    "vps": "VPS 2",
    "booker": "BetFury",
    "status": "BLK",
    "balance": 78.21,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "Kalshi",
    "status": "ON",
    "balance": 101.71,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Polymarket",
    "status": "ON",
    "balance": 193.59,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Jack",
    "status": "ON",
    "balance": 0,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Pinnacle",
    "status": "ON",
    "balance": 331,
    "currency": "USD"
  },
  {
    "vps": "VPS 2",
    "booker": "Sportsbetio",
    "status": "BLK",
    "balance": 109.47,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "ArtLine",
    "status": "ON",
    "balance": 229,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Cloudbet",
    "status": "ON",
    "balance": 124.58,
    "currency": "USDT"
  },
  {
    "vps": "VPS 2",
    "booker": "Betdex",
    "status": "BLK",
    "balance": 119.99,
    "currency": "USD",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "BC.Game",
    "status": "BLK",
    "balance": 125.73,
    "currency": "USD",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "PokerStars",
    "status": "ON",
    "balance": 724,
    "currency": "USD"
  },
  {
    "vps": "VPS 3",
    "booker": "Melbet",
    "status": "OFF",
    "balance": 0,
    "currency": "USDT",
    "note": "Baneada"
  },
  {
    "vps": "VPS 3",
    "booker": "Gamdom",
    "status": "BLK",
    "balance": 104.02,
    "currency": "USD",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 3",
    "booker": "BetFury",
    "status": "BLK",
    "balance": 158.08,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 3",
    "booker": "1win",
    "status": "ON",
    "balance": 101.67,
    "currency": "USDT"
  },
  {
    "vps": "VPS 3",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 4",
    "booker": "1xBit",
    "status": "BLK",
    "balance": 0,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 4",
    "booker": "SXBET",
    "status": "PRE MARKET",
    "balance": 0,
    "currency": "USDT"
  },
  {
    "vps": "VPS 4",
    "booker": "Gamdom",
    "status": "BLK",
    "balance": 229.29,
    "currency": "USD",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 4",
    "booker": "BetFury",
    "balance": null,
    "currency": "USD",
    "status": "ON",
    "note": "Activa; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 4",
    "booker": "1win",
    "status": "BLK",
    "balance": 102.13,
    "currency": "USDT",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 4",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 4",
    "booker": "ArtLine",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 4",
    "booker": "BC.Game",
    "status": "ON",
    "balance": 72.23,
    "currency": "USD"
  },
  {
    "vps": "VPS 5",
    "booker": "Gamdom",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 5",
    "booker": "BetFury",
    "status": "BLK",
    "balance": 130,
    "currency": "USDT",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 5",
    "booker": "1win",
    "status": "ON",
    "balance": 832,
    "currency": "USDT"
  },
  {
    "vps": "VPS 5",
    "booker": "Jack",
    "status": "BLK",
    "balance": 0,
    "currency": "USDT.ERC20",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 5",
    "booker": "Sportsbetio",
    "status": "ON",
    "balance": 100,
    "currency": "USDT"
  },
  {
    "vps": "VPS 5",
    "booker": "Stake",
    "status": "ON",
    "balance": 123.84,
    "currency": "USDT"
  },
  {
    "vps": "VPS 5",
    "booker": "BC.Game",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 6",
    "booker": "Gamdom",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 6",
    "booker": "BetFury",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 6",
    "booker": "1win",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 6",
    "booker": "Jack",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada"
  },
  {
    "vps": "VPS 6",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 6",
    "booker": "Stake",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 7",
    "booker": "Gamdom",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 7",
    "booker": "BetFury",
    "balance": null,
    "currency": "USD",
    "status": "ON",
    "note": "Activa; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 7",
    "booker": "Jack",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 7",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 7",
    "booker": "Stake",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 8",
    "booker": "Gamdom",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 8",
    "booker": "BetFury",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 8",
    "booker": "Jack",
    "balance": null,
    "currency": "USD",
    "status": "ON"
  },
  {
    "vps": "VPS 8",
    "booker": "Sportsbetio",
    "balance": null,
    "currency": "USD",
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "Rainbet",
    "currency": "USD",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "Betpanda",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 3",
    "booker": "ArtLine",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 5",
    "booker": "1xBet",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 9",
    "booker": "Stake",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 9",
    "booker": "BC.Game",
    "currency": "USD",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 9",
    "booker": "Sportsbetio",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 9",
    "booker": "BetFury",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Activa; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 10",
    "booker": "Stake",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 10",
    "booker": "BC.Game",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 11",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 25/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 2",
    "booker": "FortuneJack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en apuestas hasta el 26/09/2026; disponibilidad confirmada por el usuario; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 3",
    "booker": "Rainbet",
    "currency": "USDT",
    "balance": null,
    "status": "OFF",
    "note": "Historial reasignado a VPS 2 por el usuario; cuenta inactiva."
  },
  {
    "vps": "VPS 10",
    "booker": "BetFury",
    "currency": "USDT",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 10",
    "booker": "Rainbet",
    "currency": "USDT",
    "balance": null,
    "status": "OFF",
    "note": "Historial reasignado a VPS 2 por el usuario; cuenta inactiva."
  },
  {
    "vps": "VPS 11",
    "booker": "BetFury",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Activa; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 12",
    "booker": "BetFury",
    "currency": "USD",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 3",
    "booker": "Betpanda",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 30/09/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 12",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 11",
    "booker": "Stake",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 01/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 10",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 01/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 12",
    "booker": "Stake",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 02/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 10",
    "booker": "Gamdom",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 04/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 12",
    "booker": "BC.Game",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 04/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 9",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 04/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 12",
    "booker": "Gamdom",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 06/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 10",
    "booker": "Pinnacle",
    "currency": "MXN",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 06/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 1",
    "booker": "Betpanda",
    "currency": "USD",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 2",
    "booker": "MyStake",
    "currency": "USD",
    "balance": null,
    "status": "BLK",
    "note": "Bloqueada; confirmado por el usuario el 18/10/2026."
  },
  {
    "vps": "VPS 12",
    "booker": "Betpanda",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 11/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 12",
    "booker": "MyStake",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en la replica del 13/10/2026 registrada en el dashboard local; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 8",
    "booker": "Pinnacle",
    "currency": "MXN",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 18/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 11",
    "booker": "Gamdom",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 18/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 1",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 20/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "Jack",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 21/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "BetFury",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 21/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "MyStake",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 21/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "Betpanda",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 21/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "Gamdom",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 22/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 13",
    "booker": "PokerStars",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 23/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 8",
    "booker": "Rainbet",
    "currency": "USD",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en los cierres del 24/10/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 2",
    "booker": "Codere",
    "currency": "USDT",
    "balance": null,
    "status": "ON",
    "note": "Cuenta identificada en las replicas manuales del 06/11/2026; saldo pendiente de confirmar."
  },
  {
    "vps": "VPS 14",
    "booker": "Codere",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 15",
    "booker": "Codere",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 14",
    "booker": "Betsson",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 15",
    "booker": "Betsson",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 12",
    "booker": "PokerStars",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 15",
    "booker": "PokerStars",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 12",
    "booker": "Sportsbetio",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 13",
    "booker": "Sportsbetio",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  },
  {
    "vps": "VPS 14",
    "booker": "Sportsbetio",
    "currency": "MXN",
    "balance": null,
    "status": "NO DISPONIBLE",
    "note": "Cuenta registrada en las apuestas manuales del 22/11/2026."
  }
];

function accountKey(booker, vps) {
  return `${canonicalBooker(booker)}:${vps}`;
}

const accounts = new Map(HISTORICAL_ACCOUNTS.map((account) => [
  accountKey(account.booker, account.vps),
  { ...account, status: account.status === "ON" ? "NO DISPONIBLE" : account.status }
]));

for (const [booker, numbers] of Object.entries(VPS_BY_BOOKER)) {
  for (const number of numbers) {
    const vps = `VPS ${number}`;
    const key = accountKey(booker, vps);
    const removedFrom = REMOVED_FROM_BY_ACCOUNT.get(key);
    const addedFrom = ADDED_FROM_BY_ACCOUNT.get(key);
    accounts.set(key, {
      balance: null,
      ...accounts.get(key),
      booker,
      vps,
      status: removedFrom ? "NO DISPONIBLE" : "ON",
      ...(removedFrom ? { removedFrom } : {}),
      ...(addedFrom ? { addedFrom } : {})
    });
  }
}

export const CLIENT_ACCOUNTS = Array.from(accounts.values(), (account) => ({
  ...account,
  id: `${account.vps}-${account.booker}`.toLowerCase().replace(/[^a-z0-9]+/g, "-")
}));

export const ACTIVE_CLIENT_COUNT = CLIENT_ACCOUNTS.filter(
  (account) => account.status === "ON"
).length;
