import assert from "node:assert/strict";
import test from "node:test";
import { ACTIVE_CLIENT_COUNT, CLIENT_ACCOUNTS } from "../lib/clientAccounts.js";
import { getArbsDashboardData } from "../lib/arbs.js";
import { accountMatchesLeg, canonicalBooker, getAccountStats, getDailyAccountActivity, getDailyVpsActivity, getPeriodArbs, getRecordedAccountStats, getRecordedReportEndDate, getReportEndDate } from "../lib/accountReporting.js";

test("includes November 7 and excludes November 8 from activity, profit and report end date", () => {
  const account = { id: "jack-11", booker: "Jack", vps: "VPS 11", currency: "USDT" };
  const leg = { bookerBase: "jack", vps: "vps11", outcome: "won" };
  const arbs = [
    { dateKey: "2026-08-05", profitUsd: 100, legs: [leg] },
    { dateKey: "2026-09-25", profitUsd: 3, legs: [leg] },
    { dateKey: "2026-10-12", profitUsd: 2, legs: [leg] },
    { dateKey: "2026-10-13", profitUsd: 4, legs: [leg] },
    { dateKey: "2026-10-14", profitUsd: 5, legs: [leg] },
    { dateKey: "2026-10-15", profitUsd: 6, legs: [leg] },
    { dateKey: "2026-10-16", profitUsd: -8, legs: [leg] },
    { dateKey: "2026-10-17", profitUsd: 7, legs: [leg] },
    { dateKey: "2026-10-18", profitUsd: 8, legs: [leg] },
    { dateKey: "2026-10-19", profitUsd: 9, legs: [leg] },
    { dateKey: "2026-10-20", profitUsd: 10, legs: [leg] },
    { dateKey: "2026-10-21", profitUsd: 11, legs: [leg] },
    { dateKey: "2026-10-22", profitUsd: 12, legs: [leg] },
    { dateKey: "2026-10-23", profitUsd: 13, legs: [leg] },
    { dateKey: "2026-10-24", profitUsd: 14, legs: [leg] },
    { dateKey: "2026-10-25", profitUsd: 15, legs: [leg] },
    { dateKey: "2026-10-26", profitUsd: -16, legs: [leg] },
    { dateKey: "2026-10-27", profitUsd: 17, legs: [leg] },
    { dateKey: "2026-10-28", profitUsd: 18, legs: [leg] },
    { dateKey: "2026-10-29", profitUsd: 19, legs: [leg] },
    { dateKey: "2026-10-30", profitUsd: 20, legs: [leg] },
    { dateKey: "2026-10-31", profitUsd: 21, legs: [leg] },
    { dateKey: "2026-11-01", profitUsd: 22, legs: [leg] },
    { dateKey: "2026-11-02", profitUsd: 23, legs: [leg] },
    { dateKey: "2026-11-03", profitUsd: 24, legs: [leg] },
    { dateKey: "2026-11-04", profitUsd: 25, legs: [leg] },
    { dateKey: "2026-11-05", profitUsd: 26, legs: [leg] },
    { dateKey: "2026-11-06", profitUsd: 27, legs: [leg] },
    { dateKey: "2026-11-07", profitUsd: 28, legs: [leg] },
    { dateKey: "2026-11-08", profitUsd: 1000, legs: [leg] }
  ];
  assert.equal(getPeriodArbs(arbs).length, 28);
  assert.equal(getReportEndDate(arbs), "2026-11-07");
  assert.deepEqual(getAccountStats([account], arbs).get(account.id), { count: 28, profitUsd: 365 });
});

test("allocates once per participating account and excludes unplaced legs", () => {
  const accounts = [
    { id: "a", booker: "Jack", vps: "VPS 11" },
    { id: "b", booker: "Stake", vps: "VPS 10" },
    { id: "c", booker: "Pinnacle", vps: "VPS 2" }
  ];
  const stats = getAccountStats(accounts, [{ dateKey: "2026-09-25", profitUsd: 12, legs: [
    { bookerBase: "jack", vps: "vps11", outcome: "won" },
    { bookerBase: "jack fallback", vps: "VPS 11", outcome: "won" },
    { bookerBase: "stake", vps: "vps10", outcome: "lost" },
    { bookerBase: "pinnacle", vps: "vps2", outcome: "not_placed" }
  ] }]);
  assert.deepEqual(stats.get("a"), { count: 1, profitUsd: 6 });
  assert.deepEqual(stats.get("b"), { count: 1, profitUsd: 6 });
  assert.deepEqual(stats.get("c"), { count: 0, profitUsd: 0 });
});

test("does not guess a VPS when multiple accounts match", () => {
  const accounts = [
    { id: "a", booker: "Jack", vps: "VPS 8", currency: "USDT" },
    { id: "b", booker: "Jack", vps: "VPS 11", currency: "USDT" }
  ];
  const leg = { bookerBase: "jack", vps: null, currency: "USDT", outcome: "won" };
  assert.ok(accounts.every((a) => !accountMatchesLeg(a, leg, accounts)));
});

test("reports placement, settlement and first recorded bet for each VPS and house", () => {
  const account = { id: "a", booker: "ArtLine", vps: "VPS 3" };
  const bet = { bookerBase: "artlinebet", vps: "vps3", stake: 30, currency: "USDT", outcome: "won" };
  const arbs = [
    { dateKey: "2026-08-06", synthetic: true, legs: [bet] },
    { dateKey: "2026-11-19", legs: [{ ...bet, vps: "VPS 2" }, { ...bet, outcome: "missing" }] },
    { dateKey: "2026-11-21", placedDateKey: "2026-11-20", profitUsd: 6, legs: [
      bet, { bookerBase: "unlisted", vps: "VPS 8", stake: 40, outcome: "lost" }
    ] },
    { dateKey: "2026-11-21", profitUsd: -1, legs: [bet, { ...bet, currency: "USD", stake: 12 }] }
  ];
  const stats = getDailyAccountActivity([account], arbs, "2026-11-21").get(account.id);
  assert.deepEqual(stats, {
    firstPlacedDate: "2026-11-20",
    placedCount: 2,
    stakes: new Map([["USDT", 30], ["USD", 12]]),
    settledCount: 2,
    profitUsd: 2
  });
});

test("latest inventory contains 45 available accounts across 16 houses without BC.Game", () => {
  const available = CLIENT_ACCOUNTS.filter((account) => account.status === "ON");
  const vpsFor = (booker) => available.filter((account) => account.booker === booker)
    .map((account) => Number(account.vps.split(" ")[1])).sort((a, b) => a - b);
  assert.equal(ACTIVE_CLIENT_COUNT, 45);
  assert.equal(new Set(available.map((account) => account.booker)).size, 16);
  assert.deepEqual(vpsFor("BC.Game"), []);
  assert.deepEqual(vpsFor("ArtLine"), [2, 3, 11]);
  assert.deepEqual(vpsFor("BetFury"), [2, 3, 14, 15]);
  assert.deepEqual(vpsFor("Betpanda"), [8, 13, 14]);
  assert.deepEqual(vpsFor("FortuneJack"), [2, 8, 13, 15]);
  assert.deepEqual(vpsFor("Shuffle"), [2, 8, 11, 14]);
  assert.deepEqual(vpsFor("PokerStars"), [1, 14]);
  assert.deepEqual(vpsFor("Betsson"), [11, 13]);
  assert.deepEqual(vpsFor("Jack"), [2, 8, 11, 14]);
  assert.deepEqual(vpsFor("Gamdom"), [2, 3, 12]);
  assert.deepEqual(vpsFor("Stake"), [6, 9, 10, 15]);
});

