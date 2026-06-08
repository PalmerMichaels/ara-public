import { useMemo, useState } from 'react';
import workspaceData from './data/workspace.json';
import type { AgentRun, Handoff, Integration, ReviewItem, Stage, WorkspaceData, WorkspaceTask } from './types';

const data = workspaceData as WorkspaceData;

const stages: Stage[] = ['Intake', 'Planning', 'Running', 'Review', 'Handoff'];

const cleanRoomNotice =
  'Original public clean-room demo. All repositories, people, logs, integrations, and code paths shown here are synthetic mock data. Not affiliated with Ara, YC, or any referenced third party.';

function App() {
  const [selectedTaskId, setSelectedTaskId] = useState(data.tasks[0].id);
  const [selectedRepoId, setSelectedRepoId] = useState(data.repositories[0].id);
  const [runStep, setRunStep] = useState(3);
  const [completedChecks, setCompletedChecks] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(data.reviewItems.filter((item) => item.status === 'Pass').map((item) => [item.id, true])),
  );

  const selectedTask = data.tasks.find((task) => task.id === selectedTaskId) ?? data.tasks[0];
  const selectedRepo = data.repositories.find((repo) => repo.id === selectedTask.repoId) ?? data.repositories[0];
  const selectedRun = data.agentRuns.find((run) => run.taskId === selectedTask.id) ?? data.agentRuns[0];
  const visibleEvents = selectedRun.events.slice(0, Math.min(runStep, selectedRun.events.length));
  const selectedReviewItems = data.reviewItems.filter((item) => item.taskId === selectedTask.id);
  const readyChecks = selectedReviewItems.filter((item) => completedChecks[item.id]).length;

  const stageCounts = useMemo(() => {
    return stages.map((stage) => ({
      stage,
      count: data.tasks.filter((task) => task.stage === stage).length,
    }));
  }, []);

  function selectTask(taskId: string) {
    const nextTask = data.tasks.find((task) => task.id === taskId);
    if (!nextTask) return;
    setSelectedTaskId(taskId);
    setSelectedRepoId(nextTask.repoId);
    const nextRun = data.agentRuns.find((run) => run.taskId === taskId);
    setRunStep(nextRun ? Math.min(3, nextRun.events.length) : 1);
  }

  function toggleCheck(itemId: string) {
    setCompletedChecks((current) => ({ ...current, [itemId]: !current[itemId] }));
  }

  return (
    <main className="app-shell">
      <section className="hero panel">
        <div>
          <p className="eyebrow">Clean-room autonomous IDE workspace</p>
          <h1>Coordinate agent work from task intake to human handoff.</h1>
          <p className="hero-copy">
            This original demo shows how a software team might intake repository work, plan it into agent-sized tasks,
            simulate an agent run, review generated changes, and package a handoff for teammates.
          </p>
        </div>
        <div className="hero-card">
          <span className="status-dot" />
          <strong>Simulation active</strong>
          <p>{selectedRun.agent} is focused on {selectedTask.title.toLowerCase()}.</p>
        </div>
      </section>

      <section className="disclaimer" aria-label="Clean-room disclaimer">
        {cleanRoomNotice}
      </section>

      <section className="metrics-grid" aria-label="Workspace metrics">
        {data.metrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <p>{metric.detail}</p>
          </article>
        ))}
      </section>

      <section className="workspace-grid">
        <RepositoryIntake
          selectedRepoId={selectedRepoId}
          selectedTask={selectedTask}
          onRepoChange={setSelectedRepoId}
          onTaskSelect={selectTask}
        />
        <PlanningBoard selectedTaskId={selectedTask.id} onTaskSelect={selectTask} stageCounts={stageCounts} />
      </section>

      <section className="workspace-grid lower-grid">
        <AgentRunPanel run={selectedRun} events={visibleEvents} onAdvance={() => setRunStep((step) => (step % selectedRun.events.length) + 1)} />
        <ReviewPanel items={selectedReviewItems} completedChecks={completedChecks} readyChecks={readyChecks} onToggle={toggleCheck} />
      </section>

      <section className="workspace-grid lower-grid">
        <FilesPanel task={selectedTask} repoName={selectedRepo.name} />
        <HandoffPanel task={selectedTask} handoffs={data.handoffs} readyChecks={readyChecks} totalChecks={selectedReviewItems.length} />
      </section>

      <IntegrationsPanel integrations={data.integrations} />
    </main>
  );
}

