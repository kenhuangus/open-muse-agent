export interface ScheduleTaskPayload {
  title: string;
  objective: string;
  priority?: number;
  runInBackground?: boolean;
}

export interface ScheduledJob {
  id: string;
  ownerId: string;
  name: string;
  cron: string | null;
  naturalSchedule: string | null;
  payload: ScheduleTaskPayload;
  enabled: boolean;
  lastRunAt: string | null;
  nextRunAt: string | null;
  createdAt: string;
}

export interface SchedulerJobData {
  scheduleId: string;
  ownerId: string;
}