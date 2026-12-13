import fs from "fs/promises";
import path from "path";
import { mxnToUsd } from "./format.js";

const DEFAULT_FILE_PATH = path.join(process.cwd(), "closed_arbs.jsonl");
const DEFAULT_TIMEZONE = "America/Cancun";
const CONFIRMED_DAILY_TOTALS_USD = new Map([
  ["2026-12-09", 96.91]
]);
const CONFIRMED_DAILY_PROFITS_USD = new Map([
  ["2026-11-08", 97.22],
  ["2026-11-10", 82.3],
  ["2026-11-11", 71.98],
  ["2026-11-12", 77.81],
  ["2026-11-13", 84],
  ["2026-11-14", 81],
  ["2026-11-16", 73],
  ["2026-11-29", 121],
  ["2026-11-30", 88.94],
  ["2026-12-01", 0]
]);
const DASHBOARD_DATE_OVERRIDES = new Map([
  ["1796258540061-c52ptn", "2026-12-03"], // Colocadas el 02/12 y cerradas el 03/12.
  ["1796259985644-dcfyx2", "2026-12-03"],
  ["1796260959188-1xjj3j", "2026-12-03"],
  ["exec:4ad92d44-6e60-4e4c-a301-4c6c3e9d90cf", "2026-11-29"], // Colocadas el 28/11 y cerradas el 29/11.
  ["exec:c791c512-cd36-44c9-86b6-b123aea0ea24", "2026-11-29"],
  ["exec:d9a8a4aa-cd76-4742-9787-cb1fe3852e5e", "2026-11-24"], // Colocadas el 23/11 y cerradas el 24/11.
  ["exec:92357314-ba2f-42ca-80cc-cbb2f5745669", "2026-11-24"],
  ["exec:02486f81-2df1-4760-9874-ea138f126e1a", "2026-11-23"], // Colocada el 22/11 y cerrada el 23/11.
  ["1795309515475-hzvgbc", "2026-11-22"], // Colocada el 21/11 y cerrada el 22/11.
  ["1795230488597-s2zyyy", "2026-11-21"], // Creadas el 20/11 y cerradas el 21/11.
  ["1795230999945-0319d7", "2026-11-21"],
  ["1795045383957-gpedk9", "2026-11-19"], // Creadas el 18/11 y cerradas el 19/11.
  ["1795045419106-vvaxyh", "2026-11-19"],
  ["1795045765904-5b6c5y", "2026-11-19"],
  ["1794705995360-oyf79u", "2026-11-15"], // Creadas el 14/11 y cerradas el 15/11.
  ["1794706049640-agxes7", "2026-11-15"],
  ["1794706213250-f3mewa", "2026-11-15"],
  ["1794278055049-dg7cg0", "2026-11-10"], // Creada el 09/11 y cerrada el 10/11.
  ["1794278055771-rrivq4", "2026-11-10"], // Creada el 09/11 y cerrada el 10/11.
  ["1794278056459-7ua7yh", "2026-11-10"], // Creada el 09/11 y cerrada el 10/11.
  ["1793833133325-q66f2h", "2026-11-05"], // Creada el 04/11 y cerrada el 05/11.
  ["1793672622604-glumym", "2026-11-03"], // Creada el 02/11 y cerrada el 03/11.
  ["1793583118318-mu77z6", "2026-11-02"], // Creadas el 01/11 y cerradas el 02/11.
  ["1793583141735-t7tgd6", "2026-11-02"],
  ["1793484686107-mwc0gd", "2026-11-01"], // Fecha de cierre corregida en el dashboard local; evita duplicar el registro del 31/10.
  ["1793239460046-esmg0x", "2026-10-29"], // Creada el 28/10 y cerrada el 29/10 en el dashboard local.
  ["1793151262335-r2zkem", "2026-10-28"], // Cierres del 28/10 creados la noche anterior.
  ["1793151474690-hrn0nq", "2026-10-28"],
  ["1793151622049-riq5nz", "2026-10-28"],
  ["1793151862954-aujr3q", "2026-10-28"],
  ["1792889196242-raaxtf", "2026-10-25"], // Creada el 24/10 y cerrada el 25/10 en el dashboard local.
  ["1792715693352-kim0u3", "2026-10-23"], // Creada el 22/10 y cerrada el 23/10 en el dashboard local.
  ["1792639327377-zw7wji", "2026-10-22"], // Creada el 21/10 y cerrada el 22/10 en el dashboard local.
  ["1790813240093-0mtcd8", "2026-10-01"], // Cierre confirmado en el dashboard local.
  ["1790813843296-mh6xj9", "2026-10-01"], // Cierre confirmado en el dashboard local.
  ["1790547044216-tu2qi3", "2026-09-28"], // Cierre confirmado en el dashboard local.
  ["1790551059342-rq6jq3", "2026-09-28"], // Cierre confirmado en el dashboard local.
  ["1790557086975-48bsyo", "2026-09-28"], // Cierre confirmado en el dashboard local.
  ["1790470232610-mly289", "2026-09-27"], // Cierre confirmado en el dashboard local.
  ["1790194385615-dzwz9f", "2026-09-26"], // Cierre confirmado en el dashboard local.
  // Cierres del 24/09 incluidos en el total confirmado del dashboard local.
  ["1790195018498-8kov5n", "2026-09-24"],
  ["1790195319840-k4o7uy", "2026-09-24"],
  ["1788395417536-mfpohm", "2026-09-02"],
  ["1788399356692-iuajmn", "2026-09-02"],
  ["1788480599116-ecbjjt", "2026-09-03"]
]);
const RESULT_OVERRIDES = new Map([
  [
    "1786116401305-ynmn1l",
    {
      profitMxn: 33.92,
      profitUsd: 1.97,
      payoutMxn: 3719.11,
      reason: "ajuste de balance confirmado: no se contabiliza como perdida real"
    }
  ],
  [
    "1786292041554-36nnr7",
    {
      profitMxn: 527,
      profitUsd: 31,
      payoutMxn: 2499.69,
      reason: "ganancia real de 31 USD confirmada por el usuario"
    }
  ],
  [
    "1786403548631-1ajoss",
    {
      profitMxn: 74.12,
      profitUsd: 4.36,
      payoutMxn: 1696.91,
      reason: "ganancia real de 4.36 USD confirmada por el usuario"
    }
  ],
  [
    "1786291717593-a7ss56",
    {
      profitMxn: 74.06,
      profitUsd: 4.14,
      payoutMxn: 464.83,
      reason: "ajuste de cierre para reconciliar el balance diario confirmado de 10 USD"
    }
  ],
  [
    "1786386539647-orte4u",
    {
      profitMxn: 489.39,
      profitUsd: 28.73,
      payoutMxn: 4032.61,
      reason: "ajuste de cierre para reconciliar el balance diario confirmado de 25 USD"
    }
  ],
  [
    "1786565453513-yp8i1c",
    {
      profitMxn: 35,
      profitUsd: 2.06,
      payoutMxn: 1924.37,
      reason: "ganancia real aproximada de 35 MXN confirmada por el usuario"
    }
  ],
  [
    "1786560678941-voowpc",
    {
      profitMxn: 35,
      profitUsd: 2.06,
      payoutMxn: 3898.77,
      reason: "ganancia real aproximada de 35 MXN confirmada por el usuario"
    }
  ],
  [
    "1786645433271-pvcpkg",
    {
      profitMxn: 278.12,
      profitUsd: 15.87,
      payoutMxn: 1131.14,
      reason: "ganancia en BetOnline VPS2 y balance diario confirmados por el usuario"
    }
  ],
  [
    "1786643256371-urc461",
    {
      totalStakeMxn: 893.2,
      profitMxn: -893.2,
      profitUsd: -51.9,
      payoutMxn: 0,
      reason: "perdida de Sportsbetio por el stake real de 51.90 USDT confirmada por el usuario"
    }
  ],
  [
    "1786848578493-bqbahf",
    {
      profitMxn: 65.33,
      profitUsd: 3.9,
      payoutMxn: 4001.97,
      reason: "ajuste para reconciliar la ganancia diaria confirmada de 58 USD"
    }
  ],
  [
    "1786899631497-ygg454",
    {
      profitMxn: -1088,
      profitUsd: -64,
      payoutMxn: 2376.72,
      reason: "perdida real de 64 USD y fallback de Polymarket confirmados por el usuario"
    }
  ],
  [
    "1786896028270-w49za4",
    {
      profitMxn: 85,
      profitUsd: 5,
      payoutMxn: 4484.02,
      reason: "ganancia real de 5 USD en 1xBet VPS5 confirmada por el usuario"
    }
  ],
  [
    "1787173971050-l2v8bs",
    {
      profitMxn: 34,
      profitUsd: 2,
      payoutMxn: 3720.98,
      reason: "ganancia real de 2 USD confirmada por el usuario"
    }
  ],
  [
    "1787183066367-34fnw4",
    {
      profitMxn: 25.5,
      profitUsd: 1.5,
      payoutMxn: 3522.93,
      reason: "ganancia real de 1.50 USD confirmada por el usuario"
    }
  ],
  [
    "1787195058856-f2g0eo",
    {
      profitMxn: 34,
      profitUsd: 2,
      payoutMxn: 4130.98,
      reason: "ganancia real de 2 USD confirmada por el usuario"
    }
  ],
  [
    "1787366054312-hp6wd1",
    {
      totalStakeMxn: 2753.6,
      profitMxn: -1961.94,
      profitUsd: -114,
      payoutMxn: 791.66,
      reason: "Polymarket no se coloco por error de implementacion del socket; perdida real de 114 USD en BetFury VPS2"
    }
  ],
  [
    "1787915232909-arw86v",
    {
      totalStakeMxn: 0,
      profitMxn: 0,
      profitUsd: 0,
      payoutMxn: 0,
      reason: "Apuesta no realizada; resultado corregido a 0 por confirmacion del usuario"
    }
  ],
  [
    "1787957731901-9tcgt7",
    {
      profitMxn: 0,
      profitUsd: 0,
      payoutMxn: 1863.29,
      reason: "Void confirmado por el usuario; ganancia y perdida 0"
    }
  ],
  [
    "1787957868028-w9dtdn",
    {
      profitMxn: 0,
      profitUsd: 0,
      payoutMxn: 1471.92,
      reason: "Void confirmado por el usuario; ganancia y perdida 0"
    }
  ],
  [
    "1787959408536-wbabae",
    {
      totalStakeMxn: 0,
      profitMxn: 0,
      profitUsd: 0,
      payoutMxn: 0,
      reason: "Apuesta no realizada; resultado corregido a 0 por confirmacion del usuario"
    }
  ],
  [
    "1787948272823-rsxwd0",
    {
      profitMxn: -92.81,
      profitUsd: -5.47,
      payoutMxn: 1502.06,
      reason: "Perdida corregida a 5.47 USD para conciliar la ganancia diaria confirmada de 24.00 USD"
    }
  ],
  [
    "1788051937752-leo1vi",
    {
      totalStakeMxn: 3386.27,
      profitMxn: -1932.3,
      profitUsd: -114,
      payoutMxn: 1453.97,
      reason: "verificacion periodica cada 3 minutos"
    }
  ],
  [
    "1788032042075-d0911n",
    {
      totalStakeMxn: 872.25,
      profitMxn: -559.35,
      profitUsd: -33,
      payoutMxn: 312.9,
      reason: "verificacion periodica cada 3 minutos"
    }
  ],
  [
    "1796493301775-h0vyq8",
    {
      profitMxn: 0,
      profitUsd: 0,
      reason: "Resultado neto de 0 MXN confirmado por el usuario."
    }
  ],
  [
    "1796573889667-cdztwd",
    {
      profitMxn: 44,
      profitUsd: 2.23,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796586684883-3baacw",
    {
      profitMxn: 75,
      profitUsd: 3.79,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796654573140-mawwco",
    {
      profitMxn: 31,
      profitUsd: 1.57,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796668110806-0pdjhc",
    {
      profitMxn: -36.85,
      profitUsd: -1.86,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796840152254-g56kla",
    {
      profitMxn: 4.6,
      profitUsd: 0.23,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796848525860-xv443s",
    {
      profitMxn: 0,
      profitUsd: 0,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796935835854-tu44xq",
    {
      profitMxn: 0,
      profitUsd: 0,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796937064912-m8kicy",
    {
      profitMxn: 43,
      profitUsd: 2.17,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1796925287160-melwap",
    {
      profitMxn: -140,
      profitUsd: -7.08,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1797012224802-mv7h87",
    {
      profitMxn: 57.3,
      profitUsd: 2.88,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1797012279959-pu2vm6",
    {
      profitMxn: 100,
      profitUsd: 5.02,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1797017981606-myeqr7",
    {
      profitMxn: 33,
      profitUsd: 1.66,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1797097031797-hs4oil",
    {
      profitMxn: 36.33,
      profitUsd: 1.83,
      payoutMxn: 3825.50,
      reason: "Resultado corregido en el registro local."
    }
  ],
  [
    "1797107287022-uv21i4",
    {
      profitMxn: 56,
      profitUsd: 2.82,
      payoutMxn: 1999.65,
      reason: "Importe corregido en el registro local sin cambio de ganador."
    }
  ]
]);

const LEG_CORRECTIONS = new Map([
  [
    "1786643256371-urc461",
    {
      winningLegIndex: 1,
      overrides: [{ legIndex: 0, outcome: "lost", status: "LOST" }],
      additions: [
        {
          index: 1,
          booker: "BetOnline",
          vps: "VPS 2",
          currency: "USD",
          outcome: "won",
          status: "WON"
        }
      ],
      reason: "contraparte ganadora en BetOnline VPS2 confirmada por el usuario"
    }
  ],
  [
    "1786645433271-pvcpkg",
    {
      winningLegIndex: 0,
      overrides: [
        {
          legIndex: 0,
          booker: "BetOnline",
          vps: "VPS 2",
          currency: "USD",
          stake: 51.55,
          outcome: "won",
          status: "WON"
        }
      ],
      reason: "leg ganadora en BetOnline VPS2 confirmada por el usuario"
    }
  ],
  [
    "successful:1786841799126:artline:31990:4ae1a037-4a84-475b-9ee2-c6f52667ee46:1xbet:85715407269:83cd456c-195c-46a8-aca0-1523245c5846",
    {
      winningLegIndex: 1,
      overrides: [
        { legIndex: 0, vps: "VPS 3" },
        { legIndex: 1, vps: "VPS 5" }
      ],
      reason: "VPS recuperados del cierre ArtLine VPS3 + 1xBet VPS5"
    }
  ],
  [
    "1786899631497-ygg454",
    {
      winningLegIndex: 1,
      overrides: [
        { legIndex: 1, booker: "Polymarket (fallback)", vps: "VPS 2" }
      ],
      reason: "leg ganadora identificada como fallback de Polymarket VPS2"
    }
  ],
  [
    "successful:1786890104182:1win:302364010:44c3d38a-ef1d-4ec0-81d5-206eac09dc2a:1xbet:85741181913:a72021a6-563e-43a2-827f-ff7343dd8a83",
    {
      overrides: [
        { legIndex: 0, vps: "VPS 3" },
        { legIndex: 1, vps: "VPS 5" }
      ],
      reason: "VPS recuperados del cierre 1win VPS3 + 1xBet VPS5"
    }
  ],
  [
    "1787195058856-f2g0eo",
    {
      winningLegIndex: 0,
      overrides: [
        { legIndex: 1, outcome: "lost", status: "LOST" }
      ],
      reason: "Pinnacle VPS2 gano y Gamdom VPS4 perdio, confirmado por el usuario"
    }
  ],
  [
    "1787366054312-hp6wd1",
    {
      winningLegIndex: -1,
      overrides: [
        {
          legIndex: 0,
          stake: 0,
          selection: "NO COLOCADA - Over 1.5",
          outcome: "not_placed",
          status: "NOT_PLACED"
        }
      ],
      reason: "Polymarket no se coloco por error de implementacion del socket"
    }
  ],
  [
    "1787776412812-h1olbk",
    {
      overrides: [
        { legIndex: 0, vps: "VPS 3" },
        { legIndex: 1, vps: "VPS 3" }
      ],
      reason: "VPS recuperados para totalizar Gamdom VPS3 + 1win VPS3"
    }
  ],
  [
    "1787915232909-arw86v",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, stake: 0, outcome: "not_placed", status: "NOT_PLACED" },
        { legIndex: 1, stake: 0, outcome: "not_placed", status: "NOT_PLACED" }
      ],
      reason: "Ninguna pierna fue colocada"
    }
  ],
  [
    "1787957731901-9tcgt7",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, outcome: "void", status: "VOID" },
        { legIndex: 1, outcome: "void", status: "VOID" }
      ],
      reason: "Ambas piernas void"
    }
  ],
  [
    "1787957868028-w9dtdn",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, outcome: "void", status: "VOID" },
        { legIndex: 1, outcome: "void", status: "VOID" }
      ],
      reason: "Ambas piernas void"
    }
  ],
  [
    "1787959408536-wbabae",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, stake: 0, outcome: "not_placed", status: "NOT_PLACED" },
        { legIndex: 1, stake: 0, outcome: "not_placed", status: "NOT_PLACED" }
      ],
      reason: "Ninguna pierna fue colocada"
    }
  ],
  [
    "1788051937752-leo1vi",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, stake: 85.78, currency: "USD", odds: 2.3523, outcome: "void", status: "USER_CONFIRMED_PUSH" },
        { legIndex: 1, stake: 114, currency: "USDT", outcome: "lost", status: "USER_CONFIRMED_LOST" }
      ],
      reason: "verificacion periodica cada 3 minutos"
    }
  ],
  [
    "1788032042075-d0911n",
    {
      winningLegIndex: -1,
      overrides: [
        { legIndex: 0, stake: 18.46, currency: "USD", odds: 2.8964, outcome: "void", status: "USER_CONFIRMED_PUSH" },
        { legIndex: 1, stake: 33, currency: "USDT", outcome: "lost", status: "USER_CONFIRMED_LOST" }
      ],
      reason: "verificacion periodica cada 3 minutos"
    }
  ],
  [
    "1796831337708-2u94wn",
    {
      overrides: [{ legIndex: 0, booker: "BetFury", vps: "VPS 15" }],
      reason: "Casa y VPS reasignados para el reporte."
    }
  ],
  [
    "1796843332895-drnqhm",
    {
      overrides: [{ legIndex: 0, booker: "FortuneJack", vps: "VPS 15" }],
      reason: "Casa y VPS reasignados para el reporte."
    }
  ],
  [
    "1796851620686-ywzvz5",
    {
      overrides: [{ legIndex: 0, booker: "Stake", vps: "VPS 15" }],
      reason: "Casa y VPS reasignados para el reporte."
    }
  ],
  [
    "1797097031797-hs4oil",
    {
      winningLegIndex: 1,
      overrides: [{ legIndex: 1, outcome: "won", status: "WON" }],
      reason: "Ganador corregido en el registro local."
    }
  ]
]);

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeVps(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const text = String(value).trim();
  if (/^manual$/i.test(text)) {
    return null;
  }
  if (/^\d+$/.test(text)) {
    return `VPS ${text}`;
  }

  const numberMatch = text.match(/\b(?:vps\s*)?([12])\b/i);

  if (numberMatch) {
    return `VPS ${numberMatch[1]}`;
  }

  const vpsMatch = text.match(/\bvps\s*([a-z0-9_-]+)\b/i);
  return vpsMatch ? `VPS ${vpsMatch[1].toUpperCase()}` : text;
}

