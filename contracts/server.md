# How the server uses `shared/orderRev.js` (the server is not part of this slice)

- Every successful reply under `/api/v1/orders` carries `recordRev = recordRevOf(stored order)`, computed when the reply is sent
  (`recordRevMiddleware` / `stampRecordRev`). It is never stored.
- A save sends back the `recordRev` of the copy it was made from; `staleRefusal(storedOrder, sentRev)` must be `null`, else the save is
  refused (409). The server keeps the stored `logs` on a save: what a client sends as `logs` is ignored.
- The server has its own writers that no user started: a check every 60 s, and the alert mail after one action. They add entries to the
  top-level `logs` of the order, and the check also sets the flag `loggingComplianceViolation`.
  - The action's mail is sent after the reply is built, so its log entry is added to the stored order after `recordRev` was computed.

## A log entry

`{ timestamp: string, message: string, status: string, user: string }`

## Messages those writers use (all with `user: 'System'`)

- `[SYSTEM] <label> Alert Sent to <name> (<mail>) via group: <group>` (`<label>` is one line of text, for example `Order Hold`)
- `[SYSTEM] [ALERT_FAILED] No recipients for <label> alert. Groups: <ids>`
- `[SYSTEM] New Order Notification Sent to <name> (<mail>) via group: <group>`
- `[SYSTEM] [ALERT_FAILED] No recipients for new order alert. Groups: <ids>`
- `[SYSTEM] Rollback Alert Sent to <name> (<mail>) via group: <group>` (the `<label> Alert Sent to` form)
- `[SYSTEM] Rollback Alert Failed: <reason>`
