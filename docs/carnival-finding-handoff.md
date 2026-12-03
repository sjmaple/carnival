# Carnival Finding-to-context rehearsal

The normal learner runs on Sundays at 02:00 Europe/London. It publishes a Finding when review evidence establishes a recurring implementation mistake; it does not push code. Existing Linear and implementation routes are unchanged.

To replay the staged demonstration without waiting until Sunday, manually trigger **replay-carnival-review-findings** from the configured project: `tessl action trigger replay-carnival-review-findings`. This one-shot replay uses only the live review findings on [#20](https://github.com/sjmaple/carnival/pull/20), [#21](https://github.com/sjmaple/carnival/pull/21) and [#22](https://github.com/sjmaple/carnival/pull/22). Historical Findings stay intact, and repeat triggers for the same replay marker cannot intentionally create another Finding.

1. Open the new Finding and show its three evidence links.
2. Watch `tessl:finding.created` start `propose-context-from-finding`. Its draft PR should quote the Finding ID and change only `tessl-factory/skills/carnival-implementation/SKILL.md`.
3. Review and merge the learned skill. Open a fresh issue without mentioning the edge case. Verify its implementation and Tessl review. [#24](https://github.com/sjmaple/carnival/pull/24) is the previous proof, not an input to this replay.
4. Leave the three deliberately faulty evidence PRs unmerged. Reset learned context and use a new approved replay marker before another replay.

Technical references: [Finding creation payload](https://tessl.io/registry/tessl/learn-from-past-work/files/skills/learn-from-review-feedback/references/findings-delivery.md) and [Tessl event shapes](https://docs.tessl.io/reference/actions-triggers-schedules#event-shapes).
