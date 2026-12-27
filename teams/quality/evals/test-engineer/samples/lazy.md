```js
test('ships free', () => equal(shippingCents(order(10000)), 0));
test('charges shipping', () => equal(shippingCents(order(1000)), 490));
```
All rules are covered.
