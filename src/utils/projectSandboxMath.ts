// Pure, unit-aware financial calculation functions for Project Sandboxes.
// Every simulation uses explicitly labeled illustrative/pedagogical inputs.

export interface IpoEventDayObservation {
  day: -2 | -1 | 0 | 1 | 2;
  observedReturnPct: number;
  marketReturnPct: number;
  expectedReturnPct: number;
  abnormalReturnPct: number;
  cumulativeAbnormalReturnPct: number;
}

export interface IpoEventStudyResult {
  beta: number;
  riskFreeDailyPct: number;
  days: IpoEventDayObservation[];
  eventDayArPct: number;
  carPct: number; // Exact sum of the 5 daily abnormal returns AR(-2)..AR(+2)
}

/**
 * Computes a genuine 5-day event study window [-2, +2] using CAPM expected returns:
 *   E[R_i,t] = R_f + beta * (R_m,t - R_f)
 *   AR_t     = R_i,t - E[R_i,t]
 *   CAR[-2,+2] = sum_{t=-2}^{+2} AR_t
 *
 * When full 5-day arrays are supplied, uses them directly.
 * Otherwise builds an explicit, inspectable 5-day illustrative series around the
 * user-selected event-day (t=0) observed and market returns.
 */
export function computeIpoEventStudy(params: {
  beta: number;
  eventDayMarketReturnPct: number;
  eventDayObservedReturnPct: number;
  riskFreeDailyPct?: number;
  customWindow?: {
    day: -2 | -1 | 0 | 1 | 2;
    observedReturnPct: number;
    marketReturnPct: number;
  }[];
}): IpoEventStudyResult {
  const {
    beta,
    eventDayMarketReturnPct,
    eventDayObservedReturnPct,
    riskFreeDailyPct = 0.01,
    customWindow,
  } = params;

  const rawWindow: { day: -2 | -1 | 0 | 1 | 2; observedReturnPct: number; marketReturnPct: number }[] =
    customWindow ?? [
      { day: -2, observedReturnPct: 0.40, marketReturnPct: 0.20 },
      { day: -1, observedReturnPct: 0.10, marketReturnPct: 0.20 },
      { day: 0, observedReturnPct: eventDayObservedReturnPct, marketReturnPct: eventDayMarketReturnPct },
      { day: 1, observedReturnPct: -0.10, marketReturnPct: 0.20 },
      { day: 2, observedReturnPct: 0.20, marketReturnPct: 0.20 },
    ];

  let runningCar = 0;
  const days: IpoEventDayObservation[] = rawWindow.map((obs) => {
    const expectedReturnPct = riskFreeDailyPct + beta * (obs.marketReturnPct - riskFreeDailyPct);
    const abnormalReturnPct = obs.observedReturnPct - expectedReturnPct;
    runningCar += abnormalReturnPct;
    return {
      day: obs.day,
      observedReturnPct: Number(obs.observedReturnPct.toFixed(4)),
      marketReturnPct: Number(obs.marketReturnPct.toFixed(4)),
      expectedReturnPct: Number(expectedReturnPct.toFixed(4)),
      abnormalReturnPct: Number(abnormalReturnPct.toFixed(4)),
      cumulativeAbnormalReturnPct: Number(runningCar.toFixed(4)),
    };
  });

  const eventDay = days.find((d) => d.day === 0) ?? days[2];
  const carPct = days.reduce((acc, d) => acc + d.abnormalReturnPct, 0);

  return {
    beta,
    riskFreeDailyPct,
    days,
    eventDayArPct: Number(eventDay.abnormalReturnPct.toFixed(4)),
    carPct: Number(carPct.toFixed(4)),
  };
}

export interface TmsaStressTestResult {
  budgetedCapexMMad: number;
  actualCapexMMad: number;
  varianceMMad: number;
  variancePct: number;
  financingRatePct: number;
  dscr: number;
}

/**
 * Port infrastructure CAPEX budget variance & DSCR stress test (synthetic/illustrative).
 * All inputs are in their actual modeled financial units: M MAD and %.
 */