interface RepositoryIntakeProps {
  selectedRepoId: string;
  selectedTask: WorkspaceTask;
  onRepoChange: (repoId: string) => void;
  onTaskSelect: (taskId: string) => void;
}

function RepositoryIntake({ selectedRepoId, selectedTask, onRepoChange, onTaskSelect }: RepositoryIntakeProps) {
  const selectedRepo = data.repositories.find((repo) => repo.id === selectedRepoId) ?? data.repositories[0];
  const repoTasks = data.tasks.filter((task) => task.repoId === selectedRepoId);

  return (
    <section className="panel intake-panel" aria-labelledby="intake-title">
      <div className="section-heading">
        <p className="eyebrow">Repository intake</p>
        <h2 id="intake-title">Route incoming work to the right context.</h2>
      </div>

      <label className="field-label" htmlFor="repo-select">Repository</label>
      <select id="repo-select" value={selectedRepoId} onChange={(event) => onRepoChange(event.target.value)}>
        {data.repositories.map((repo) => (
          <option key={repo.id} value={repo.id}>{repo.name}</option>
        ))}
      </select>

      <div className="repo-summary">
        <div>
          <span>Team</span>
          <strong>{selectedRepo.team}</strong>
        </div>
        <div>
          <span>Health</span>
          <strong>{selectedRepo.health}%</strong>
        </div>
        <div>
          <span>Open tasks</span>
          <strong>{selectedRepo.openTasks}</strong>
        </div>
      </div>

      <p className="signal">Signal: {selectedRepo.recentSignal}</p>
      <div className="tag-row" aria-label="Repository stack">
        {selectedRepo.stack.map((item) => <span className="tag" key={item}>{item}</span>)}
      </div>

      <div className="task-picker" aria-label="Repository task queue">
        {(repoTasks.length ? repoTasks : data.tasks).map((task) => (
          <button
            className={task.id === selectedTask.id ? 'task-button active' : 'task-button'}
            key={task.id}
            type="button"
            onClick={() => onTaskSelect(task.id)}
          >
            <span>{task.priority}</span>
            {task.title}
          </button>
        ))}
      </div>
    </section>
  );
}

interface PlanningBoardProps {
  selectedTaskId: string;
  onTaskSelect: (taskId: string) => void;
  stageCounts: { stage: Stage; count: number }[];
}

