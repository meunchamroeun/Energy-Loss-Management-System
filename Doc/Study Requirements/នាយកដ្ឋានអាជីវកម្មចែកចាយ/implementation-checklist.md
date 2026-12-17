# V2 acceptance record

Run from the repository root with Node.js.

- [x] `node tools/test-dst-loss.cjs` exercises energy boundaries, missing data, shared meters, period, transfers, estimates and totals.
- [x] `node tools/test-dst-billing.cjs` exercises sync, zero and missing sales, replacement, multiple installations and split transfers.
- [x] `node tools/test-dst-master.cjs` exercises multiple transformers, meter positions, duplicates, linked deletion and permissions.
- [x] Chrome localhost in a clean temporary profile. External requests and API writes blocked. Distribution can sync and navigate all four loss views. Analyst can view and cannot sync. Generation and transmission users are denied.
- [x] After two syncs, 610 unique invoices remain. Reload retains the snapshot. The cabin report text matches before and after.
- [x] Checked equipment forms and linked transformer + primary meter in isolated storage. No synthetic equipment is written into the master list.
- [x] English dark and Khmer light views, customer dialog, narrow 390 px viewport and historical billing month selection exercised.

### Walkthrough

1. Sign in as distribution and visit [Billing sync](http://127.0.0.1:5500/#/dst/billing/sync). Keep December 2026 and all datasets. Select Sync.
2. Open [Reconciliation](http://127.0.0.1:5500/#/dst/billing/reconciliation). Expect provisional 500 and 1,800 kWh, no verified loss for the three unmapped examples. November lacks CHECK, so percentages are blank.
3. Open [Loss overview](http://127.0.0.1:5500/#/dst/loss/overview). The independent, synthetic DEMO-F01 example is available without a sync. Click a level and a row to inspect meter points and installation history.
4. Test December DEMO-F02 primary only, F03 secondary only, F04 shared, F05 period mismatch, F06 unknown. F04 uses 95,500 kWh once for 91,000 kWh of sales.
5. Official P548, K022, LBP and alert calculations remain separate. Use only demo reset to clear the local snapshot.

### Pending verification

Live network identifiers, completeness, meter placement, billing API and GIS confirmation require EDC-ICT. The demo has one branch. The pilot engine uses synthetic circuits and does not consume newly entered equipment or live measurements. Authorization here is prototype UI and service gating, not a production API security boundary.
