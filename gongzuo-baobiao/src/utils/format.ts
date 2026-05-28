import dayjs from 'dayjs';

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD') => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDuration = (hours: number) => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}小时${m}分钟` : `${h}小时`;
};

export const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    active: 'text-green-600 bg-green-50',
    inactive: 'text-gray-600 bg-gray-50',
    resigned: 'text-red-600 bg-red-50',
    pending: 'text-yellow-600 bg-yellow-50',
    in_progress: 'text-blue-600 bg-blue-50',
    completed: 'text-green-600 bg-green-50',
    cancelled: 'text-gray-600 bg-gray-50',
    overdue: 'text-red-600 bg-red-50',
    terminated: 'text-gray-600 bg-gray-50',
    draft: 'text-gray-600 bg-gray-50',
    submitted: 'text-blue-600 bg-blue-50',
    approved: 'text-green-600 bg-green-50',
    rejected: 'text-red-600 bg-red-50',
    generating: 'text-blue-600 bg-blue-50',
    failed: 'text-red-600 bg-red-50',
  };
  return colorMap[status] || 'text-gray-600 bg-gray-50';
};

export const getPriorityColor = (priority: string) => {
  const colorMap: Record<string, string> = {
    low: 'text-gray-600 bg-gray-50',
    medium: 'text-blue-600 bg-blue-50',
    high: 'text-orange-600 bg-orange-50',
    urgent: 'text-red-600 bg-red-50',
  };
  return colorMap[priority] || 'text-gray-600 bg-gray-50';
};

export const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    active: '在职',
    inactive: '禁用',
    resigned: '已离职',
    pending: '待开始',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
    overdue: '逾期未完成',
    terminated: '已终止',
    draft: '草稿',
    submitted: '已提交',
    approved: '已通过',
    rejected: '已驳回',
    generating: '生成中',
    failed: '失败',
  };
  return textMap[status] || status;
};

export const getPriorityText = (priority: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急',
  };
  return textMap[priority] || priority;
};

export const getTaskTypeText = (taskType: string) => {
  const textMap: Record<string, string> = {
    development: '开发任务',
    design: '设计任务',
    testing: '测试任务',
    research: '调研任务',
    meeting: '会议沟通',
    training: '培训学习',
    other: '其他任务',
  };
  return textMap[taskType] || taskType;
};

export const getTaskTypeColor = (taskType: string) => {
  const colorMap: Record<string, string> = {
    development: 'text-blue-600 bg-blue-50',
    design: 'text-purple-600 bg-purple-50',
    testing: 'text-green-600 bg-green-50',
    research: 'text-yellow-600 bg-yellow-50',
    meeting: 'text-indigo-600 bg-indigo-50',
    training: 'text-pink-600 bg-pink-50',
    other: 'text-gray-600 bg-gray-50',
  };
  return colorMap[taskType] || 'text-gray-600 bg-gray-50';
};

export const getWorkhourTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    effective: '有效工时',
    overtime: '加班工时',
    idle: '闲置工时',
    ineffective: '无效工时',
  };
  return textMap[type] || type;
};

export const getWorkhourTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    effective: 'text-green-700 bg-green-100',
    overtime: 'text-orange-700 bg-orange-100',
    idle: 'text-gray-600 bg-gray-100',
    ineffective: 'text-red-700 bg-red-100',
  };
  return colorMap[type] || 'text-gray-600 bg-gray-50';
};
