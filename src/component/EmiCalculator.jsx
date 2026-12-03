import { useMemo, useState } from "react";
import { Field, Slider } from "../component/FormField";
import {
  DEFAULTS,
  LIMITS,
  formatINR,
  calculateEmi,
  buildYearlySchedule,
  validateField,
} from "../component/emi";
import "../../src/EmiCalculator.css";


export default function EmiCalculator() {
  const [values, setValues] = useState(DEFAULTS);
  const [unit, setUnit] = useState("years"); // "years" | "months"
  const [touched, setTouched] = useState({}); // show errors only after a field is visited
  const [showSchedule, setShowSchedule] = useState(false);

  // ---- validation ----
  const errors = {
    amount: validateField("amount", values.amount, unit),
    rate: validateField("rate", values.rate, unit),
    tenure: validateField("tenure", values.tenure, unit),
  };
  const isValid = !errors.amount && !errors.rate && !errors.tenure;

  // ---- calculation (only runs when inputs are valid) ----
  const result = useMemo(() => {
    if (!isValid) return null;

    const principal = Number(values.amount);
    const rate = Number(values.rate);
    const months =
      unit === "years" ? Number(values.tenure) * 12 : Number(values.tenure);

    const { emi, totalPayment, totalInterest } = calculateEmi(principal, rate, months);
    const schedule = buildYearlySchedule(principal, rate, months, emi);

    return { principal, months, emi, totalPayment, totalInterest, schedule };
  }, [values, unit, isValid]);

  // ---- handlers ----
  const handleChange = (field) => (e) => {
    // keep only digits and one decimal point
    let v = e.target.value.replace(/[^0-9.]/g, "");
    const firstDot = v.indexOf(".");
    if (firstDot !== -1) {
      v = v.slice(0, firstDot + 1) + v.slice(firstDot + 1).replace(/\./g, "");
    }
    if (field === "tenure") v = v.replace(/\./g, ""); // tenure = whole numbers
    setValues((prev) => ({ ...prev, [field]: v }));
  };

  const handleBlur = (field) => () =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const setField = (field, value) =>
    setValues((prev) => ({ ...prev, [field]: String(value) }));

  const changeUnit = (next) => {
    if (next === unit) return;
    const n = Number(values.tenure);
    let converted = values.tenure;
    if (Number.isFinite(n) && n > 0) {
      converted = String(
        next === "months" ? Math.round(n * 12) : Math.max(1, Math.round(n / 12))
      );
    }
    setUnit(next);
    setField("tenure", converted);
  };

  const reset = () => {
    setValues(DEFAULTS);
    setUnit("years");
    setTouched({});
    setShowSchedule(false);
  };

  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;
  const tenureLimit = LIMITS[unit];

  return (
    <div className="emi">
      <header className="emi__head">
        <h1>Loan EMI calculator</h1>
        <p>
          Enter your loan details to see your monthly instalment and what the
          loan costs in interest.
        </p>
      </header>

      <div className="emi__grid">
        {/* ---------- left: inputs ---------- */}
        <section className="panel" aria-labelledby="inputs-title">
          <h2 id="inputs-title" className="panel__title">Loan details</h2>

          <Field
            id="amount"
            label="Loan amount"
            prefix="₹"
            value={values.amount}
            error={touched.amount && errors.amount}
            hint={!errors.amount ? formatINR(Number(values.amount)) : ""}
            onChange={handleChange("amount")}
            onBlur={handleBlur("amount")}
          />
          <Slider
            label="Loan amount"
            {...LIMITS.amount}
            value={Number(values.amount) || LIMITS.amount.min}
            onChange={(v) => setField("amount", v)}
            display={formatINR}
          />

          <Field
            id="rate"
            label="Interest rate (per year)"
            suffix="%"
            value={values.rate}
            error={touched.rate && errors.rate}
            onChange={handleChange("rate")}
            onBlur={handleBlur("rate")}
          />
          <Slider
            label="Interest rate"
            {...LIMITS.rate}
            value={Number(values.rate) || LIMITS.rate.min}
            onChange={(v) => setField("rate", Math.round(v * 10) / 10)}
            display={(v) => `${v}%`}
          />

          <Field
            id="tenure"
            label="Loan tenure"
            inputMode="numeric"
            value={values.tenure}
            error={touched.tenure && errors.tenure}
            onChange={handleChange("tenure")}
            onBlur={handleBlur("tenure")}
            addon={
              <div className="seg" role="group" aria-label="Tenure unit">
                {["years", "months"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    className={unit === u ? "is-on" : ""}
                    aria-pressed={unit === u}
                    onClick={() => changeUnit(u)}
                  >
                    {u === "years" ? "Years" : "Months"}
                  </button>
                ))}
              </div>
            }
          />
          <Slider
            label="Tenure"
            min={tenureLimit.min}
            max={tenureLimit.max}
            step={tenureLimit.step}
            value={Number(values.tenure) || tenureLimit.min}
            onChange={(v) => setField("tenure", v)}
            display={(v) => `${v} ${unit}`}
          />

          <button type="button" className="btn-ghost" onClick={reset}>
            Reset to defaults
          </button>
        </section>

        {/* ---------- right: results ---------- */}
        <section
          className="panel panel--result"
          aria-live="polite"
          aria-labelledby="result-title"
        >
          <h2 id="result-title" className="panel__title">Your repayment</h2>

          {!result ? (
            <div className="empty">
              <p>Fix the highlighted fields to see your EMI.</p>
              <p className="empty__sub">
                Amount ₹1,000–₹10 crore, rate 0.1–40%, tenure up to 30 years.
              </p>
            </div>
          ) : (
            <>
              <div className="emi-figure">
                <span className="emi-figure__label">Monthly EMI</span>
                <span className="emi-figure__value">{formatINR(result.emi)}</span>
                <span className="emi-figure__note">for {result.months} months</span>
              </div>

              <div
                className="split"
                role="img"
                aria-label={`Principal ${(100 - interestShare).toFixed(0)} percent, interest ${interestShare.toFixed(0)} percent`}
              >
                <div className="split__p" style={{ width: `${100 - interestShare}%` }} />
                <div className="split__i" style={{ width: `${interestShare}%` }} />
              </div>

              <dl className="stats">
                <div>
                  <dt><i className="dot dot--p" /> Principal</dt>
                  <dd>{formatINR(result.principal)}</dd>
                </div>
                <div>
                  <dt><i className="dot dot--i" /> Total interest</dt>
                  <dd>{formatINR(result.totalInterest)}</dd>
                </div>
                <div className="stats__total">
                  <dt>Total payable</dt>
                  <dd>{formatINR(result.totalPayment)}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn-link"
                aria-expanded={showSchedule}
                onClick={() => setShowSchedule((s) => !s)}
              >
                {showSchedule ? "Hide yearly breakdown" : "Show yearly breakdown"}
              </button>

              {showSchedule && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Principal paid</th>
                        <th>Interest paid</th>
                        <th>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.schedule.map((row) => (
                        <tr key={row.year}>
                          <td>{row.year}</td>
                          <td>{formatINR(row.principal)}</td>
                          <td>{formatINR(row.interest)}</td>
                          <td>{formatINR(row.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <p className="emi__foot">
        EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where r is the monthly rate and
        n the number of months. Figures are estimates; your lender's final
        numbers may differ slightly.
      </p>
    </div>
  );
}
