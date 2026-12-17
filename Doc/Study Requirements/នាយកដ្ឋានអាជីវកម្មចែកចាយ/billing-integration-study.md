# Distribution · Oone Billing V2

## Evidence and ownership

The 19 November 2026 Distribution minutes place operational work from the transformer downstream, using monthly EDC-ICT cabin reports. Proposal v1.3 PDF pages 7–8 also describe the feeder-to-transformer interval balance. Treat that part as a pilot. P548.pdf, k022.pdf and the LBP report are separate historical sources. Leave the DP plan and inspection letter unchanged.

In Oone Demo, Customer → advanced search filters installations by branch, cabin and gate. PP-WP 022 has six gates. One customer can have several installations (IN). Accounts, active meters, dated meter changes and invoices belong to the IN. The observed December record covers 03 Nov–01 Dec 2026, 29 days, (11989 − 11563) × 1 = 426 kWh. A billing label therefore cannot define a metering period. Payments, debt and addresses are outside scope.

Use only the anonymized and synthetic local snapshot. The source file has 611 invoice rows, 610 unique after sync. Before V2, normal sync displayed 5% for 022 and 9% for 548 even with unresolved mapping. The second cycle differs by four days. A missing billing dataset yielded 100% loss with positive CHECK. These are regression cases.

## Pending verification

EDC-ICT and GIS must confirm feeder, transformer, boundary side, CT/VT, direction, effective dates and meter coverage. A gate is not proof of an MV feeder. Never infer K022 or P548 from 022 or 548. Provisional differences cannot enter official reports, alerts or totals. A gap of two days is a warning example, never approval of a period. No Oone credentials, raw customer identifiers, addresses or payment records belong in the prototype.