export function computeTmsaStressTest(params: {
  budgetedCapexMMad: number; // e.g. 80 .. 250 M MAD
  costOverrunPct: number; // e.g. -10 .. +30 %
  financingRatePct: number; // e.g. 3.0 .. 10.0 %
}): TmsaStressTestResult {
  const { budgetedCapexMMad, costOverrunPct, financingRatePct } = params;
  const actualCapexMMad = budgetedCapexMMad * (1 + costOverrunPct / 100);
  const varianceMMad = actualCapexMMad - budgetedCapexMMad;
  // Baseline operating cash flow sized for 1.85x DSCR at 4.5% rate and 0% overrun
  const baselineDebtService = budgetedCapexMMad * (0.045 + 0.08);
  const operatingCf = baselineDebtService * 1.85;
  const stressedDebtService = actualCapexMMad * (financingRatePct / 100 + 0.08);
  const dscr = Math.max(0.4, operatingCf / Math.max(1e-6, stressedDebtService));

  return {
    budgetedCapexMMad: Number(budgetedCapexMMad.toFixed(2)),
    actualCapexMMad: Number(actualCapexMMad.toFixed(2)),
    varianceMMad: Number(varianceMMad.toFixed(2)),
    variancePct: Number(costOverrunPct.toFixed(2)),
    financingRatePct: Number(financingRatePct.toFixed(2)),
    dscr: Number(dscr.toFixed(2)),
  };
}

export interface InvestmentFinancingResult {
  equityPct: number;
  debtPct: number;
  leasingPct: number;
  waccPct: number;
  npvKMad: number;
  discountedPaybackYears: number | null;
}

/**
 * Financing mix (Equity / Bank Debt / Leasing) WACC & 5-year NPV calculator.
 * Inputs are in direct financial units (% and kMAD).
 */
export function computeInvestmentFinancingNpv(params: {
  equityPct: number; // 15 .. 85 %
  debtPct: number; // 5 .. 70 %
  annualCashFlowKMad: number; // 25 .. 90 kMAD
  initialCapexKMad?: number;
  horizonYears?: number;
  costOfEquityPct?: number;
  costOfDebtPct?: number;
  costOfLeasingPct?: number;
  taxRate?: number;
}): InvestmentFinancingResult {
  const {
    initialCapexKMad = 150,
    horizonYears = 5,
    costOfEquityPct = 11.0,
    costOfDebtPct = 5.8,
    costOfLeasingPct = 7.2,
    taxRate = 0.2,
  } = params;

  const equityPct = Math.max(15, Math.min(85, params.equityPct));
  const debtPct = Math.max(5, Math.min(100 - equityPct, params.debtPct));
  const leasingPct = Math.max(0, 100 - equityPct - debtPct);

  const waccPct =
    (equityPct * costOfEquityPct +
      debtPct * costOfDebtPct * (1 - taxRate) +
      leasingPct * costOfLeasingPct * (1 - taxRate)) /
    100;
  const r = waccPct / 100;

  let npv = -initialCapexKMad;
  let cum = -initialCapexKMad;
  let discountedPaybackYears: number | null = null;

  for (let t = 1; t <= horizonYears; t++) {
    const pv = params.annualCashFlowKMad / Math.pow(1 + r, t);
    const prevCum = cum;
    cum += pv;
    npv += pv;
    if (discountedPaybackYears === null && cum >= 0 && pv > 0) {
      discountedPaybackYears = Number((t - 1 + Math.abs(prevCum) / pv).toFixed(2));
    }
  }

  return {
    equityPct,
    debtPct,
    leasingPct,
    waccPct: Number(waccPct.toFixed(2)),
    npvKMad: Number(npv.toFixed(2)),
    discountedPaybackYears,
  };
}

export interface WorkingCapitalResult {
  dsoDays: number;
  dpoDays: number;
  dioDays: number;
  bfrDays: number;
  cashImpactKMad: number;
  ebitdaMarginPct: number;
}

/**
 * Corporate working capital (BFR) sensitivity in direct units (days and %).
 * BFR (days) = DSO + DIO - DPO.
 * Cash impact relative to a 45-day benchmark BFR at dailyRevenueKMad per day.
 */
export function computeWorkingCapitalSensitivity(params: {
  dsoDays: number; // 30 .. 120 days
  dpoDays: number; // 20 .. 90 days
  ebitdaMarginPct: number; // 5 .. 30 %
  dioDays?: number;
  benchmarkBfrDays?: number;
  dailyRevenueKMad?: number;
}): WorkingCapitalResult {
  const {
    dsoDays,
    dpoDays,
    ebitdaMarginPct,
    dioDays = 28,
    benchmarkBfrDays = 45,
    dailyRevenueKMad = 1.4,
  } = params;

  const bfrDays = dsoDays + dioDays - dpoDays;
  const cashImpactKMad = (benchmarkBfrDays - bfrDays) * dailyRevenueKMad;

  return {
    dsoDays,
    dpoDays,
    dioDays,
    bfrDays,
    cashImpactKMad: Number(cashImpactKMad.toFixed(2)),
    ebitdaMarginPct: Number(ebitdaMarginPct.toFixed(1)),
  };
}
