export const DEFAULTS = { amount: "500000", rate: "9.5", tenure: "5" };

export const LIMITS = {
  amount: { min: 1000, max: 100000000, step: 1000 },
  rate: { min: 0.1, max: 50, step: 0.1 },
  years: { min: 1, max: 50, step: 1 },
  months: { min: 1, max: 360, step: 1 },
};

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (value) => inrFormatter.format(value);

// EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
//   P = loan amount, r = monthly rate, n = number of months
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;
  return { emi, totalPayment, totalInterest };
}

// Year-by-year split of principal / interest and the remaining balance.
export function buildYearlySchedule(principal, annualRate, months, emi) {
  const r = annualRate / 12 / 100;
  let balance = principal;
  const rows = [];

  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const principalPaid = emi - interest;
    balance = Math.max(balance - principalPaid, 0);

    const index = Math.ceil(m / 12) - 1;
    if (!rows[index]) {
      rows[index] = { year: index + 1, principal: 0, interest: 0, balance: 0 };
    }
    rows[index].principal += principalPaid;
    rows[index].interest += interest;
    rows[index].balance = balance;
  }
  return rows;
}

// Returns an error message, or "" when the value is valid.
export function validateField(field, raw, unit) {
  const text = String(raw).trim();
  if (text === "") return "This field is required.";

  const n = Number(text);
  if (!Number.isFinite(n)) return "Enter a valid number.";

  const limit = field === "tenure" ? LIMITS[unit] : LIMITS[field];
  if (n < limit.min || n > limit.max) {
    if (field === "amount")
      return `Loan amount must be between ${formatINR(limit.min)} and ${formatINR(limit.max)}.`;
    if (field === "rate")
      return `Interest rate must be between ${limit.min}% and ${limit.max}%.`;
    return `Tenure must be between ${limit.min} and ${limit.max} ${unit}.`;
  }

  if (field === "tenure" && !Number.isInteger(n)) {
    return "Tenure must be a whole number.";
  }
  return "";
}
