import type * as Rpc from "../rpc/contract";
import { RhRpcError } from "../rpc/errors";
import type { RhBridge } from "./bridge";
import { idOf, list, number, time } from "./client";
import { record } from "./nodeLifecycle";

export class UpkeepClient {
  constructor(private readonly bridge: Pick<RhBridge, "request">) {}

  async status(): Promise<Rpc.UpkeepStatusResponse> {
    const [upkeep, health] = await Promise.all([
      this.bridge.request("/api/memory/upkeep").then(record),
      this.bridge.request("/api/memory/health").then(record),
    ]);
    if (!upkeep.workers || typeof upkeep.workers !== "object") {
      throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub returned an invalid upkeep response." });
    }
    const workers = Object.values(record(upkeep.workers)).map(record);
    const lastRunAt = workers.flatMap((worker) => time(worker.lastFinishedAt, worker.last_finished_at) ?? []).sort().at(-1) ?? null;
    const queues = list(health, "queues").map(record);
    const runningJobs = queues.reduce((total, queue) => total + (number(queue.running) ?? 0), 0);
    const pendingJobs = queues.length
      ? queues.reduce((total, queue) => total + (number(queue.pending) ?? 0) + (number(queue.scheduled) ?? 0), 0)
      : number(health.embedQueueDepth) ?? 0;
    const failedJobs = workers.reduce((total, worker) => total + (number(worker.failing) ?? 0), 0);
    return {
      running: runningJobs > 0, lastRunAt,
      pendingJobs: pendingJobs + (number(upkeep.pendingProposals, upkeep.pending_proposals) ?? 0),
      summary: failedJobs > 0 ? `${failedJobs} upkeep job(s) need attention.` : null,
    };
  }

  async run(input: typeof Rpc.UpkeepRunInputSchema.Type): Promise<typeof Rpc.UpkeepRunResponseSchema.Type> {
    const scope = input.scope?.trim();
    if (!scope) {
      return { started: false, jobId: null, message: "RivetHub runs upkeep automatically. A flagged job can be retried individually." };
    }
    if (!scope.startsWith("flagged:") || scope.length <= "flagged:".length) {
      throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "Select a flagged upkeep job to retry." });
    }
    const id = scope.slice("flagged:".length);
    const flagged = await this.bridge.request("/api/memory/flagged");
    const exists = list(flagged, "groups").some((group) => idOf(record(record(group).sample).id) === id);
    if (!exists) throw new RhRpcError({ code: "RH_NOT_FOUND", message: "That flagged upkeep job is unavailable." });
    await this.bridge.request(`/api/memory/flagged/${encodeURIComponent(id)}/retry`, { method: "POST" });
    return { started: true, jobId: id, message: "RivetHub queued the flagged job for retry." };
  }
}
