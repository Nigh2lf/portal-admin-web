export type TaskStatus = "RUNNING" | "SUCCESS" | "FAILED";

export interface TaskRunListItem {
  id: string;
  name: string;
  status: TaskStatus;
  started_at: string;
  finished_at: string | null;
  created_at: string;
}

export interface TaskRunDetail extends TaskRunListItem {
  details: string;
  legacy_id: number | null;
  updated_at: string;
}

export const TASK_STATUS: Record<TaskStatus, string> = { RUNNING: "Executando", SUCCESS: "Sucesso", FAILED: "Falhou" };