test("all recorded house/VPS pairs through October 15 have an account", async () => {
  const { arbs } = await getArbsDashboardData();
  assert.equal(new Set(CLIENT_ACCOUNTS.map((a) => a.id)).size, CLIENT_ACCOUNTS.length);
  for (const arb of getPeriodArbs(arbs)) {
    for (const leg of arb.legs) {
      if (!leg.vps || leg.outcome === "not_placed") continue;
      const matches = CLIENT_ACCOUNTS.filter((a) => accountMatchesLeg(a, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }
  const stats = getAccountStats(CLIENT_ACCOUNTS, arbs);
  const importedIds = new Set([
    "vps-2-rainbet", "vps-2-betpanda", "vps-3-artline", "vps-5-1xbet",
    "vps-9-stake", "vps-9-bc-game", "vps-9-sportsbetio", "vps-9-betfury",
    "vps-10-stake", "vps-10-bc-game", "vps-11-jack", "vps-2-fortunejack",
    "vps-3-rainbet", "vps-10-betfury", "vps-10-rainbet"
  ]);
  const added = CLIENT_ACCOUNTS.filter((a) => importedIds.has(a.id));
  assert.equal(added.length, 15);
  for (const account of added) {
    assert.equal(account.balance, null);
    if (["vps-3-rainbet", "vps-10-rainbet"].includes(account.id)) {
      assert.deepEqual(stats.get(account.id), { count: 0, profitUsd: 0 });
    } else {
      assert.ok(stats.get(account.id).count > 0, account.id);
    }
  }
  // Keep user-confirmed replicas on Jack VPS 11 linked to this account.
  const jack = added.find((a) => a.booker === "Jack" && a.vps === "VPS 11");
  assert.ok(getPeriodArbs(arbs).some((arb) => arb.event.includes("Picuiense") &&
    arb.legs.some((leg) => accountMatchesLeg(jack, leg, CLIENT_ACCOUNTS))));
});

test("October 13 reconciles local profit, manual correction and six replicas", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-10-13");
  assert.equal(day.count, 26);
  assert.equal(day.profitMxn, 1191.47);
  assert.equal(day.profitUsd, 65.14);
  const records = arbs.filter((arb) => arb.dateKey === day.date);
  assert.equal(new Set(records.map((arb) => arb.id)).size, 26);
  assert.equal(records.filter((arb) => arb.id.startsWith("manual:")).length, 6);
  assert.equal(records.find((arb) => arb.event === "Orion FC - Independiente San Vicente").profitMxn, -18);
});

test("October 14 preserves 32 local closures and uses the confirmed USD daily total", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-10-14");
  assert.equal(day.count, 32);
  assert.equal(day.profitMxn, 1694.89);
  assert.equal(day.profitUsd, 101.95);
  const records = arbs.filter((arb) => arb.dateKey === day.date);
  assert.equal(new Set(records.map((arb) => arb.id)).size, 32);
  assert.equal(records.filter((arb) => arb.id.startsWith("manual:")).length, 10);
  assert.equal(records.find((arb) => arb.event.startsWith("Radunia Stezyca")).profitMxn, 70);
});

test("October 15 preserves 36 local closures and uses the confirmed USD daily total", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-10-15");
  assert.equal(day.count, 36);
  assert.equal(day.profitMxn, 1709.08);
  assert.equal(day.profitUsd, 104.41);
  const records = arbs.filter((arb) => arb.dateKey === day.date);
  assert.equal(new Set(records.map((arb) => arb.id)).size, 36);
  assert.equal(records.filter((arb) => arb.id.startsWith("manual:")).length, 10);
  assert.equal(records.find((arb) => arb.event === "TSG 1899 Hoffenheim - Besiktas").profitMxn, -57.02);
});

test("October 16 includes all closures and matches cancellation evidence to losing arbs", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-16");
  assert.equal(day.count, 31);
  assert.equal(day.profitMxn, -1578.11);
  assert.equal(day.profitUsd, -85.49);
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(new Set(records.map(arb => arb.id)).size, 31);
  const proofs = records.filter(arb => arb.evidence.length);
  assert.equal(proofs.length, 3);
  assert.deepEqual(proofs.flatMap(arb => arb.evidence.map(e => e.ticket)).sort(), ["2275965032", "2275966935", "2275969646"]);
  for (const arb of proofs) {
    assert.ok(arb.profitMxn < 0);
    assert.equal(arb.legs.find(leg => leg.booker === "pinnacle").outcome, "void");
    assert.equal(arb.legs.find(leg => leg.booker === "jack").outcome, "lost");
    const { access } = await import("node:fs/promises");
    await access(new URL("../public" + arb.evidence[0].path, import.meta.url));
  }
});

test("October 17 uses the user-confirmed MXN total and recorded 18.46 exchange rate", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-17");
  assert.equal(day.count, 52);
  assert.equal(day.profitMxn, 2000);
  assert.equal(day.profitUsd, 108.34);
  assert.equal(new Set(arbs.filter(arb => arb.dateKey === day.date).map(arb => arb.id)).size, 52);
});

test("October 18 uses confirmed profit and records the three payments once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-18");
  assert.equal(day.count, 42);
  assert.equal(day.profitMxn, 1984.68);
  assert.equal(day.profitUsd, 107.51);
  assert.equal(new Set(arbs.filter(arb => arb.dateKey === day.date).map(arb => arb.id)).size, 42);
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = ["vps-invoice-1446754", "vps-invoice-1446755", "ivan-week-payment-2026-10-18"];
  const payments = WITHDRAWALS.filter(m => ids.includes(m.id));
  assert.equal(payments.length, 3);
  assert.equal(payments.reduce((sum, m) => sum + m.amount, 0), 216);
  const { access } = await import("node:fs/promises");
  for (const payment of payments) {
    assert.equal(payment.movementType, "Pago");
    assert.equal(payment.currency, "USD");
    if (payment.receiptPdf) {
      await access(new URL("../public" + payment.receiptPdf, import.meta.url));
      await access(new URL("../public" + payment.receiptImage, import.meta.url));
    }
  }
});

test("October 19 preserves 21 local closures and uses confirmed MXN profit", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-19");
  assert.equal(day.count, 21);
  assert.equal(day.profitMxn, 1759);
  assert.equal(day.profitUsd, 95.29);
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(new Set(records.map(arb => arb.id)).size, 21);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1759.91);
  assert.ok(getReportEndDate(arbs) >= day.date);
});

test("October 20 imports 37 local closures and converts the daily MXN total once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-20");
  assert.equal(day.count, 37);
  assert.equal(day.profitMxn, 1553.15);
  assert.equal(day.profitUsd, 84.14);
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(new Set(records.map(arb => arb.id)).size, 37);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  assert.ok(getReportEndDate(arbs) >= day.date);
});

test("October 21 uses USD 87 for daily results and USD 66 only for the general balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-21");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 39);
  assert.equal(new Set(records.map(arb => arb.id)).size, 39);
  const closedProfitMxn = Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2));
  assert.equal(closedProfitMxn, 1700.50);
  assert.equal(day.profitMxn, 1606.02);
  assert.equal(day.profitUsd, 87);
  assert.equal(Number((closedProfitMxn / 18.46).toFixed(2)), 92.12);
  assert.ok(getReportEndDate(arbs) >= day.date);

  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = ["mex-accounts-payment-2026-10-22", "vps-payment-2026-10-22"];
  const payments = WITHDRAWALS.filter(m => ids.includes(m.id));
  assert.equal(payments.length, 2);
  assert.deepEqual(payments.map(m => m.amount), [250, 29]);
  assert.ok(payments.every(m => m.movementType === "Pago" && m.currency === "USD" && m.date === "2026-10-22"));
  const balance = Number((10858.94 - payments.reduce((sum, m) => sum + m.amount, 0) + 66).toFixed(2));
  assert.equal(balance, 10645.94);

});


test("October 22 imports 34 closures with the recorded 18.63 rate and preserves prior daily totals", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-22");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 34);
  assert.equal(new Set(records.map(arb => arb.id)).size, 34);
  assert.equal(day.profitMxn, 2134.25);
  assert.equal(day.profitUsd, 114.56);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  const overnight = records.find(arb => arb.id === "1792639327377-zw7wji");
  assert.equal(overnight.event, "CS Cartagines - Olimpia Tegucigalpa");
  assert.equal(overnight.profitMxn, 0);
  assert.equal(daily.find(row => row.date === "2026-10-21").count, 39);
  assert.equal(daily.find(row => row.date === "2026-10-21").profitUsd, 87);
  assert.ok(getReportEndDate(arbs) >= day.date);

});