function legVps(leg) {
  return normalizeVps(
    leg.vps ||
      leg.vpsName ||
      leg.vpsLabel ||
      leg.vpsId ||
      leg.vpsIndex ||
      leg.executionVps ||
      leg.executorVps ||
      leg.remoteVps ||
      leg.remoteWorker ||
      leg.workerVps ||
      leg.server ||
      leg.host
  );
}

function legBookerName(leg) {
  return cleanText(leg.displayBooker) || cleanText(leg.booker) || "Sin booker";
}

function bookerLabel(booker, vps) {
  return vps ? `${booker} - ${vps}` : booker;
}

function localDateKey(value, timezone) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sin fecha";
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const get = (type) => parts.find((part) => part.type === type)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function compactLeg(leg, row) {
  const explicitOutcome = leg.settlementOutcome || leg.outcome || null;
  const inferredOutcome =
    explicitOutcome ||
    (row.winningLegIndex === leg.index ? "won" : Number(row.winningLegIndex) >= 0 ? "lost" : null);
  const booker = legBookerName(leg);
  const vps = legVps(leg);

  return {
    index: leg.index,
    booker,
    bookerBase: cleanText(leg.booker) || booker,
    bookerLabel: bookerLabel(booker, vps),
    bookerKey: bookerLabel(booker, vps),
    vps,
    selection: leg.selection || leg.requestedSelection || "Sin seleccion",
    market: leg.market || leg.requestedMarket || "",
    odds: numberOrZero(leg.odds || leg.initialOdds),
    stake: numberOrZero(leg.stake),
    stakeMxn: 0,
    currency: leg.currency || "MXN",
    outcome: inferredOutcome,
    status: leg.settlementStatus || null
  };
}

