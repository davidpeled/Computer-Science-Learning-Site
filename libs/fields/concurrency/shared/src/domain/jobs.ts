/** A job that takes a while, such as a download. Time is counted in whole ticks. */
export interface Job {
  id: string;
  ticks: number;
  /** Jobs with the same key share one set of places. Leave it out and all jobs do. */
  key?: string;
}

export interface JobRun extends Job {
  /** Runs during the ticks from `start` up to, but not including, `end`. */
  start: number;
  end: number;
}

export type JobStatus = "waits" | "runs" | "done";

export const statusAt = (run: JobRun, tick: number): JobStatus => (tick < run.start ? "waits" : tick < run.end ? "runs" : "done");

/**
 * Runs jobs that all arrive at once, at most `limit` at a time for each key, first come first served.
 * A limit of 1 is a lock, a larger one a semaphore, and Infinity is no limit at all.
 */
export function runJobs(jobs: readonly Job[], limit = Infinity): JobRun[] {
  if (limit < 1) throw new Error("With no places at all, no job would ever start.");
  const runs: JobRun[] = [];
  for (let tick = 0; runs.length < jobs.length; tick++) {
    for (const job of jobs) {
      if (runs.some((run) => run.id === job.id)) continue;
      const busy = runs.filter((run) => run.key === job.key && statusAt(run, tick) === "runs").length;
      if (busy < limit) runs.push({ ...job, start: tick, end: tick + job.ticks });
    }
  }
  return jobs.map((job) => runs.find((run) => run.id === job.id)!);
}

/** The tick at which the last job is done. */
export const totalTicks = (runs: readonly JobRun[]) => Math.max(0, ...runs.map((run) => run.end));

/** The most jobs that ever run in the same tick. */
export const mostAtOnce = (runs: readonly JobRun[]) =>
  Math.max(0, ...Array.from({ length: totalTicks(runs) }, (_, tick) => runs.filter((run) => statusAt(run, tick) === "runs").length));