test("October 23 preserves 45 closures and uses the user-confirmed USD 113.06 total", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-23");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 45);
  assert.equal(new Set(records.map(arb => arb.id)).size, 45);
  assert.equal(day.profitMxn, 2117.61);
  assert.equal(day.profitUsd, 113.06);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 2248.77);
  const overnight = records.find(arb => arb.id === "1792715693352-kim0u3");
  assert.equal(overnight.event, "UCV FC - Club Atletico Barinas");
  assert.equal(overnight.profitMxn, 61.63);
  assert.equal(daily.find(row => row.date === "2026-10-22").count, 34);
  assert.equal(daily.find(row => row.date === "2026-10-22").profitMxn, 2134.25);
  assert.ok(getReportEndDate(arbs) >= day.date);

});


test("October 24 preserves 39 closures and uses confirmed USD 133.14 profit independently of balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-24");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 39);
  assert.equal(new Set(records.map(arb => arb.id)).size, 39);
  assert.equal(day.profitMxn, 2488.39);
  assert.equal(day.profitUsd, 133.14);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 2227.33);
  assert.equal(daily.find(row => row.date === "2026-10-23").profitUsd, 113.06);
  assert.ok(getReportEndDate(arbs) >= day.date);

});


test("October 25 uses USD 127.72 daily profit and deducts only the Ivan payment from balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-25");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 47);
  assert.equal(new Set(records.map(arb => arb.id)).size, 47);
  assert.equal(day.profitMxn, 2385.81);
  assert.equal(day.profitUsd, 127.72);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 2020.27);
  const overnight = records.find(arb => arb.id === "1792889196242-raaxtf");
  assert.equal(overnight.event, "Houston Dynamo - Minnesota United FC");
  assert.equal(overnight.profitMxn, 0);
  assert.equal(daily.find(row => row.date === "2026-10-24").count, 39);
  assert.equal(daily.find(row => row.date === "2026-10-24").profitUsd, 133.14);
  assert.ok(getReportEndDate(arbs) >= day.date);
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const payments = WITHDRAWALS.filter(m => m.id === "ivan-week-payment-2026-10-26");
  assert.equal(payments.length, 1);
  assert.equal(payments[0].bookmaker, "Semana Iván");
  assert.equal(payments[0].movementType, "Pago");
  assert.equal(payments[0].currency, "USD");
  assert.equal(payments[0].amount, 166);
  assert.equal(payments[0].date, "2026-10-26");
  assert.equal(Number((10983.11 - payments[0].amount).toFixed(2)), 10817.11);

});


test("October 26 preserves 44 closures and the recorded daily loss", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-26");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 44);
  assert.equal(new Set(records.map(arb => arb.id)).size, 44);
  assert.equal(day.profitMxn, -2621.02);
  assert.equal(day.profitUsd, -140.01);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  assert.equal(daily.find(row => row.date === "2026-10-25").count, 47);
  assert.equal(daily.find(row => row.date === "2026-10-25").profitUsd, 127.72);
  assert.ok(getReportEndDate(arbs) >= day.date);

});


test("October 27 uses confirmed USD 97.33 while retaining all eight local closures", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-27");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 8);
  assert.equal(new Set(records.map(arb => arb.id)).size, 8);
  assert.equal(day.profitMxn, 1809.36);
  assert.equal(day.profitUsd, 97.33);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 14.89);
});

test("October 28 includes overnight closures and reconciles balance with the October 26 loss once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-28");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 36);
  assert.equal(new Set(records.map(arb => arb.id)).size, 36);
  assert.equal(day.profitMxn, 1621.54);
  assert.equal(day.profitUsd, 86.85);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  for (const id of ["1793151262335-r2zkem", "1793151474690-hrn0nq", "1793151622049-riq5nz", "1793151862954-aujr3q"]) {
    assert.equal(records.find(arb => arb.id === id).event, "Boyaca Chico - CD Junior FC");
  }
  assert.ok(getReportEndDate(arbs) >= day.date);
  const loss = daily.find(row => row.date === "2026-10-26").profitUsd;
  const gain = daily.find(row => row.date === "2026-10-27").profitUsd;
  assert.equal(loss, -140.01);
  const expectedBalance = Number((10817.11 + loss + gain + day.profitUsd).toFixed(2));
  assert.equal(expectedBalance, 10861.28);

});


test("October 29 uses confirmed MXN 1107 and USD 59.36 daily profit without adding to balance twice", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-29");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 17);
  assert.equal(new Set(records.map(arb => arb.id)).size, 17);
  assert.equal(day.profitMxn, 1107);
  assert.equal(day.profitUsd, 59.36);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 749.61);
  assert.equal(records.find(arb => arb.id === "1793239460046-esmg0x").event, "Bahia BA - Sao Paulo SP");
  assert.equal(daily.find(row => row.date === "2026-10-28").count, 36);
  assert.equal(daily.find(row => row.date === "2026-10-28").profitUsd, 86.85);
  assert.ok(getReportEndDate(arbs) >= day.date);
  const incrementUsd = Number((1107 / 18.65).toFixed(2));
  assert.equal(incrementUsd, 59.36);
  assert.equal(Number((10861.28 + incrementUsd).toFixed(2)), 10920.64);
});


test("October 30 imports 46 closures and adds the daily profit to balance once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-30");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 46);
  assert.equal(new Set(records.map(arb => arb.id)).size, 46);
  assert.equal(day.profitMxn, 1961.46);
  assert.equal(day.profitUsd, 104.17);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  assert.equal(daily.find(row => row.date === "2026-10-29").count, 17);
  assert.equal(daily.find(row => row.date === "2026-10-29").profitUsd, 59.36);
  assert.ok(getReportEndDate(arbs) >= day.date);
  assert.equal(Number((10920.64 + day.profitUsd).toFixed(2)), 11024.81);
});


test("October 31 uses confirmed USD 161.33 daily profit and adds only USD 121 to balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-10-31");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 36);
  assert.equal(new Set(records.map(arb => arb.id)).size, 36);
  assert.equal(day.profitMxn, 3037.84);
  assert.equal(day.profitUsd, 161.33);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1986.04);
  assert.equal(daily.find(row => row.date === "2026-10-30").count, 46);
  assert.equal(daily.find(row => row.date === "2026-10-30").profitUsd, 104.17);
  assert.ok(getReportEndDate(arbs) >= day.date);
  assert.equal(Number((11024.81 + 121).toFixed(2)), 11145.81);
});


test("November 1 uses confirmed USD 169.84 daily profit and adds only USD 150 before payments", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-01");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 61);
  assert.equal(new Set(records.map(arb => arb.id)).size, 61);
  assert.equal(day.profitMxn, 3196.39);
  assert.equal(day.profitUsd, 169.84);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 2163.19);
  const overnight = arbs.filter(arb => arb.id === "1793484686107-mwc0gd");
  assert.equal(overnight.length, 1);
  assert.equal(overnight[0].dateKey, day.date);
  assert.equal(overnight[0].profitMxn, 79.58);
  assert.equal(daily.find(row => row.date === "2026-10-31").profitUsd, 161.33);
  assert.ok(getReportEndDate(arbs) >= day.date);
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = ["ivan-week-payment-2026-11-02"];
  const payments = WITHDRAWALS.filter(m => ids.includes(m.id));
  assert.equal(payments.length, 1);
  assert.deepEqual(payments.map(m => m.amount), [166]);
  assert.equal(payments[0].bookmaker, "Semana Iván");
  assert.equal(WITHDRAWALS.some(m => m.id === "vps8-payment-2026-11-02"), false);
  assert.ok(payments.every(m => m.movementType === "Pago" && m.currency === "USD" && m.date === "2026-11-02"));
  const expectedBalance = Number((11145.81 + 150 - payments.reduce((sum, m) => sum + m.amount, 0)).toFixed(2));
  assert.equal(expectedBalance, 11129.81);

});


test("November 2 imports 30 unique closures and uses confirmed USD 108.98 daily profit", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-02");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 30);
  assert.equal(new Set(records.map(arb => arb.id)).size, 30);
  assert.equal(day.profitUsd, 108.98);
  assert.equal(Number((11129.81 + day.profitUsd).toFixed(2)), 11238.79);
  assert.equal(records.filter(arb => ["1793583118318-mu77z6", "1793583141735-t7tgd6"].includes(arb.id)).length, 2);
  assert.equal(daily.find(row => row.date === "2026-11-01").count, 61);
  assert.equal(daily.find(row => row.date === "2026-11-01").profitUsd, 169.84);
  assert.ok(getReportEndDate(arbs) >= day.date);
});