function estimateLegStakeMxn(legs, totalStakeMxn) {
  const mxnStake = legs
    .filter((leg) => leg.currency === "MXN")
    .reduce((sum, leg) => sum + leg.stake, 0);
  const foreignStake = legs
    .filter((leg) => leg.currency !== "MXN")
    .reduce((sum, leg) => sum + leg.stake, 0);
  const impliedRate = foreignStake > 0 ? Math.max(totalStakeMxn - mxnStake, 0) / foreignStake : 0;

  return legs.map((leg) => ({
    ...leg,
    stakeMxn:
      leg.currency === "MXN"
        ? Number(leg.stake.toFixed(2))
        : Number((leg.stake * impliedRate).toFixed(2))
  }));
}

function normalizeArb(row, timezone) {
  const closedAt = row.closedAt || row.createdAt || null;
  const createdAt = row.createdAt || closedAt;
  const placedDateKey = createdAt ? localDateKey(createdAt, timezone) : "Sin fecha";
  const resultOverride = RESULT_OVERRIDES.get(row.id);
  const legCorrection = LEG_CORRECTIONS.get(row.id);
  const profitMxn = numberOrZero(resultOverride?.profitMxn ?? row.actualProfitMxn);
  const totalStakeMxn = numberOrZero(resultOverride?.totalStakeMxn ?? row.totalStakeMxn);
  let compactLegs = Array.isArray(row.legs) ? row.legs.map((leg) => compactLeg(leg, row)) : [];

  if (legCorrection) {
    compactLegs = compactLegs.map((leg) => {
      const override = legCorrection.overrides?.find((item) => item.legIndex === leg.index);

      if (!override) {
        return leg;
      }

      const correctedBooker = override.booker || leg.booker;
      const correctedVps = override.vps || leg.vps;

      return {
        ...leg,
        booker: correctedBooker,
        bookerBase: correctedBooker,
        bookerLabel: bookerLabel(correctedBooker, correctedVps),
        bookerKey: bookerLabel(correctedBooker, correctedVps),
        vps: correctedVps,
        currency: override.currency || leg.currency,
        odds: override.odds ?? leg.odds,
        stake: override.stake ?? leg.stake,
        selection: override.selection || leg.selection,
        outcome: override.outcome || leg.outcome,
        status: override.status || leg.status
      };
    });

    for (const addition of legCorrection.additions || []) {
      compactLegs.push({
        index: addition.index,
        booker: addition.booker,
        bookerBase: addition.booker,
        bookerLabel: bookerLabel(addition.booker, addition.vps),
        bookerKey: bookerLabel(addition.booker, addition.vps),
        vps: addition.vps,
        selection: "Contraparte ganadora",
        market: row.market || "",
        odds: 0,
        stake: 0,
        stakeMxn: 0,
        currency: addition.currency,
        outcome: addition.outcome,
        status: addition.status
      });
    }
  }

  const winningLegIndex = legCorrection?.winningLegIndex ?? row.winningLegIndex;
  const winningLeg = compactLegs.find((leg) => leg.index === winningLegIndex);

  return {
    id: row.id || row.arbLinkKey || `${row.event}-${closedAt}`,
    event: row.event || "Evento sin nombre",
    market: row.market || "Mercado sin nombre",
    createdAt,
    closedAt,
    dateKey: DASHBOARD_DATE_OVERRIDES.get(row.id) || placedDateKey,
    placedDateKey,
    reason: resultOverride?.reason || legCorrection?.reason || row.reason || "",
    evidence: Array.isArray(row.evidence) ? row.evidence : [],
    synthetic: row.synthetic === true || row.demo === true,
    simulationSource: row.simulationSource || null,
    replicationRole: row.replicationRole || null,
    totalStakeMxn,
    payoutMxn: numberOrZero(resultOverride?.payoutMxn ?? row.payoutMxn),
    profitMxn,
    profitUsd: numberOrZero(resultOverride?.profitUsd ?? row.actualProfitUsd),
    projectedProfitMxn: numberOrZero(row.projectedProfitMxn),
    winningBooker:
      legCorrection && Object.hasOwn(legCorrection, "winningLegIndex")
        ? winningLeg?.bookerLabel || "Sin ganador"
        : winningLeg?.bookerLabel || row.winningLegBooker || "Sin ganador",
    status: profitMxn >= 0 ? "profit" : "loss",
    legs: estimateLegStakeMxn(compactLegs, totalStakeMxn)
  };
}

