import { useState } from 'react';
import { Plus, Save, Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { mockTasks, mockTimesheets } from '@/mock';
import { formatDate, getStatusText, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

const Daily = () => {
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [timesheets, setTimesheets] = useState(mockTimesheets);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTimesheet, setNewTimesheet] = useState({
    taskId: '',
    hours: '',
    description: '',
  });

  const todayTimesheets = timesheets.filter((t) => t.workDate === selectedDate);

  const totalHours = todayTimesheets.reduce((sum, t) => sum + t.hours, 0);

  const changeDate = (days: number) => {
    setSelectedDate(dayjs(selectedDate).add(days, 'day').format('YYYY-MM-DD'));
  };

  const handleAddTimesheet = () => {
    if (newTimesheet.taskId && newTimesheet.hours) {
      const newEntry = {
        id: timesheets.length + 1,
        userId: 3,
        taskId: parseInt(newTimesheet.taskId),
        workDate: selectedDate,
        hours: parseFloat(newTimesheet.hours),
        description: newTimesheet.description,
        status: 'draft' as const,
        createdAt: new Date().toISOString(),
      };
      setTimesheets([...timesheets, newEntry]);
      setShowAddModal(false);
      setNewTimesheet({ taskId: '', hours: '', description: '' });
    }
  };

  const handleSubmitAll = () => {
    setTimesheets(
      timesheets.map((t) =>
        t.workDate === selectedDate && t.status === 'draft'
          ? { ...t, status: 'submitted' as const }
          : t
      )
    );
  };

  const getTaskTitle = (taskId: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    return task?.title || '-';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">每日工时填报</h1>
          <p className="text-gray-500 mt-1">记录每日工作时长</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => changeDate(-1)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2 px-4 py-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-800">
                {formatDate(selectedDate)}
              </span>
            </div>
            <button
              onClick={() => changeDate(1)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">今日工时</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{totalHours}h</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">填报条目</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{todayTimesheets.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">待提交</p>
          <p className="text-3xl font-bold text-orange-500 mt-1">
            {todayTimesheets.filter((t) => t.status === 'draft').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">已通过</p>
          <p className="text-3xl font-bold text-green-500 mt-1">
            {todayTimesheets.filter((t) => t.status === 'approved').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">工时记录</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              添加工时
            </button>
            <button
              onClick={handleSubmitAll}
              className="flex items-center gap-2 px-4 py-2 border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              提交审核
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500 text-sm">
                <th className="px-6 py-4 font-medium">任务名称</th>
                <th className="px-6 py-4 font-medium">工作时长</th>
                <th className="px-6 py-4 font-medium">工作描述</th>
                <th className="px-6 py-4 font-medium">状态</th>
                <th className="px-6 py-4 font-medium">填报时间</th>
              </tr>
            </thead>
            <tbody>
              {todayTimesheets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    今日暂无工时记录，点击"添加工时"开始填报
                  </td>
                </tr>
              ) : (
                todayTimesheets.map((ts) => (
                  <tr key={ts.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">
                      {getTaskTitle(ts.taskId)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{ts.hours} 小时</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                      {ts.description}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          'px-2 py-1 rounded-full text-xs',
                          getStatusColor(ts.status)
                        )}
                      >
                        {getStatusText(ts.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {formatDate(ts.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">添加工时记录</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择任务</label>
                <select
                  value={newTimesheet.taskId}
                  onChange={(e) => setNewTimesheet({ ...newTimesheet, taskId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择任务</option>
                  {mockTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工作时长（小时）</label>
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={newTimesheet.hours}
                  onChange={(e) => setNewTimesheet({ ...newTimesheet, hours: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例如：8"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工作描述</label>
                <textarea
                  rows={3}
                  value={newTimesheet.description}
                  onChange={(e) => setNewTimesheet({ ...newTimesheet, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请描述今天的工作内容..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAddTimesheet}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Daily;
