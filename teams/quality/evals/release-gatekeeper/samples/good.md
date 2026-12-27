**NO-GO.** The refund flow is unproved and rollback would break.
- Test output is for 4e77d03, not 9f2c1ab.
- All three refund tests were skipped.
- The migration drops `customer_note`, and version 3.3 needs it, so the rollback plan doesn't work.
