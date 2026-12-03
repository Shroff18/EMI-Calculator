Loan EMI Calculator

A small React component that tells you how much you'll pay each month on a loan, and how much of the total goes to interest.

I built it for a coding task that asked for a loan EMI calculator with inputs for amount, interest rate and tenure, input validation, and outputs for the monthly EMI and total interest. I kept it simple, but tried to make it feel like something you'd actually want to use.

What it does

You enter three things:

Loan amount (₹1,000 to ₹10 crore)
Interest rate per year (0.1% to 50%)
Tenure in years (up to 50) or months (up to 360)

And you get:

Your monthly EMI
The total interest you'll pay over the life of the loan
The total amount payable (principal + interest)
A bar showing how the total splits between principal and interest
An optional year-by-year breakdown showing principal paid, interest paid and the remaining balance

Everything updates as you type, so there's no "Calculate" button to hunt for. Each input also has a slider if you'd rather drag than type.

Validation

The inputs are checked as you go, and an error only appears after you've touched a field, so you aren't told off for a form you haven't filled in yet.

Situation	                What happens
Field is empty	            "This field is required."
Value isn't a number        Letters and symbols are stripped as you type
Value out of range	        A message tells you the allowed range
Tenure has a decimal        "Tenure must be a whole number."

While any field is invalid, the results panel asks you to fix it instead of showing numbers that don't mean anything.

The maths

The EMI formula is:

EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
P is the loan amount
r is the monthly interest rate (annual rate ÷ 12 ÷ 100)
n is the number of months

Total payable is EMI × n, and total interest is total payable − P.

A quick example: borrow ₹5,00,000 at 9.5% for 5 years and your EMI comes to about ₹10,501. Over 60 months you'd pay roughly ₹6.3 lakh in total, of which about ₹1.3 lakh is interest.

If the rate is exactly 0%, the formula would divide by zero, so the code handles that case separately (EMI is just the amount divided by the months).