function summarizeByDay(arbs, simulations) {
  // Permite publicar totales confirmados aunque aun no se hayan importado los cierres.
  const days = new Map(Array.from(CONFIRMED_DAILY_PROFITS_USD.keys(), (date) => [date, {
    date,
    count: 0,
    profitMxn: 0,
    profitUsd: 0,
    stakeMxn: 0,
    payoutMxn: 0,
    wins: 0,
    losses: 0
  }]));

  for (const arb of arbs) {
    const current = days.get(arb.dateKey) || {
      date: arb.dateKey,
      count: 0,
      profitMxn: 0,
      profitUsd: 0,
      stakeMxn: 0,
      payoutMxn: 0,
      wins: 0,
      losses: 0
    };

    current.count += 1;
    current.profitMxn += arb.profitMxn;
    current.profitUsd += arb.profitUsd;
    current.stakeMxn += arb.totalStakeMxn;
    current.payoutMxn += arb.payoutMxn;
    current.wins += arb.profitMxn >= 0 ? 1 : 0;
    current.losses += arb.profitMxn < 0 ? 1 : 0;
    days.set(arb.dateKey, current);
  }

  const simulatedProfitByDate = new Map();
  for (const arb of simulations) {
    const profit = simulatedProfitByDate.get(arb.dateKey) ?? 0;
    simulatedProfitByDate.set(arb.dateKey, profit + arb.profitMxn);
  }

  return Array.from(days.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      ...day,
      // Total diario del 21/10 confirmado en 87 USD; el ajuste de 66 USD corresponde solo al saldo general.
      profitMxn: day.date === "2026-11-01" ? 3196.39 : day.date === "2026-10-31" ? 3037.84 : day.date === "2026-10-29" ? 1107 : day.date === "2026-10-27" ? 1809.36 : day.date === "2026-10-25" ? 2385.81 : day.date === "2026-10-24" ? 2488.39 : day.date === "2026-10-23" ? 2117.61 : day.date === "2026-10-21" ? 1606.02 : day.date === "2026-10-19" ? 1759 : day.date === "2026-10-18" ? 1984.68 : day.date === "2026-10-17" ? 2000 : day.date === "2026-10-12" ? 1264 : Number(day.profitMxn.toFixed(2)),
      // Totales diarios confirmados por el usuario; conserva los cierres individuales registrados.
      profitUsd: day.date === "2026-11-07" ? 115.77 : day.date === "2026-11-06" ? Number((day.profitMxn / 18.72).toFixed(2)) : day.date === "2026-11-05" ? 126.54 : day.date === "2026-11-03" ? 120.08 : day.date === "2026-11-02" ? 108.98 : day.date === "2026-11-01" ? 169.84 : day.date === "2026-10-31" ? 161.33 : day.date === "2026-10-30" ? Number((day.profitMxn / 18.83).toFixed(2)) : day.date === "2026-10-29" ? 59.36 : day.date === "2026-10-28" ? Number((day.profitMxn / 18.67).toFixed(2)) : day.date === "2026-10-27" ? 97.33 : day.date === "2026-10-26" ? Number((day.profitMxn / 18.72).toFixed(2)) : day.date === "2026-10-25" ? 127.72 : day.date === "2026-10-24" ? 133.14 : day.date === "2026-10-23" ? 113.06 : day.date === "2026-10-22" ? Number((day.profitMxn / 18.63).toFixed(2)) : day.date === "2026-10-21" ? 87 : day.date === "2026-10-20" ? Number((day.profitMxn / 18.46).toFixed(2)) : day.date === "2026-10-19" ? 95.29 : day.date === "2026-10-18" ? 107.51 : day.date === "2026-10-17" ? 108.34 : day.date === "2026-10-15" ? 104.41 : day.date === "2026-10-14" ? 101.95 : day.date === "2026-10-12" ? 68.67 : day.date === "2026-10-11" ? 108.83 : Number(day.profitUsd.toFixed(2)),
      stakeMxn: Number(day.stakeMxn.toFixed(2)),
      payoutMxn: Number(day.payoutMxn.toFixed(2)),
      ...(CONFIRMED_DAILY_PROFITS_USD.has(day.date)
        ? { profitUsd: CONFIRMED_DAILY_PROFITS_USD.get(day.date) }
        : {})
    }))
    .map((day) => {
      const simulatedProfitMxn = simulatedProfitByDate.get(day.date);
      if (simulatedProfitMxn === undefined) return day;

      const recorded = days.get(day.date);
      const usdPerMxn = recorded.profitUsd / recorded.profitMxn;
      const simulatedProfitUsd = Number.isFinite(usdPerMxn) && usdPerMxn > 0
        ? simulatedProfitMxn * usdPerMxn
        : mxnToUsd(simulatedProfitMxn);

      return {
        ...day,
        profitWithSimulationsMxn: Number((day.profitMxn + simulatedProfitMxn).toFixed(2)),
        profitWithSimulationsUsd: CONFIRMED_DAILY_TOTALS_USD.get(day.date) ??
          Number((day.profitUsd + simulatedProfitUsd).toFixed(2))
      };
    });
}

