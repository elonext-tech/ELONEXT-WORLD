/** Financial calculations with rates per period as decimals (0.01 = 1%). */
export function npv(rate, flows) {
  return flows.reduce((s, f, t) => s + f / (1 + rate) ** t, 0);
}

/** IRR by bisection between -99% and 1000% per period; null if no sign change. */
export function irr(flows) {
  let lo = -0.99;
  let hi = 10;
  let flo = npv(lo, flows);
  if (flo * npv(hi, flows) > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fm = npv(mid, flows);
    if (Math.abs(fm) < 1e-9) return mid;
    if (flo * fm < 0) hi = mid;
    else { lo = mid; flo = fm; }
  }
  return (lo + hi) / 2;
}

export function paybackPeriod(flows) {
  let acc = 0;
  for (let t = 0; t < flows.length; t++) {
    const prev = acc;
    acc += flows[t];
    if (acc >= 0 && t > 0) return t - 1 + -prev / flows[t];
  }
  return null;
}

const round2 = (x) => Math.round(x * 100) / 100;

/** Price (French) amortization: constant payment. */
export function price(principal, rate, n) {
  const pmt = rate === 0 ? principal / n : (principal * rate) / (1 - (1 + rate) ** -n);
  let bal = principal;
  const rows = [];
  for (let k = 1; k <= n; k++) {
    const interest = bal * rate;
    const amort = pmt - interest;
    bal -= amort;
    rows.push({ k, payment: round2(pmt), interest: round2(interest), amort: round2(amort), balance: round2(Math.max(bal, 0)) });
  }
  return rows;
}

/** SAC amortization: constant principal. */
export function sac(principal, rate, n) {
  const amort = principal / n;
  let bal = principal;
  const rows = [];
  for (let k = 1; k <= n; k++) {
    const interest = bal * rate;
    bal -= amort;
    rows.push({ k, payment: round2(amort + interest), interest: round2(interest), amort: round2(amort), balance: round2(Math.max(bal, 0)) });
  }
  return rows;
}

export const totalPaid = (rows) => round2(rows.reduce((s, r) => s + r.payment, 0));