function PlanningBoard({ selectedTaskId, onTaskSelect, stageCounts }: PlanningBoardProps) {
  return (
    <section className="panel board-panel" aria-labelledby="plan-title">
      <div className="section-heading inline-heading">
        <div>
          <p className="eyebrow">Planning board</p>
          <h2 id="plan-title">Agent-sized delivery lanes</h2>
        </div>
        <div className="stage-pills">
          {stageCounts.map(({ stage, count }) => <span key={stage}>{stage}: {count}</span>)}
        </div>
      </div>

      <div className="kanban" aria-label="Task stages">
        {stages.map((stage) => (
          <div className="kanban-column" key={stage}>
            <h3>{stage}</h3>
            {data.tasks.filter((task) => task.stage === stage).map((task) => (
              <button
                className={task.id === selectedTaskId ? 'kanban-card selected' : 'kanban-card'}
                key={task.id}
                type="button"
                onClick={() => onTaskSelect(task.id)}
              >
                <strong>{task.title}</strong>
                <span>{task.owner} · {task.estimateHours}h</span>
                <small>{task.risk}</small>
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

interface AgentRunPanelProps {
  run: AgentRun;
  events: string[];
  onAdvance: () => void;
}

function AgentRunPanel({ run, events, onAdvance }: AgentRunPanelProps) {
  return (
    <section className="panel run-panel" aria-labelledby="run-title">
      <div className="section-heading inline-heading">
        <div>
          <p className="eyebrow">Agent-run simulation</p>
          <h2 id="run-title">Watch the workspace reason through a task.</h2>
        </div>
        <button className="primary-button" type="button" onClick={onAdvance}>Advance run</button>
      </div>
      <div className="run-status">
        <div>
          <span>{run.agent}</span>
          <strong>{run.status}</strong>
        </div>
        <div className="progress-track" aria-label={`Run progress ${run.progress}%`}>
          <span style={{ width: `${run.progress}%` }} />
        </div>
      </div>
      <p className="signal">{run.summary}</p>
      <ol className="timeline">
        {events.map((event) => <li key={event}>{event}</li>)}
      </ol>
    </section>
  );
}

interface ReviewPanelProps {
  items: ReviewItem[];
  completedChecks: Record<string, boolean>;
  readyChecks: number;
  onToggle: (itemId: string) => void;
}

function ReviewPanel({ items, completedChecks, readyChecks, onToggle }: ReviewPanelProps) {
  return (
    <section className="panel review-panel" aria-labelledby="review-title">
      <div className="section-heading">
        <p className="eyebrow">Code review checklist</p>
        <h2 id="review-title">Human gates stay explicit.</h2>
      </div>
      <div className="review-meter">
        <strong>{readyChecks}/{items.length || 1}</strong>
        <span>checks marked ready for handoff</span>
      </div>
      <div className="checklist">
        {(items.length ? items : data.reviewItems.slice(0, 2)).map((item) => (
          <label className="check-item" key={item.id}>
            <input type="checkbox" checked={Boolean(completedChecks[item.id])} onChange={() => onToggle(item.id)} />
            <span>
              <strong>{item.label}</strong>
              <small>{item.status}: {item.detail}</small>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

interface FilesPanelProps {
  task: WorkspaceTask;
  repoName: string;
}

function FilesPanel({ task, repoName }: FilesPanelProps) {
  const touched = data.files.filter((file) => task.filesTouched.includes(file.path));

  return (
    <section className="panel files-panel" aria-labelledby="files-title">
      <div className="section-heading">
        <p className="eyebrow">Synthetic files and logs</p>
        <h2 id="files-title">Patch context for {repoName}</h2>
      </div>
      <div className="branch-card">
        <span>Branch</span>
        <strong>{task.branch}</strong>
      </div>
      <div className="file-list">
        {(touched.length ? touched : data.files.slice(0, 3)).map((file) => (
          <article key={file.path}>
            <code>{file.path}</code>
            <span>{file.diffStat}</span>
            <p>{file.purpose} · {file.owner}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

interface HandoffPanelProps {
  task: WorkspaceTask;
  handoffs: Handoff[];
  readyChecks: number;
  totalChecks: number;
}

function HandoffPanel({ task, handoffs, readyChecks, totalChecks }: HandoffPanelProps) {
  const handoff = handoffs.find((item) => item.taskId === task.id);
  const ready = totalChecks > 0 && readyChecks === totalChecks;

  return (
    <section className="panel handoff-panel" aria-labelledby="handoff-title">
      <div className="section-heading">
        <p className="eyebrow">Team handoff</p>
        <h2 id="handoff-title">Package the run for the next human.</h2>
      </div>
      <div className={ready ? 'handoff-status ready' : 'handoff-status'}>
        {ready ? 'Ready to hand off' : 'Waiting on review gates'}
      </div>
      {handoff ? (
        <article className="handoff-card">
          <span>{handoff.channel}</span>
          <strong>{handoff.recipient}</strong>
          <p>{handoff.note}</p>
          <small>Next: {handoff.nextStep}</small>
        </article>
      ) : (
        <article className="handoff-card">
          <span>Draft handoff</span>
          <strong>{task.owner}</strong>
          <p>When review gates clear, summarize acceptance criteria, touched files, residual risk, and validation evidence.</p>
          <small>Next: assign a reviewer and post a mock pull request summary.</small>
        </article>
      )}
    </section>
  );
}

interface IntegrationsPanelProps {
  integrations: Integration[];
}

function IntegrationsPanel({ integrations }: IntegrationsPanelProps) {
  return (
    <section className="panel integrations-panel" aria-labelledby="integrations-title">
      <div className="section-heading inline-heading">
        <div>
          <p className="eyebrow">Mock integrations</p>
          <h2 id="integrations-title">External systems are represented without real tokens.</h2>
        </div>
        <span className="mock-badge">No proprietary APIs</span>
      </div>
      <div className="integration-grid">
        {integrations.map((integration) => (
          <article key={integration.id}>
            <span>{integration.type}</span>
            <strong>{integration.name}</strong>
            <p>{integration.status}</p>
            <small>Last sync: {integration.lastSync}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

export default App;
