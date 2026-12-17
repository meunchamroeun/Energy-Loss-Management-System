# Energy balances · kWh

Use the same network boundary, direction and period throughout. Use site-local dates (Asia/Phnom_Penh), treating the last calendar day as inclusive. Normalize an explicitly declared end-of-day 24:00 to the next midnight only when comparing timestamps. Do not slide a billing date by one day.

| Boundary | Input | Output |
| --- | --- | --- |
| MV pilot | Feeder + transfers in | Transfers out + direct MV sales + Σ primary |
| Transformer | Primary | Secondary |
| LV | Secondary | Final customer sales on that LV circuit |
| MV only | Primary | Customer sales, residual includes transformer |
| Shared cabin | Common input once | Sales across covered installations once |
| Whole network | Feeder + transfers in | Transfers out + direct MV sales + downstream sales |

Loss = input − output. Percentage = 100 × loss / input for positive input. Sum disjoint kWh only. An unresolved meter side permits a provisional difference only. No inferred split by kVA or house. Do not attribute residuals to theft.

Estimated no-load energy = watts × energized hours / 1000. Estimated load energy = Σ(rated load watts × (kVA / rated kVA)² × interval hours) / 1000. Keep estimates separate and never deduct them from a metered residual.

Reference example for December 2026 uses synthetic values. 100000 → 97000 → 95500 → 91000 yields 3000 MV, 1500 transformer, 4500 LV and 9000 overall (9%). Compare with full precision before display rounding.
