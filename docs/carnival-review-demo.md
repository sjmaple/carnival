# Carnival review and verification

- **Code Review** routes four pinned default lenses plus three local skills
  through `.tessl-code-review.yml`: zero-score integrity, start/stop cleanup and
  booth registration. The local skills are editable in this repo, not Registry
  publications.
- **Tessl Verify** runs two advisory, diff-scoped checks from
  `verifiers/carnival/`: preserve valid zero scores and avoid unnecessary
  branching. The `verify` group in `tessl.json` targets production TypeScript.
  No CI workflow, required check or merge policy is added.
- **Existing checks** still run with `npm run check`. Runtime tests, PR review
  findings, verify warnings and skill eval results are different evidence.

## Rehearsal cases

Check out a branch that includes this configuration and changes production
code. A config-only diff is not a meaningful verifier demo. With a signed-in
Tessl CLI, run `tessl change verify --base <base-ref>`.
Use a disposable branch for any intentionally incorrect example.

| Check              | Should report or warn                                  | Should pass or stay silent                          |
| ------------------ | ------------------------------------------------------ | --------------------------------------------------- |
| Zero score         | A new truthy check hides a completed score of zero     | An explicit missing check displays zero             |
| Game lifecycle     | A booth's keyboard listener survives leaving the route | Teardown removes the listener and cancels the frame |
| Booth registration | A newly shipped game's route ID does not resolve       | The registered ID resolves without manual map edits |
| Branching verifier | A new branch repeats a condition already established   | An explicit game-state transition is necessary      |

These are expected outcomes for rehearsal, not results from a hosted run.
