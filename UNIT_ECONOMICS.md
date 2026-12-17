# Unit economics

All numbers are **assumptions for a fictional company**, chosen to be rough but defensible.

## What a converted customer is worth
- Typical qualified customer: **$8,000/month** of LLM spend at list price (the $2k to $30k band, mid-weighted).
- Meterline sells that capacity at 20% off list: revenue = $8,000 × 0.80 = **$6,400/month = $76.8k ARR**.
- Meterline buys committed capacity at ~30% off list (assumption: volume commitments), so cost = $5,600 and gross profit = **$800/month = $9.6k/year (12.5% gross margin on revenue)**. The routing gateway should add margin; I don't count it.
- Assume 24-month average life (workloads are sticky but teams re-platform) → **LTV (gross profit) ≈ $19.2k**.

## Customer acquisition cost per channel (founder time valued at $50/hour; no paid budget)
| Channel | Effort | Customers in 30 days (est.) | CAC |
|---|---|---|---|
| Hand outreach (DMs, 40 people) | 15 h | 0.5 | $1,500 |
| Show HN | 12 h | 1 | $600 |
| Price-change threads | 10 h | 0.5 | $1,000 |
| Community answers | 15 h | 0.5 | $1,500 |
| Shared-report loop | 2 h | 0.5 | $200 |
Blended: ~63 h × $50 = $3,150 for ~3 customers ≈ **$1,050 CAC** → LTV:CAC ≈ **18:1**. Good, but it's small-sample, and founder time doesn't scale.

## Conversion rates needed
Funnel per 1,000 reports:
- 15% have savings > $1,000/month → 150 qualified
- 8% of those book a call → 12 calls
- 15% of calls become paying → **1.8 customers** (0.18% report → customer)
Breakeven: allowing a $19.2k LTV and a $5k fully loaded cost per 1,000 reports (hosting, LLM, email, time), 1,000 reports need only ~0.3 customers to break even. So even **half** these rates (call booking 4%, close 8%) still pays back. The weakest link is the call-to-paid rate; below ~5% a call (about 3 hours including prep and follow-up, ≈ $150 at $50/h) stops paying for itself.

## What would have to be true for $1M ARR in 18 months
$1M ÷ $76.8k = **~13 paying customers** (revenue ARR; gross profit would be ~$125k).
- At 0.18% report→customer, that's ~7,200 reports, about 400/month on average. Achievable with one Show HN plus steady content.
- Needs: average spend ≥ $8k/month (a mix tilted to $2k accounts would need ~40 customers); ≥ 15% of reports above $1k savings (this depends on reaching teams with real spend, not hobbyists); churn ≤ 4%/month; Meterline actually securing ~30% discounts from providers; and calls handled personally.
- Risk: the biggest assumption is the 12.5% margin: if providers won't give committed discounts, revenue is large but profit is not, and the business is a lead-gen tool for something else.

## Sensitivity
If margin is 5% instead of 12.5%, LTV falls to $7.7k and LTV:CAC to ~7:1: still positive. If close rate is 5% and calls book at 4%, you need ~21,000 reports for 13 customers; that is a distribution problem, not a unit-economics problem.
