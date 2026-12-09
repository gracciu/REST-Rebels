import { api, request } from './api';
import type { ApiSuccess } from '../types/api';
import type { DashboardSummary } from '../types/dashboard';

export const dashboardService = {
  /** GET /dashboard/summary */
  getSummary() {
    return request(api.get<ApiSuccess<DashboardSummary>>('/dashboard/summary'));
  },
};
