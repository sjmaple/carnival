import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyHandoff } from './handoff.mjs';

const id = '01a20000-1234-7123-a112-220001000001',
  runId = '01a20000-1234-7123-a112-220001000002';
const project = '01a164c3-d56d-7235-a985-b6f062099c14';
const evidence = [
  '12#discussion_r4777378394',
  '13#discussion_r4777381062',
  '14#discussion_r4777385947',
].map((s) => 'https://github.com/sjmaple/carnival/pull/' + s);
const event = (kind = 'tessl:finding.created') => [
  { event: kind, payload: { finding: { id }, project: { id: project } } },
];
const find = (overrides = {}) => ({
  data: {
    id,
    attributes: {
      projectId: project,
      state: 'open',
      tags: ['carnival-review-context-v1'],
      observations: [{ runId, evidence }],
      ...overrides,
    },
  },
});

test('hands off three real review URLs from a scoped fixture', () => {
  assert.deepEqual(verifyHandoff(event(), find(), id), {
    id,
    branch: 'carnival/finding-' + id,
    evidence,
  });
});
test('uses the same branch for a duplicate delivery', () => {
  assert.equal(
    verifyHandoff(event(), find(), id).branch,
    verifyHandoff(event(), find(), id).branch,
  );
});
test('rejects wrong tag, closed state, or wrong project', () => {
  for (const patch of [{ tags: ['other'] }, { state: 'in-progress' }, { projectId: 'other' }])
    assert.throws(() => verifyHandoff(event(), find(patch), id), /not an open/);
});
test('rejects a mismatched ID and non-create event', () => {
  assert.throws(() => verifyHandoff(event(), find(), runId), /Wrong event/);
  assert.throws(() => verifyHandoff(event('tessl:finding.updated'), find(), id), /Wrong event/);
});
test('duplicates and forks do not meet the two-PR threshold', () => {
  const links = [evidence[0], evidence[0], evidence[1].replace('sjmaple', 'other')];
  assert.throws(
    () => verifyHandoff(event(), find({ observations: [{ runId, evidence: links }] }), id),
    /Fewer than two/,
  );
});
test('rejects missing run provenance', () => {
  assert.throws(
    () => verifyHandoff(event(), find({ observations: [{ evidence }] }), id),
    /Fewer than two/,
  );
});