function summarizeBookers(arbs) {
  const bookers = new Map();

  for (const arb of arbs) {
    for (const leg of arb.legs) {
      const key = leg.bookerKey || leg.booker;
      const current = bookers.get(key) || {
        name: leg.bookerLabel || leg.booker,
        baseName: leg.bookerBase || leg.booker,
        vps: leg.vps || null,
        count: 0,
        won: 0,
        lost: 0,
        stake: 0
      };

      current.count += 1;
      current.won += leg.outcome === "won" ? 1 : 0;
      current.lost += leg.outcome === "lost" ? 1 : 0;
      current.stake += leg.stakeMxn;
      bookers.set(key, current);
    }
  }

  return Array.from(bookers.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((booker) => ({
      ...booker,
      stake: Number(booker.stake.toFixed(2))
    }));
}

function summarizeTotals(arbs, syntheticCount) {
  const totalProfitMxn = arbs.reduce((sum, arb) => sum + arb.profitMxn, 0);
  const totalProfitUsd = arbs.reduce((sum, arb) => sum + arb.profitUsd, 0);
  const totalStakeMxn = arbs.reduce((sum, arb) => sum + arb.totalStakeMxn, 0);
  const totalPayoutMxn = arbs.reduce((sum, arb) => sum + arb.payoutMxn, 0);
  const positive = arbs.filter((arb) => arb.profitMxn >= 0).length;
  const negative = arbs.length - positive;

  return {
    totalArbs: arbs.length,
    totalProfitMxn: Number(totalProfitMxn.toFixed(2)),
    totalProfitUsd: Number(totalProfitUsd.toFixed(2)),
    totalStakeMxn: Number(totalStakeMxn.toFixed(2)),
    totalPayoutMxn: Number(totalPayoutMxn.toFixed(2)),
    positive,
    negative,
    syntheticCount,
    realCount: arbs.length,
    hitRate: arbs.length ? Number(((positive / arbs.length) * 100).toFixed(1)) : 0,
    averageProfitMxn: arbs.length ? Number((totalProfitMxn / arbs.length).toFixed(2)) : 0
  };
}

export async function getArbsDashboardData() {
  const filePath = process.env.CLOSED_ARBS_PATH || DEFAULT_FILE_PATH;
  const timezone = process.env.APP_TIMEZONE || DEFAULT_TIMEZONE;
  const content = await fs.readFile(filePath, "utf8");
  const rows = content
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((row) => row.dashboardExcluded !== true);

  const normalized = rows
    .map((row) => normalizeArb(row, timezone))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const arbs = normalized.filter((arb) => !arb.synthetic);
  const simulations = normalized.filter((arb) => arb.synthetic);

  return {
    source: filePath,
    timezone,
    updatedAt: new Date().toISOString(),
    totals: summarizeTotals(arbs, simulations.length),
    daily: summarizeByDay(arbs, simulations),
    bookers: summarizeBookers(arbs),
    arbs,
    simulations
  };
}
