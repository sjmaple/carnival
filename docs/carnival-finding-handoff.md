# Experimental Finding-to-context handoff

This configuration is staged for isolated testing. The existing direct-to-draft learner, Sunday 02:00 UK schedule and Linear routes remain unchanged. The experimental miner has no schedule.

1. After explicitly activating this branch's configuration in a trusted Factory test setup, run `mine-recurring-review-findings` manually. A cloud run that is not attached to the Loop cannot publish a Finding.
2. Confirm the run groups reviewed changes by underlying mistake and publishes a single native Finding with at least two distinct inline review URLs. A recurring zero-score defect is an example, not a filter.
3. Confirm the project receives `tessl:finding.created` and starts `propose-context-from-finding` with that Finding ID. The action refuses unrelated, closed, unproven, and wrong-project Findings.
4. Confirm a draft PR is linked on the record and only the shared implementation skill changed. The same event delivered twice must not create a second PR. Keep the draft unmerged when rehearsing.
5. Verify a subsequent implementation only after a human merges an approved context change. Until the live handoff is verified, keep the original demo path.

Technical references: [Finding creation payload](https://tessl.io/registry/tessl/learn-from-past-work/files/skills/learn-from-review-feedback/references/findings-delivery.md) and [Tessl event shapes](https://docs.tessl.io/reference/actions-triggers-schedules#event-shapes).