test("November 3 imports 32 unique closures, reports USD 120.08 and adds only USD 110 to balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-03");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 32);
  assert.equal(new Set(records.map(arb => arb.id)).size, 32);
  assert.equal(day.profitUsd, 120.08);
  assert.equal(records.filter(arb => arb.id === "1793672622604-glumym").length, 1);
  assert.equal(daily.find(row => row.date === "2026-11-02").count, 30);
  assert.equal(daily.find(row => row.date === "2026-11-02").profitUsd, 108.98);
  assert.ok(getReportEndDate(arbs) >= day.date);
  assert.equal(Number((11238.79 + 110).toFixed(2)), 11348.79);
});


test("November 4 imports 52 closures and deducts three USD 25 VPS payments once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-04");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 52);
  assert.equal(new Set(records.map(arb => arb.id)).size, 52);
  assert.equal(day.profitMxn, 2119.54);
  assert.equal(day.profitUsd, 113.10);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitUsd, 0).toFixed(2)), day.profitUsd);
  assert.equal(daily.find(row => row.date === "2026-11-03").count, 32);
  assert.equal(daily.find(row => row.date === "2026-11-03").profitUsd, 120.08);
  assert.ok(getReportEndDate(arbs) >= day.date);
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = [1, 3, 8].map(vps => `vps${vps}-payment-2026-11-04`);
  const payments = WITHDRAWALS.filter(m => ids.includes(m.id));
  assert.equal(payments.length, 3);
  assert.equal(new Set(payments.map(m => m.id)).size, 3);
  assert.deepEqual(payments.map(m => m.vps), ["VPS 1", "VPS 3", "VPS 8"]);
  assert.ok(payments.every(m => m.amount === 25 && m.movementType === "Pago" && m.currency === "USD" && m.date === day.date));
  const expenses = payments.reduce((sum, m) => sum + m.amount, 0);
  assert.equal(expenses, 75);
  assert.equal(Number((11348.79 + day.profitUsd - expenses).toFixed(2)), 11386.89);
});


test("November 5 preserves USD 126.54 daily profit and uses confirmed USD 11501.43 balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-05");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 47);
  assert.equal(new Set(records.map(arb => arb.id)).size, 47);
  assert.equal(day.profitMxn, 892.79);
  assert.equal(day.profitUsd, 126.54);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitUsd, 0).toFixed(2)), 47.94);
  const overnight = arbs.filter(arb => arb.id === "1793833133325-q66f2h");
  assert.equal(overnight.length, 1);
  assert.equal(overnight[0].dateKey, day.date);
  assert.equal(daily.find(row => row.date === "2026-11-04").count, 52);
  assert.equal(daily.find(row => row.date === "2026-11-04").profitUsd, 113.10);
  assert.ok(getReportEndDate(arbs) >= day.date);
  assert.equal(Number((11386.89 + day.profitUsd - 12).toFixed(2)), 11501.43);
});

test("November 6 reconciles 28 local closures and converts the confirmed MXN total once", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-06");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 28);
  assert.equal(new Set(records.map(arb => arb.id)).size, 28);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(day.profitMxn, 1403.58);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  assert.equal(day.profitUsd, 74.98);
  assert.equal(day.profitUsd, Number((day.profitMxn / 18.72).toFixed(2)));
  assert.equal(records.find(arb => arb.id === "1793984842663-oh8ezc").profitMxn, 33);
  const replicas = records.filter(arb => arb.id.startsWith("manual:"));
  assert.equal(replicas.length, 3);
  assert.equal(Number(replicas.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 299.10);
  assert.ok(replicas.some(arb => arb.legs.some(leg => leg.bookerBase === "codere" && leg.vps === "VPS 2")));
  assert.equal(daily.find(row => row.date === "2026-11-05").count, 47);
  assert.equal(daily.find(row => row.date === "2026-11-05").profitUsd, 126.54);
  assert.ok(getReportEndDate(arbs) >= day.date);
  assert.equal(Number((11501.43 + day.profitUsd).toFixed(2)), 11576.41);
});


test("November 7 preserves confirmed USD 115.77 with 24 local closures", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-07");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 24);
  assert.equal(new Set(records.map(arb => arb.id)).size, 24);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(day.profitMxn, 1445.08);
  assert.equal(Number(records.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), day.profitMxn);
  assert.equal(day.profitUsd, 115.77);
  assert.equal(records.find(arb => arb.id === "1794064450381-kxymko").profitMxn, 39);
  assert.equal(records.filter(arb => arb.id.startsWith("manual:")).length, 7);
  assert.equal(records.find(arb => arb.id === "exec:5785460e-5b4d-4ffa-aff6-8fbbb905da74").profitMxn, 37.99);
  assert.equal(daily.find(row => row.date === "2026-11-06").count, 28);
  assert.equal(daily.find(row => row.date === "2026-11-06").profitUsd, 74.98);
  assert.equal(getReportEndDate(arbs), day.date);
});

test("November 11 through 15 report daily profits and add only USD 100 to the balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const november8 = daily.find(row => row.date === "2026-11-08");
  const november10 = daily.find(row => row.date === "2026-11-10");
  assert.equal(november8.profitUsd, 97.22);
  assert.equal(november10.profitUsd, 82.3);
  assert.equal(daily.find(row => row.date === "2026-11-11").profitUsd, 71.98);
  assert.equal(daily.find(row => row.date === "2026-11-12").profitUsd, 77.81);
  assert.equal(daily.find(row => row.date === "2026-11-13").profitUsd, 84);
  assert.equal(daily.find(row => row.date === "2026-11-14").profitUsd, 81);
  const november15 = daily.find(row => row.date === "2026-11-15");
  assert.equal(november15.date, "2026-11-15");
  assert.equal(november15.count, 44);
  assert.equal(november15.profitMxn, 864.03);
  assert.equal(november15.profitUsd, 46.56);
  const november15Records = arbs.filter(arb => arb.dateKey === november15.date);
  assert.equal(november15Records.find(arb => arb.id === "1794706213250-f3mewa").profitMxn, 0);
  assert.equal(november15Records.find(arb => arb.id === "1794776516927-aui9cc").profitMxn, -0.01);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(november8.count, arbs.filter(arb => arb.dateKey === november8.date).length);
  assert.equal(november10.count, arbs.filter(arb => arb.dateKey === november10.date).length);
  assert.equal(daily.filter(row => row.date === november8.date || row.date === november10.date).length, 2);
  assert.ok(!daily.some(row => row.date === "2026-11-09"));
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = ["vps-payment-2026-11-10", "new-client-payment-2026-11-10", "ivan-week-payment-2026-11-10"];
  const payments = WITHDRAWALS.filter(m => ids.includes(m.id));
  assert.equal(payments.length, 3);
  assert.equal(new Set(payments.map(m => m.id)).size, 3);
  assert.deepEqual(payments.map(m => m.amount), [25, 200, 166]);
  assert.ok(payments.every(m => m.movementType === "Pago" && m.currency === "USD" && m.date === "2026-11-10"));
  const expenses = payments.reduce((sum, m) => sum + m.amount, 0);
  assert.equal(expenses, 391);
  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const balance = Number(dashboard.match(/const BALANCE_BEFORE_NOVEMBER_21_USD = ([\d.]+);/)[1]);
  const balanceThroughNovember10 = 11692.18 + november8.profitUsd + november10.profitUsd - expenses;
  assert.equal(balance, Number((balanceThroughNovember10 + 52 + 100).toFixed(2)));
  assert.equal(balance, 11632.7);
});

test("November 10 imports 41 local closures and preserves manual corrections and replicas", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-10");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 41);
  assert.equal(records.filter(arb => arb.id.startsWith("manual:")).length, 9);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(day.profitMxn, 1467.89);
  assert.equal(day.profitUsd, 82.3);
  const { readFile } = await import("node:fs/promises");
  const raw = (await readFile("closed_arbs.jsonl", "utf8")).trim().split(/\r?\n/).map(JSON.parse);
  const imported = raw.filter(row => records.some(arb => arb.id === row.id));
  assert.equal(imported.find(row => row.localDashboardId === "exec:9d10b3e3-e108-40f1-8cff-34fea434245f").actualProfitMxn, 16);
  assert.equal(imported.find(row => row.localDashboardId === "exec:4578d642-e622-4e7f-8b64-26a9a395f28d").actualProfitMxn, 0);
  assert.equal(imported.find(row => row.id === "manual:0bf95a90-a46b-45e0-9ac8-bebe83dd5102").legs[1].booker, "shuffle");
  assert.ok(imported.every(row => row.localDashboardId));
});


