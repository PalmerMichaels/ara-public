import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = new URL('..', import.meta.url);
const dataUrl = new URL('src/data/workspace.json', root);
const readmeUrl = new URL('README.md', root);
const planUrl = new URL('PLAN.md', root);
const appUrl = new URL('src/App.tsx', root);

const data = JSON.parse(await readFile(dataUrl, 'utf8'));
const readme = await readFile(readmeUrl, 'utf8');
const plan = await readFile(planUrl, 'utf8');
const app = await readFile(appUrl, 'utf8');

const requiredCollections = ['repositories', 'tasks', 'agentRuns', 'reviewItems', 'files', 'handoffs', 'integrations', 'metrics'];

for (const collection of requiredCollections) {
  assert(Array.isArray(data[collection]), `${collection} must be an array`);
  assert(data[collection].length > 0, `${collection} must contain seed data`);
}

const requiredStages = ['Planning', 'Running', 'Review', 'Handoff'];
for (const stage of requiredStages) {
  assert(data.tasks.some((task) => task.stage === stage), `expected at least one task in ${stage}`);
}

for (const task of data.tasks) {
  assert(task.acceptance.length >= 3, `${task.id} needs at least three acceptance criteria`);
  assert(task.filesTouched.length >= 3, `${task.id} needs synthetic file context`);
  assert(data.repositories.some((repo) => repo.id === task.repoId), `${task.id} must reference a repository`);
}

for (const run of data.agentRuns) {
  assert(data.tasks.some((task) => task.id === run.taskId), `${run.id} must reference a task`);
  assert(run.events.length >= 4, `${run.id} should have a meaningful event log`);
  assert(run.progress >= 0 && run.progress <= 100, `${run.id} progress must be 0-100`);
}

function assertDisclaimer(text, label) {
  assert(/clean-room|clean room/i.test(text), `${label} must mention clean-room implementation`);
  assert(/synthetic|mock/i.test(text), `${label} must mention synthetic or mock data`);
  assert(/not affiliated|unaffiliated|not imply affiliation/i.test(text), `${label} must include a non-affiliation disclaimer`);
}

assertDisclaimer(readme, 'README');
assertDisclaimer(plan, 'PLAN');
assertDisclaimer(app, 'App');

console.log('Validation passed: seed data, workflows, and clean-room disclaimers are present.');
