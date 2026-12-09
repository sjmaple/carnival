import { readFileSync } from 'node:fs';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const projectId = '01a164c3-d56d-7235-a985-b6f062099c14';
const routeTag = 'carnival-review-context-v1';
const humanRouteTag = 'carnival-human-review-v1';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reviewUrl =
  /^https:\/\/github\.com\/sjmaple\/carnival\/pull\/([1-9]\d*)#discussion_r[1-9]\d*$/;

const humanCommentUrl =
  /^https:\/\/github\.com\/sjmaple\/carnival\/pull\/([1-9]\d*)#(?:issuecomment-[1-9]\d*|discussion_r[1-9]\d*)$/;

export function verifyHandoff(events, result, expected) {
  if (!uuid.test(expected ?? '') || !Array.isArray(events) || events.length !== 1)
    throw new Error('Require one finding-created event and its UUID');
  const { event, payload } = events[0];
  if (
    event !== 'tessl:finding.created' ||
    payload?.project?.id !== projectId ||
    payload?.finding?.id !== expected
  )
    throw new Error('Wrong event, project, or finding');
  const finding = result?.data ?? result;
  const attributes = finding?.attributes ?? finding;
  const recordProject =
    attributes?.projectId ??
    attributes?.project?.id ??
    finding?.project?.id ??
    finding?.relationships?.project?.data?.id;
  if (
    finding?.id !== expected ||
    recordProject !== projectId ||
    attributes.state !== 'open' ||
    !Array.isArray(attributes.tags) ||
    attributes.tags.includes(routeTag) === attributes.tags.includes(humanRouteTag)
  )
    throw new Error('Finding is not an open Carnival review-learning record');
  const observations = attributes.observations ?? finding.observations ?? result.observations;
  if (!Array.isArray(observations)) throw new Error('Missing observations');
  const human = attributes.tags.includes(humanRouteTag);
  const sources = new Map();
  const runIds = new Set();
  for (const raw of observations) {
    const observation = raw.attributes ?? raw;
    if (!uuid.test(observation?.runId ?? '') || !Array.isArray(observation.evidence)) continue;
    for (const link of observation.evidence) {
      if (typeof link !== 'string') continue;
      const match = link.match(human ? humanCommentUrl : reviewUrl);
      if (match) {
        sources.set(match[1], link);
        runIds.add(observation.runId);
      }
    }
  }
  if (sources.size < (human ? 1 : 2)) throw new Error('Insufficient distinct source PRs with run provenance');
  return {
    id: expected,
    branch: 'carnival/finding-' + expected.toLowerCase(),
    evidence: [...sources.values()],
    kind: human ? 'human' : 'agentic',
    runIds: [...runIds],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [events, finding, id] = process.argv.slice(2);
    const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
    console.log(JSON.stringify(verifyHandoff(read(events), read(finding), id)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