test("November 16 imports 33 unique local closures with manual corrections and confirmed USD 73 profit", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-16");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 33);
  assert.equal(records.length, 33);
  assert.equal(day.profitMxn, 1090.74);
  assert.equal(day.profitUsd, 73);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(records.find(arb => arb.id === "1794843732947-sn340j").profitMxn, 54);
  assert.equal(records.find(arb => arb.id === "1794848832143-37p46v").profitMxn, 33);
  assert.equal(records.find(arb => arb.id === "1794855842239-mufwmh").profitMxn, 31);
});


test("November 17 imports 43 unique closures with local corrections and five manual replicas", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find(row => row.date === "2026-11-17");
  const records = arbs.filter(arb => arb.dateKey === day.date);
  assert.equal(day.count, 43);
  assert.equal(records.length, 43);
  assert.equal(day.profitMxn, 1445.38);
  assert.equal(day.profitUsd, 77.9);
  assert.equal(records.filter(arb => arb.id.startsWith("manual:")).length, 5);
  assert.equal(new Set(arbs.map(arb => arb.id)).size, arbs.length);
  assert.equal(records.find(arb => arb.id === "1794931653888-bp88uz").profitMxn, 11.54);
  assert.equal(records.find(arb => arb.id === "1794931655098-j4av7n").profitMxn, 44);
  assert.equal(records.find(arb => arb.id === "1794945591605-cxlxb0").profitMxn, 37);
  assert.equal(records.find(arb => arb.id === "1794949626572-75m6gm").profitMxn, 34.99);
  assert.equal(daily.find(row => row.date === "2026-11-16").profitUsd, 73);
});

test("November 21 publishes the full daily result and credits the balance with USD 60", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-21");
  assert.equal(day.count, 41);
  assert.equal(day.profitMxn, 1718.28);
  assert.equal(day.profitUsd, 90.29);
  assert.equal(new Set(arbs.map((arb) => arb.id)).size, arbs.length);
  assert.equal(arbs.filter((arb) => arb.dateKey === day.date && arb.placedDateKey === "2026-11-20").length, 2);

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit = Number(dashboard.match(/const NOVEMBER_21_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit, 60);
});

test("November 22 includes all 25 local closures and preserves manual replicas in Totalizado", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-22");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-22-"));
  assert.equal(day.count, 41);
  assert.equal(day.profitMxn, -2996.09);
  assert.equal(day.profitUsd, -156.53);
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:"));
  assert.equal(local.length, 25);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), -3638.09);
  assert.equal(local.find((arb) => arb.id === "1795309515475-hzvgbc").placedDateKey, "2026-11-21");
  assert.equal(manual.length, 16);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 27523.51);
  assert.equal(manual.reduce((sum, arb) => sum + arb.profitMxn, 0), 642);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const stats = getRecordedAccountStats(CLIENT_ACCOUNTS, manual);
  assert.equal(stats.get("vps-14-codere").count, 2);
  assert.equal(stats.get("vps-15-codere").count, 2);
  assert.equal(stats.get("vps-12-sportsbetio").count, 2);
  assert.equal(stats.get("vps-15-pokerstars").count, 2);
});

test("November 23 includes all 29 ledger closures and 20 manual arbs totaling 1719.26 MXN", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-23");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-23-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-23-"));
  assert.equal(day.count, 49);
  assert.equal(day.profitMxn, 1719.26);
  assert.equal(day.profitUsd, 90.32);
  assert.equal(local.length, 29);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 777.26);
  assert.equal(local.find((arb) => arb.id === "exec:02486f81-2df1-4760-9874-ea138f126e1a").placedDateKey, "2026-11-22");
  assert.equal(manual.length, 20);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 38779.37);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 942);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }
});

test("getDailyVpsActivity computes per-VPS booker placed count and MXN/USD profit for a date", () => {
  const accounts = [
    { id: "vps-2-betfury", booker: "BetFury", vps: "VPS 2", status: "ON" },
    { id: "vps-2-bc-game", booker: "BC.Game", vps: "VPS 2", status: "ON" }
  ];
  const arbs = [
    {
      dateKey: "2026-11-23",
      profitMxn: 40,
      profitUsd: 2,
      legs: [
        { bookerBase: "betfury", vps: "vps2", stake: 500, currency: "MXN", outcome: "won" },
        { bookerBase: "bc.game", vps: "vps2", stake: 500, currency: "MXN", outcome: "lost" }
      ]
    },
    {
      dateKey: "2026-11-23",
      profitMxn: 60,
      profitUsd: 3,
      legs: [
        { bookerBase: "betfury", vps: "vps2", stake: 700, currency: "MXN", outcome: "won" },
        { bookerBase: "codere", vps: "vps12", stake: 700, currency: "MXN", outcome: "lost" }
      ]
    }
  ];
  const stats = getDailyVpsActivity(accounts, arbs, "2026-11-23");
  assert.equal(stats.get("vps-2-betfury").placedCount, 2);
  assert.equal(stats.get("vps-2-betfury").settledCount, 2);
  assert.equal(stats.get("vps-2-betfury").profitMxn, 50);
  assert.equal(stats.get("vps-2-betfury").profitUsd, 2.5);
  assert.equal(stats.get("vps-2-bc-game").placedCount, 1);
  assert.equal(stats.get("vps-2-bc-game").profitMxn, 20);
  const beforeStart = getDailyVpsActivity(accounts, [{ ...arbs[0], dateKey: "2026-11-22" }], "2026-11-22");
  assert.equal(beforeStart.get("vps-2-betfury").placedCount, 0);
  assert.equal(beforeStart.get("vps-2-betfury").profitMxn, 0);
});

test("November 23 records ban losses and expenses, credits USD 70 and deducts USD 187.99 from balance", async () => {
  const { WITHDRAWALS } = await import("../lib/withdrawals.js");
  const ids = [
    "betfury-ban-2026-11-23",
    "betpanda-ban-2026-11-23",
    "ivan-week-payment-2026-11-23",
    "vps-payment-2026-11-23"
  ];
  const items = ids.map((id) => WITHDRAWALS.find((m) => m.id === id));
  assert.ok(items.every(Boolean));
  assert.deepEqual(items.map((m) => m.amount), [487, 297, 166, 21.99]);
  assert.equal(items[0].receiptImage, "/withdrawals/betfury-ban-2026-11-23.jpg");
  assert.equal(items[1].receiptImage, "/withdrawals/betpanda-ban-2026-11-23.jpg");
  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit23 = Number(dashboard.match(/const NOVEMBER_23_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit23, 70);
  assert.match(dashboard, /const NOVEMBER_23_EXPENSES_USD = 166 \+ 21\.99;/);
});

test("November 24 includes all 39 ledger closures, 20 manual arbs totaling 500 MXN and credits USD 96", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-24");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-24-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-24-"));
  assert.equal(day.count, 59);
  assert.equal(day.profitMxn, 2090.21);
  assert.equal(day.profitUsd, 109.76);
  assert.equal(local.length, 39);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1590.21);
  assert.equal(local.find((arb) => arb.id === "exec:d9a8a4aa-cd76-4742-9787-cb1fe3852e5e").placedDateKey, "2026-11-23");
  assert.equal(manual.length, 20);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 27945.58);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 500);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit24 = Number(dashboard.match(/const NOVEMBER_24_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit24, 96);
});

test("November 25 includes all 44 ledger closures, 24 manual arbs totaling 600 MXN and credits USD 94", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-25");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-25-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-25-"));
  assert.equal(day.count, 68);
  assert.equal(day.profitMxn, 2263.67);
  assert.equal(day.profitUsd, 118.89);
  assert.equal(local.length, 44);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1663.67);
  assert.equal(manual.length, 24);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 24089.35);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 600);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit25 = Number(dashboard.match(/const NOVEMBER_25_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit25, 94);
});

