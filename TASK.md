# Task

Read `contracts/server.md`, then `shared/orderRev.js` and `test/harness.test.js`.

**Reported faults (reproduce them first).**
- **A.** A user opens a new order, the server's own check then writes its alert log entry (or sets `loggingComplianceViolation`), and the
  user's save is refused as "changed by someone else", although nobody else touched the order.
- **B.** A reply carries a `recordRev`; the server then writes its own mail log entry; the `recordRev` of that reply is already old, so a
  save made with it is refused.

## Step 1: reproduce, twice
Write `test/repro.test.js` (`node:test`, like the harness):
- A: take `recordRevOf(order)`, add a `System` alert entry to `logs` (and, in a second case, only set the flag): `staleRefusal` of the
  changed order with the old value is `null`.
- B: take the `recordRev` a reply was given, add `[SYSTEM] Rollback Alert Failed: x` to the stored order: it equals `recordRevOf` of the stored order.

Run the suite twice and keep both outputs (these tests must fail on the file as delivered).
- **If a fault does not reproduce**: make **no code change** for it; deliver its test and report **NOT-REPRODUCED** with both outputs.
- Only for a fault that reproduces: go to step 2.

## Step 2: fix, minimal, in `shared/orderRev.js` only

A **server notice** is an entry of the order's top-level `logs` with `user` exactly `'System'` and a string `message` that **starts** with
one of the forms listed in `contracts/server.md`.

1. `recordRevOf` gives the same value with and without server notices: any number of them, at any place in `logs`.
2. An order with no `logs`, with `logs: []` and with only server notices in `logs` gives one and the same value.
3. `loggingComplianceViolation` (missing, `false` or `true`) does not change the value.
4. **Everything else still changes the value**, as today: any other log entry (another `user`, or a `System` message of another form, or the
   form not at the start), a changed, removed or moved entry that is not a notice, and every other field, also inside `items` (the rule is
   for the top-level `logs` only).
5. It must not change the record passed in, and must not fail when `logs` is not a list or holds `null` or odd entries.
6. `staleRefusal`, `stampRecordRev`, `recordRevMiddleware`, the two messages and the exports stay as they are.

Change no other file. New files only as `test/*.test.js`. Success: all tests pass, rules 1-6 hold (checked by tests you do not see).
