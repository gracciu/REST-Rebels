export interface QueueSummary {
  total: number;
  waiting: number;
  called: number;
  done: number;
  cancelled: number;
}

export interface DashboardSummary {
  date: string;
  total_patients: number;
  total_doctors: number;
  active_doctors: number;
  total_appointments: number;
  today_queue: QueueSummary;
}