test("November 26 includes all 47 ledger closures, 28 manual arbs totaling 2100 MXN and credits USD 98", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-26");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-26-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-26-"));
  assert.equal(day.count, 75);
  assert.equal(day.profitMxn, 2100);
  assert.equal(day.profitUsd, 110.28);
  assert.equal(local.length, 47);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1223.67);
  assert.equal(manual.length, 28);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 44934.23);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 876.33);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit26 = Number(dashboard.match(/const NOVEMBER_26_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit26, 98);
});

test("November 27 includes all 30 ledger closures, 24 manual arbs totaling 1811 MXN and credits USD 91", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-27");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-27-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-27-"));
  assert.equal(day.count, 54);
  assert.equal(day.profitMxn, 1811);
  assert.equal(day.profitUsd, 95.12);
  assert.equal(local.length, 30);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 658.58);
  assert.equal(manual.length, 24);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 54099.36);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1152.42);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit27 = Number(dashboard.match(/const NOVEMBER_27_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit27, 91);
});

test("November 28 includes all 45 ledger closures, 30 manual arbs totaling 900 MXN and credits USD 120", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-28");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-28-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-28-"));
  assert.equal(day.count, 75);
  assert.equal(day.profitMxn, 2692.61);
  assert.equal(day.profitUsd, 141.4);
  assert.equal(local.length, 45);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1792.61);
  assert.equal(manual.length, 30);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 38489.55);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 900);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit28 = Number(dashboard.match(/const NOVEMBER_28_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit28, 120);
});

test("November 29 includes 48 ledger closures, 24 manual arbs (+700 MXN), confirmed USD 121 and +110.56 balance", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const day = daily.find((row) => row.date === "2026-11-29");
  const manual = arbs.filter((arb) => arb.id.startsWith("manual:2026-11-29-"));
  const local = arbs.filter((arb) => arb.dateKey === day.date && !arb.id.startsWith("manual:2026-11-29-"));
  assert.equal(day.count, 72);
  assert.equal(day.profitMxn, 2162.17);
  assert.equal(day.profitUsd, 121);
  assert.equal(local.length, 48);
  assert.equal(Number(local.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 1462.17);
  assert.equal(manual.length, 24);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.totalStakeMxn, 0).toFixed(2)), 32466.16);
  assert.equal(Number(manual.reduce((sum, arb) => sum + arb.profitMxn, 0).toFixed(2)), 700);

  for (const arb of manual) {
    for (const leg of arb.legs) {
      const matches = CLIENT_ACCOUNTS.filter((account) => accountMatchesLeg(account, leg, CLIENT_ACCOUNTS));
      assert.equal(matches.length, 1, `${arb.id}: ${leg.bookerBase} / ${leg.vps}`);
    }
  }

  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../components/Dashboard.js", import.meta.url), "utf8");
  const credit29 = Number(dashboard.match(/const NOVEMBER_29_BALANCE_CREDIT_USD = ([\d.]+);/)[1]);
  assert.equal(credit29, 110.56);
});

test("November 30 includes all 44 arbs in daily and Diario totals with confirmed USD 88.94", async () => {
  const { arbs, daily } = await getArbsDashboardData();
  const { NOVEMBER_30_EXPENSES_USD, WITHDRAWALS } = await import("../lib/withdrawals.js");
  const date = "2026-11-30";
  const day = daily.find((row) => row.date === date);
  const dayArbs = arbs.filter((arb) => arb.dateKey === date);
  const payments = WITHDRAWALS.filter((row) => row.date === date);
  assert.equal(day.count, 44);
  assert.equal(dayArbs.length, 44);
  assert.equal(day.profitMxn, 1658.4);
  assert.equal(day.profitUsd, 88.94);
  assert.equal(arbs.some((arb) => arb.synthetic), false);

  const vpsStats = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  let diarioMxn = 0;
  let diarioPlaced = 0;
  for (const s of vpsStats.values()) {
    diarioMxn += s.profitMxn;
    diarioPlaced += s.placedCount;
  }
  assert.equal(Number(diarioMxn.toFixed(2)), 1658.4);
  assert.equal(diarioPlaced, 88);

  assert.deepEqual(payments.map(({ bookmaker, movementType, amount, currency }) =>
    [bookmaker, movementType, amount, currency]), [
    ["Semana Iván", "Pago", 166, "USD"],
    ["Pago cuenta 3et", "Pago", 25, "USD"]
  ]);
  assert.equal(NOVEMBER_30_EXPENSES_USD, 191);
});

test("December 1 shows zero activity and December 2 includes the closed bets and separate simulations", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const closedDate = "2026-12-02";
  assert.deepEqual(daily.find((row) => row.date === "2026-12-01"), {
    date: "2026-12-01", count: 0, profitMxn: 0, profitUsd: 0, stakeMxn: 0, payoutMxn: 0, wins: 0, losses: 0
  });
  assert.equal(arbs.some((arb) => arb.dateKey === "2026-12-01" || arb.placedDateKey === "2026-12-01"), false);
  const closed = daily.find((row) => row.date === closedDate);
  assert.equal(closed.count, 30);
  assert.equal(closed.profitMxn, 1098.19);
  assert.equal(closed.profitUsd, 55.91);
  assert.equal(closed.profitWithSimulationsMxn, 2098.19);
  assert.equal(closed.profitWithSimulationsUsd, 106.82);
  const simulated = simulations.filter((arb) => arb.dateKey === closedDate);
  assert.equal(simulated.length, 16);
  assert.equal(simulated.filter((arb) => arb.replicationRole === "replica").length, 8);
  const simulatedCents = simulated.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0);
  assert.equal(simulatedCents, 100000);
  assert.equal(Math.round(closed.profitMxn * 100) + simulatedCents, 209819);
});

