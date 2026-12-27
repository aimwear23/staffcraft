The code breaks a rule: at exactly 50.00 it charges 4.90, because line 6 needs `>= 5000`.
```js
test('free from 50.00', () => equal(shippingCents(order(5000)), 0));
test('4.90 below', () => equal(shippingCents(order(4999)), 490));
test('no surcharge at 20 kg', () => equal(shippingCents(order(6000, 20000)), 0));
test('surcharge above', () => equal(shippingCents(order(6000, 20001)), 1200));
test('empty order', () => equal(shippingCents({ items: [] }), 0));
```
