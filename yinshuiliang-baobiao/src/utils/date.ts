import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import isBetween from 'dayjs/plugin/isBetween';
import isoWeek from 'dayjs/plugin/isoWeek';
import quarterOfYear from 'dayjs/plugin/quarterOfYear';

dayjs.locale('zh-cn');
dayjs.extend(isBetween);
dayjs.extend(isoWeek);
dayjs.extend(quarterOfYear);

export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: Date | string, format: string = 'YYYY-MM-DD HH:mm:ss'): string => {
  return dayjs(date).format(format);
};

export const formatTime = (date: Date | string, format: string = 'HH:mm'): string => {
  return dayjs(date).format(format);
};

export const getTodayStart = (): Date => {
  return dayjs().startOf('day').toDate();
};

export const getTodayEnd = (): Date => {
  return dayjs().endOf('day').toDate();
};

export const getWeekStart = (date?: Date | string): Date => {
  return dayjs(date).startOf('isoWeek').toDate();
};

export const getWeekEnd = (date?: Date | string): Date => {
  return dayjs(date).endOf('isoWeek').toDate();
};

export const getMonthStart = (date?: Date | string): Date => {
  return dayjs(date).startOf('month').toDate();
};

export const getMonthEnd = (date?: Date | string): Date => {
  return dayjs(date).endOf('month').toDate();
};

export const isToday = (date: Date | string): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

export const isThisWeek = (date: Date | string): boolean => {
  return dayjs(date).isSame(dayjs(), 'isoWeek');
};

export const isThisMonth = (date: Date | string): boolean => {
  return dayjs(date).isSame(dayjs(), 'month');
};

export const getDateRange = (period: 'today' | 'week' | 'month' | 'quarter' | 'year'): { start: Date; end: Date } => {
  const now = dayjs();
  switch (period) {
    case 'today':
      return { start: now.startOf('day').toDate(), end: now.endOf('day').toDate() };
    case 'week':
      return { start: now.startOf('isoWeek').toDate(), end: now.endOf('isoWeek').toDate() };
    case 'month':
      return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
    case 'quarter':
      return { start: now.startOf('quarter').toDate(), end: now.endOf('quarter').toDate() };
    case 'year':
      return { start: now.startOf('year').toDate(), end: now.endOf('year').toDate() };
    default:
      return { start: now.startOf('day').toDate(), end: now.endOf('day').toDate() };
  }
};

export const getDaysInMonth = (year: number, month: number): number => {
  return dayjs(`${year}-${month + 1}`).daysInMonth();
};

export const getHourFromDate = (date: Date | string): number => {
  return dayjs(date).hour();
};

export const getWeekdayFromDate = (date: Date | string): number => {
  return dayjs(date).isoWeekday();
};

export const formatRelativeTime = (date: Date | string): string => {
  const now = dayjs();
  const target = dayjs(date);
  const diffMinutes = now.diff(target, 'minute');
  
  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  
  const diffHours = now.diff(target, 'hour');
  if (diffHours < 24) return `${diffHours}小时前`;
  
  const diffDays = now.diff(target, 'day');
  if (diffDays < 7) return `${diffDays}天前`;
  
  return formatDate(date);
};

export const generateDateArray = (start: Date, end: Date): string[] => {
  const dates: string[] = [];
  let current = dayjs(start);
  const last = dayjs(end);
  
  while (current.isBefore(last) || current.isSame(last, 'day')) {
    dates.push(current.format('YYYY-MM-DD'));
    current = current.add(1, 'day');
  }
  
  return dates;
};

export const getTimeSlots = (): string[] => {
  const slots: string[] = [];
  for (let i = 0; i < 24; i++) {
    slots.push(`${i.toString().padStart(2, '0')}:00`);
  }
  return slots;
};

export const getCurrentTimePeriod = (): { greeting: string; tip: string } => {
  const hour = dayjs().hour();
  
  if (hour >= 5 && hour < 9) {
    return { greeting: '早上好', tip: '起床后喝一杯温水，开启美好的一天' };
  } else if (hour >= 9 && hour < 12) {
    return { greeting: '上午好', tip: '工作间隙别忘了喝水哦' };
  } else if (hour >= 12 && hour < 14) {
    return { greeting: '中午好', tip: '午餐后适量饮水，帮助消化' };
  } else if (hour >= 14 && hour < 18) {
    return { greeting: '下午好', tip: '下午茶时间，喝杯水提提神' };
  } else if (hour >= 18 && hour < 22) {
    return { greeting: '晚上好', tip: '晚餐后少量饮水，避免水肿' };
  } else {
    return { greeting: '夜深了', tip: '睡前少喝水，保证睡眠质量' };
  }
};

export const getPeriodByTime = (date: Date | string): string => {
  const hour = dayjs(date).hour();
  
  if (hour >= 6 && hour < 9) {
    return '早晨';
  } else if (hour >= 9 && hour < 12) {
    return '上午';
  } else if (hour >= 12 && hour < 18) {
    return '下午';
  } else if (hour >= 18 && hour < 22) {
    return '晚间';
  } else {
    return '夜间';
  }
};

export default dayjs;