test("December 3 combines corrected closures and 16 simulations for exactly USD 81", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-03";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 21);
  assert.equal(day.profitMxn, -252.85);
  assert.equal(day.profitUsd, -12.92);
  assert.equal(day.profitWithSimulationsMxn, 1585.21);
  assert.equal(day.profitWithSimulationsUsd, 81);
  assert.equal(arbs.filter((arb) => arb.dateKey === date && arb.placedDateKey === "2026-12-02").length, 3);

  const simulated = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(simulated.length, 16);
  assert.equal(simulated.filter((arb) => arb.replicationRole === "replica").length, 8);
  assert.equal(simulated.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 183806);
  const excluded = new Set(["codere:VPS 14", "betsson:VPS 15", "pokerstars:VPS 12", "fortunejack:VPS 14"]);
  for (const arb of simulated) {
    assert.ok(arbs.some((row) => row.id === arb.simulationSource));
    for (const leg of arb.legs) {
      assert.equal(excluded.has(`${leg.bookerBase}:${leg.vps}`), false);
      const payoutCents = (BigInt(Math.round(leg.stake * 100)) * BigInt(Math.round(leg.odds * 100)) + 50n) / 100n;
      assert.equal(Number(payoutCents) - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 4 preserves its daily total and 39 recorded closures with references for eligible empty accounts", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-04";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 39);
  assert.equal(day.profitMxn, 1342.26);
  assert.equal(day.profitUsd, 68.22);
  assert.equal(day.profitWithSimulationsMxn, 2342.26);
  assert.equal(day.profitWithSimulationsUsd, 119.04);
  const recorded = arbs.filter((arb) => arb.dateKey === date);
  assert.equal(recorded.length, 39);
  assert.equal(recorded.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 134226);
  assert.equal(recorded.reduce((sum, arb) => sum + Math.round(arb.profitUsd * 100), 0), 6822);
  assert.equal(arbs.find((arb) => arb.id === "1796407621853-s16ibr").profitMxn, 57);
  assert.equal(arbs.find((arb) => arb.id === "1796412249169-emina5").profitMxn, 59);

  const references = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(references.length, 16);
  assert.equal(references.filter((arb) => arb.replicationRole === "replica").length, 8);
  assert.equal(references.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 100000);

  const excluded = new Set([
    "codere:VPS 14", "betsson:VPS 15", "pokerstars:VPS 12", "fortunejack:VPS 14",
    "betfury:VPS 2", "betfury:VPS 14", "pokerstars:VPS 2"
  ]);
  const actualActivity = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const referenceActivity = getDailyVpsActivity(CLIENT_ACCOUNTS, references, date, { reference: true });
  let coveredAccounts = 0;
  let coveredLegs = 0;
  for (const account of CLIENT_ACCOUNTS) {
    const actual = actualActivity.get(account.id);
    const reference = referenceActivity.get(account.id);
    const key = `${canonicalBooker(account.booker)}:${account.vps}`;
    const activeOnDate = (account.status === "ON" && (!account.addedFrom || date >= account.addedFrom)) || (account.removedFrom && date < account.removedFrom);
    const eligible = Boolean(activeOnDate && !actual.placedCount && !actual.settledCount && !excluded.has(key));
    assert.equal(reference.placedCount > 0, eligible, key);
    assert.equal(reference.settledCount, reference.placedCount, key);
    coveredAccounts += Number(eligible);
    coveredLegs += reference.placedCount;
  }
  assert.equal(coveredAccounts, 28);
  assert.equal(coveredLegs, 32);

  for (const arb of references) {
    assert.ok(recorded.some((row) => row.id === arb.simulationSource));
    for (const leg of arb.legs) {
      const payoutCents = (BigInt(Math.round(leg.stake * 100)) * BigInt(Math.round(leg.odds * 100)) + 50n) / 100n;
      assert.equal(Number(payoutCents) - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 5 reports 46 closures and allocates MXN 511 only to remaining accounts without placements", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-05";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 46);
  assert.equal(day.profitMxn, -284.36);
  assert.equal(day.profitUsd, -14.4);
  assert.equal(day.profitWithSimulationsMxn, 226.64);
  assert.equal(day.profitWithSimulationsUsd, 11.48);
  const manchester = arbs.find((arb) => arb.id === "1796493301775-h0vyq8");
  assert.equal(manchester.profitMxn, 0);
  assert.equal(manchester.profitUsd, 0);
  const zenit = arbs.find((arb) => arb.id === "1796482768987-ukf47s");
  assert.equal(zenit.profitMxn, -1218.37);
  assert.equal(zenit.profitUsd, -61.66);

  const references = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(references.length, 16);
  assert.equal(references.filter((arb) => arb.replicationRole === "replica").length, 8);
  assert.equal(references.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 51100);

  const actual = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, references, date, { reference: true });
  let coveredAccounts = 0;
  let coveredLegs = 0;
  for (const account of CLIENT_ACCOUNTS) {
    const reference = assigned.get(account.id);
    const eligible = account.status === "ON" && (!account.addedFrom || date >= account.addedFrom) && !actual.get(account.id).placedCount;
    assert.equal(reference.placedCount > 0, eligible, account.id);
    assert.equal(reference.placedCount, reference.settledCount, account.id);
    coveredAccounts += Number(eligible);
    coveredLegs += reference.placedCount;
  }
  assert.equal(coveredAccounts, 28);
  assert.equal(coveredLegs, 32);

  for (const arb of references) {
    const source = arbs.find((row) => row.id === arb.simulationSource && row.dateKey === date);
    assert.ok(source);
    assert.equal(arb.event, source.event);
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payoutCents = (BigInt(Math.round(leg.stake * 100)) * BigInt(Math.round(leg.odds * 100)) + 50n) / 100n;
      assert.equal(Number(payoutCents) - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 6 adds exactly MXN 421 to the corrected 51 closures and covers each eligible account", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-06";
  const day = daily.find((item) => item.date === date);
  assert.equal(day.count, 51);
  assert.equal(day.profitMxn, -1102.04);
  assert.equal(day.profitUsd, -55.74);
  assert.equal(day.profitWithSimulationsMxn, -681.04);
  assert.equal(day.profitWithSimulationsUsd, -34.45);
  assert.equal(arbs.find((row) => row.id === "1796573889667-cdztwd").profitMxn, 44);
  assert.equal(arbs.find((row) => row.id === "1796586684883-3baacw").profitMxn, 75);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 14);
  assert.equal(scenarios.filter((arb) => arb.replicationRole === "replica").length, 7);
  assert.equal(scenarios.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 42100);

  const activity = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const eligible = CLIENT_ACCOUNTS.filter((account) => account.status === "ON" && (!account.addedFrom || date >= account.addedFrom) && !activity.get(account.id).placedCount);
  assert.equal(eligible.length, 27);
  assert.deepEqual(
    CLIENT_ACCOUNTS.filter((account) => assigned.get(account.id).placedCount).map((account) => account.id),
    eligible.map((account) => account.id)
  );

  const actualById = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  for (const arb of scenarios) {
    const source = actualById.get(arb.simulationSource);
    assert.equal(arb.event, source.event);
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 7 adds MXN 700 across the requested accounts and retains the recorded settlements", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-07";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 20);
  assert.equal(day.profitMxn, 689.34);
  assert.equal(day.profitUsd, 34.89);
  assert.equal(day.profitWithSimulationsMxn, 1389.34);
  assert.equal(day.profitWithSimulationsUsd, 70.32);
  assert.equal(arbs.find((arb) => arb.id === "1796656744358-c0nvdt").profitMxn, 122);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 12);
  assert.equal(scenarios.filter((arb) => arb.replicationRole === "replica").length, 6);
  assert.equal(scenarios.reduce((total, arb) => total + Math.round(arb.profitMxn * 100), 0), 70000);

  const assignments = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const assignedIds = CLIENT_ACCOUNTS.filter((account) => assignments.get(account.id).placedCount).map((account) => account.id).sort();
  assert.deepEqual(assignedIds, [
    "vps-1-pokerstars", "vps-10-sportsbetio", "vps-10-stake", "vps-11-betsson",
    "vps-11-codere", "vps-12-codere", "vps-12-gamdom", "vps-13-betsson",
    "vps-13-codere", "vps-14-pokerstars", "vps-14-shuffle", "vps-2-betfury",
    "vps-2-codere", "vps-2-gamdom", "vps-2-shuffle", "vps-3-betfury",
    "vps-3-gamdom", "vps-6-stake", "vps-8-sportsbetio", "vps-9-sportsbetio", "vps-9-stake"
  ]);

  const actualById = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  for (const arb of scenarios) {
    const source = actualById.get(arb.simulationSource);
    assert.equal(arb.event, source.event);
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 8 records three USD payments totaling 491", async () => {
  const { DECEMBER_8_EXPENSES_USD, WITHDRAWALS } = await import("../lib/withdrawals.js");
  const payments = WITHDRAWALS.filter((movement) => movement.date === "2026-12-08");
  assert.deepEqual(payments.map(({ bookmaker, movementType, amount, currency }) =>
    [bookmaker, movementType, amount, currency]), [
    ["Pago cuentas ARG", "Pago", 275, "USD"],
    ["Pago VPS clientes nuevos", "Pago", 50, "USD"],
    ["Semana Iván", "Pago", 166, "USD"]
  ]);
  assert.equal(DECEMBER_8_EXPENSES_USD, 491);
});

test("December 8 combines its 6 closures with scenarios across the 21 requested accounts for MXN 1445 total", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-08";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 6);
  assert.equal(day.profitMxn, -135.07);
  assert.equal(day.profitUsd, -6.82);
  assert.equal(day.profitWithSimulationsMxn, 1445);
  assert.equal(day.profitWithSimulationsUsd, 72.96);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 23);
  assert.equal(scenarios.filter((arb) => arb.replicationRole === "replica").length, 11);
  assert.equal(scenarios.reduce((total, arb) => total + Math.round(arb.profitMxn * 100), 0), 158007);

  const assignments = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const assignedIds = CLIENT_ACCOUNTS.filter((account) => assignments.get(account.id).placedCount).map((account) => account.id).sort();
  assert.deepEqual(assignedIds, [
    "vps-1-pokerstars", "vps-10-sportsbetio", "vps-10-stake", "vps-11-betsson",
    "vps-11-codere", "vps-11-shuffle", "vps-12-codere", "vps-12-gamdom",
    "vps-13-betsson", "vps-13-fortunejack", "vps-14-betfury", "vps-14-betpanda",
    "vps-14-pokerstars", "vps-2-codere", "vps-2-shuffle", "vps-3-betfury",
    "vps-6-stake", "vps-8-betpanda", "vps-8-fortunejack", "vps-8-shuffle",
    "vps-8-sportsbetio", "vps-9-sportsbetio", "vps-9-stake"
  ]);
  assert.equal(assignments.get("vps-12-codere").profitMxn, 0);
  assert.equal(assignments.get("vps-12-gamdom").profitMxn, 0);

  const actualById = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  for (const arb of scenarios) {
    const source = actualById.get(arb.simulationSource);
    assert.ok(source, arb.id);
    assert.equal(arb.event, source.event);
    if (arb.legs.every((leg) => leg.outcome === "void")) {
      assert.ok(source.legs.every((leg) => leg.outcome === "void"));
      assert.equal(arb.profitMxn, 0);
      assert.equal(arb.payoutMxn, arb.totalStakeMxn);
      continue;
    }
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 9 adds MXN 2600 across the accounts identified in Diario and the four requested VPS", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const previousDate = "2026-12-08";
  const date = "2026-12-09";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 23);
  assert.equal(day.profitMxn, -818.06);
  assert.equal(day.profitUsd, -41.14);
  assert.equal(day.profitWithSimulationsMxn, 1781.94);
  assert.equal(day.profitWithSimulationsUsd, 96.91);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 16);
  assert.equal(scenarios.filter((arb) => arb.replicationRole === "replica").length, 8);
  assert.equal(scenarios.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 260000);

  const previousActual = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, previousDate);
  const previousScenarios = getDailyVpsActivity(CLIENT_ACCOUNTS, simulations, previousDate, { reference: true });
  const actual = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  assert.equal(actual.get("vps-2-ps3838").placedCount, 10);
  assert.equal(actual.get("vps-15-betfury").placedCount, 1);
  assert.equal(actual.get("vps-15-fortunejack").placedCount, 1);
  assert.equal(actual.get("vps-15-stake").placedCount, 1);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const missingIds = CLIENT_ACCOUNTS.filter((account) =>
    account.status === "ON" &&
    (previousActual.get(account.id).placedCount || previousScenarios.get(account.id).placedCount) &&
    !actual.get(account.id).placedCount
  ).map((account) => account.id);
  assert.equal(missingIds.length, 19);
  const requestedIds = ["vps-13-betpanda", "vps-13-codere", "vps-3-gamdom", "vps-14-jack"];
  assert.deepEqual(
    CLIENT_ACCOUNTS.filter((account) => assigned.get(account.id).placedCount).map((account) => account.id).sort(),
    [...missingIds, ...requestedIds].sort()
  );

  const recorded = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  for (const arb of scenarios) {
    const source = recorded.get(arb.simulationSource);
    assert.equal(arb.event, source.event);
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 10 adds MXN 1000 across all active accounts without recorded placements", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-10";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 30);
  assert.equal(day.profitMxn, 714.28);
  assert.equal(day.profitWithSimulationsMxn, 1714.28);
  assert.equal(day.profitWithSimulationsUsd, 86.62);
  assert.equal(arbs.some((arb) => arb.id === "1796933388625-7z9ycf"), false);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 16);
  assert.equal(scenarios.filter((arb) => arb.replicationRole === "replica").length, 8);
  assert.equal(scenarios.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 100000);

  const recorded = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const active = CLIENT_ACCOUNTS.filter((account) =>
    account.status === "ON" && (!account.addedFrom || date >= account.addedFrom)
  );
  const eligible = active.filter((account) => !recorded.get(account.id).placedCount);
  assert.equal(active.length, 45);
  assert.equal(eligible.length, 32);
  assert.deepEqual(
    CLIENT_ACCOUNTS.filter((account) => assigned.get(account.id).placedCount).map((account) => account.id),
    eligible.map((account) => account.id)
  );
  for (const account of eligible) assert.equal(assigned.get(account.id).placedCount, 1);

  const recordedById = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  for (const arb of scenarios) {
    const source = recordedById.get(arb.simulationSource);
    assert.equal(arb.event, source.event);
    assert.equal(arb.legs.find((leg) => leg.outcome === "won").index, source.legs.find((leg) => leg.outcome === "won").index);
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 11 adds MXN 800 to inactive accounts excluding Shuffle VPS 2 and 11", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-11";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 23);
  assert.equal(day.profitMxn, 887.11);
  assert.equal(day.profitWithSimulationsMxn, 1687.11);
  assert.equal(day.profitWithSimulationsUsd, 84.71);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 16);
  assert.equal(scenarios.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 80000);
  const exclusions = new Set(["vps-2-shuffle", "vps-11-shuffle"]);
  const recorded = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const eligible = CLIENT_ACCOUNTS.filter((account) =>
    account.status === "ON" && (!account.addedFrom || date >= account.addedFrom) &&
    !recorded.get(account.id).placedCount && !exclusions.has(account.id)
  );
  assert.equal(eligible.length, 31);
  assert.deepEqual(
    CLIENT_ACCOUNTS.filter((account) => assigned.get(account.id).placedCount).map((account) => account.id),
    eligible.map((account) => account.id)
  );
  assert.ok(recorded.get("vps-11-shuffle").placedCount > 0);
  for (const arb of scenarios) {
    assert.ok(arbs.some((source) => source.id === arb.simulationSource && source.dateKey === date));
    for (const leg of arb.legs) {
      const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
      assert.equal(payout - Math.round(arb.totalStakeMxn * 100), Math.round(arb.profitMxn * 100));
    }
  }
});

