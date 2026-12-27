**Verdict:** don't merge.
1. High, `src/invoice.js:5`: still treats the result as a fraction, so 12 items get a discount of ten times the subtotal and a negative total. Divide by 100.
2. High, `src/discount.js:3`: exactly 10 items no longer get the discount. Use `>= 10`.
