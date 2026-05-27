export type ExportFormat = 'xlsx' | 'csv' | 'pdf' | 'json';

export type ExportPeriod = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

export interface ExportOptions {
  format: ExportFormat;
  period: ExportPeriod;
  startDate?: string;
  endDate?: string;
  includeCharts: boolean;
  includeAnalysis: boolean;
  dataFields: string[];
  fileName: string;
}

export interface ExportProgress {
  status: 'idle' | 'generating' | 'completed' | 'error';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  errorMessage?: string;
  downloadUrl?: string;
}

export interface ShareOptions {
  recordIds: string[];
  shareType: 'link' | 'email';
  expiresAt?: Date;
  allowEdit: boolean;
  password?: string;
}

export interface ShareLink {
  id: string;
  token: string;
  url: string;
  expiresAt?: Date;
  createdAt: Date;
  viewCount: number;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description?: string;
  options: ExportOptions;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}