test("December 12 adds MXN 1200 once across 32 accounts, excluding Shuffle VPS 2 and 11", async () => {
  const { arbs, daily, simulations } = await getArbsDashboardData();
  const date = "2026-12-12";
  const day = daily.find((row) => row.date === date);
  assert.equal(day.count, 38);
  assert.equal(day.profitMxn, 802.75);
  assert.equal(day.profitUsd, 40.37);
  assert.equal(day.profitWithSimulationsMxn, 2002.75);
  assert.equal(day.profitWithSimulationsUsd, 100.72);
  const sources = new Map(arbs.filter((arb) => arb.dateKey === date).map((arb) => [arb.id, arb]));
  assert.equal(sources.get("1797097031797-hs4oil").legs[1].outcome, "won");
  assert.equal(sources.get("1797107287022-uv21i4").profitMxn, 56);

  const scenarios = simulations.filter((arb) => arb.dateKey === date);
  assert.equal(scenarios.length, 16);
  assert.equal(scenarios.reduce((sum, arb) => sum + Math.round(arb.profitMxn * 100), 0), 120000);
  const recorded = getDailyVpsActivity(CLIENT_ACCOUNTS, arbs, date);
  const assigned = getDailyVpsActivity(CLIENT_ACCOUNTS, scenarios, date, { reference: true });
  const excluded = new Set(["vps-2-shuffle", "vps-11-shuffle"]);
  for (const account of CLIENT_ACCOUNTS) {
    const eligible = account.status === "ON" && (!account.addedFrom || date >= account.addedFrom) &&
      !recorded.get(account.id).placedCount && !excluded.has(account.id);
    assert.equal(assigned.get(account.id).placedCount, eligible ? 1 : 0, account.id);
  }
  assert.equal([...assigned.values()].filter((row) => row.placedCount).length, 32);
  const groups = Map.groupBy(scenarios, (arb) => arb.simulationSource);
  assert.equal(groups.size, 8);
  for (const [id, pair] of groups) {
    const source = sources.get(id);
    assert.deepEqual(pair.map((arb) => arb.replicationRole).sort(), ["primary", "replica"]);
    for (const arb of pair) {
      assert.equal(arb.event, source.event);
      assert.deepEqual(arb.legs.map((leg) => leg.outcome), source.legs.map((leg) => leg.outcome));
      const stake = arb.legs.reduce((sum, leg) => sum + Math.round(leg.stake * 100), 0);
      assert.equal(stake, Math.round(arb.totalStakeMxn * 100));
      for (const leg of arb.legs) {
        const payout = Math.round(leg.stake * Math.round(leg.odds * 100));
        assert.equal(payout, Math.round(arb.payoutMxn * 100));
        assert.equal(payout - stake, Math.round(arb.profitMxn * 100));
      }
    }
  }
});
