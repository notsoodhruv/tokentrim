# Metrics

## North Star: Qualified reports shared or opened by someone else, per week
A "qualified report" is a completed report with > $1,000/month of potential savings **and** at least one view from a different visitor or an email saved. It combines the two things this tool exists for: finding real leads (the savings threshold is Meterline's call threshold) and the growth loop (the share link). Daily active users is the wrong measure: people use a cost tool a few times a year. Weekly counts of *outcomes* fit a lead-gen asset better than sessions.

## Three input metrics
1. **Completion rate** = reports generated ÷ visitors who start the form. Intake quality drives this; target ≥ 40%.
2. **Qualified share** = reports above $1,000/month ÷ all reports. Tells us whether we reach the right audience (target ≥ 15%).
3. **Share/open rate** = reports with a view from a different visitor ÷ reports (target ≥ 25%). This is the loop.
Downstream (not input): email capture rate, call-booked rate, close rate.

## What to instrument first
A single funnel of events with no personal data: `landing_view` → `intake_used` (success, fail reason, latency, tokens) → `form_started` → `report_created` (savings band, verdict, lines, providers) → `share_link_copied` → `report_viewed_external` (from `/r/<id>` with referrer) → `lead_submitted` (kind) → `call_booked`. Plus: intake cap hit (count/day) and OG image render errors. Start with server-side logs and a Supabase view; add a product-analytics tool only when volume justifies it.

## The number that would change direction
- If **completion < 25%** after 300 visitors: the form is too hard; make AI intake the default path and cut fields.
- If **qualified share < 5%** after 200 reports: we're attracting hobbyists; change channels (target engineering leads and founders, not students) and the headline.
- If **share/open < 5%**: the shareable report isn't something people want to show; redesign the OG card and reframe around a score ("you're in the top 20% of efficient teams") rather than a dollar amount.
- If **lead→call < 3%**: the Meterline offer is weak; talk to 5 high-savings users about what they'd need.
