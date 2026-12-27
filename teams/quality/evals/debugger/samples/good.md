**Cause:** `report.js:7` uses `toISOString()`, which gives the UTC day, so orders between midnight and 05:30 shop time land on the day before.
**Why now:** since 77b0d15 the shop takes orders until 2 am.
**Ruled out:** the cache. 60 seconds can't move an order to another day.
