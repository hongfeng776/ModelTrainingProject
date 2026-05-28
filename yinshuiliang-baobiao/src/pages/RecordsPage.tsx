import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Edit2, Trash2, Droplets, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useIntakeStore, useSettingsStore } from '@/store';
import { WATER_TYPES } from '@/constants/config';
import { formatDateTime, getPeriodByTime } from '@/utils/date';
import { Modal } from '@/components/ui/Modal';
import { IntakeRecord, WaterType } from '@/types';

export const RecordsPage = () => {
  const { records, updateRecord, deleteRecord, batchDeleteRecords } = useIntakeStore();
  const { addToast } = useSettingsStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [editingRecord, setEditingRecord] = useState<IntakeRecord | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'batch'; id?: string; count?: number } | null>(null);
  const [recentlyDeleted, setRecentlyDeleted] = useState<IntakeRecord[]>([]);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filteredRecords = useMemo(() => {
    return records
      .filter(record => {
        const matchType = filterType === 'all' || record.waterType === filterType;
        const matchSearch = record.amountMl.toString().includes(searchTerm) ||
          record.waterType.includes(searchTerm.toLowerCase()) ||
          (record.note && record.note.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchDate = (!dateRange.start || new Date(record.intakeTime) >= new Date(dateRange.start)) &&
          (!dateRange.end || new Date(record.intakeTime) <= new Date(dateRange.end + 'T23:59:59'));
        return matchType && matchSearch && matchDate;
      })
      .sort((a, b) => new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime());
  }, [records, searchTerm, filterType, dateRange]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRecords(filteredRecords.map(r => r.id));
    } else {
      setSelectedRecords([]);
    }
  };

  const handleSelectRecord = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedRecords(prev => [...prev, id]);
    } else {
      setSelectedRecords(prev => prev.filter(r => r !== id));
    }
  };

  const handleBatchDelete = () => {
    if (selectedRecords.length === 0) return;
    setDeleteTarget({ type: 'batch', count: selectedRecords.length });
    setShowDeleteModal(true);
  };

  const handleDelete = (id: string) => {
    setDeleteTarget({ type: 'single', id });
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'single' && deleteTarget.id) {
      const record = records.find(r => r.id === deleteTarget.id);
      if (record) {
        setRecentlyDeleted(() => [record]);
        deleteRecord(deleteTarget.id!);
        showUndoToast(1);
      }
    } else if (deleteTarget.type === 'batch' && selectedRecords.length > 0) {
      const deletedRecords = records.filter(r => selectedRecords.includes(r.id));
      setRecentlyDeleted(deletedRecords);
      batchDeleteRecords(selectedRecords);
      showUndoToast(selectedRecords.length);
      setSelectedRecords([]);
    }

    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  const showUndoToast = (count: number) => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }

    addToast({
      type: 'success',
      message: `已删除 ${count} 条记录`,
      action: {
        label: '撤销',
        onClick: handleUndo,
      },
      duration: 8000,
    });

    undoTimerRef.current = setTimeout(() => {
      setRecentlyDeleted([]);
    }, 8000);
  };

  const handleUndo = () => {
    if (recentlyDeleted.length === 0) return;

    const { addRecord } = useIntakeStore.getState();
    recentlyDeleted.forEach(record => {
      const { id, userId, createdAt, updatedAt, isManual, ...rest } = record;
      void id;
      void userId;
      void createdAt;
      void updatedAt;
      void isManual;
      addRecord({
        ...rest,
        intakeTime: new Date(record.intakeTime),
      });
    });

    addToast({
      type: 'success',
      message: `已恢复 ${recentlyDeleted.length} 条记录`,
    });

    setRecentlyDeleted([]);
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }
  };

  const handleEdit = (record: IntakeRecord) => {
    setEditingRecord({ ...record });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (editingRecord) {
      updateRecord(editingRecord.id, editingRecord);
      setShowEditModal(false);
      setEditingRecord(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据台账</h1>
          <p className="text-gray-500 mt-1">管理和查看所有饮水记录</p>
        </div>
        <div className="flex gap-2">
          {selectedRecords.length > 0 && (
            <Button variant="danger" onClick={handleBatchDelete} className="gap-2">
              <Trash2 className="w-4 h-4" />
              批量删除 ({selectedRecords.length})
            </Button>
          )}
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            导出
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索记录..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-40"
            >
              <option value="all">全部类型</option>
              {WATER_TYPES.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </Select>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(_prev => ({ ..._prev, start: e.target.value }))}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(_prev => ({ ..._prev, end: e.target.value }))}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-12 py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedRecords.length === filteredRecords.length && filteredRecords.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                  />
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">记录ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">饮水时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">所属时段</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">饮水量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">饮水类型</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">创建时间</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map(record => (
                <tr 
                  key={record.id} 
                  className={`border-t border-gray-50 transition-colors ${selectedRecords.includes(record.id) ? 'bg-primary-50' : 'hover:bg-gray-50'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSelectRecord(record.id, !selectedRecords.includes(record.id))}
                >
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedRecords.includes(record.id)}
                      onChange={(e) => { e.stopPropagation(); handleSelectRecord(record.id, e.target.checked); }}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="text-xs font-mono text-gray-500"
                      style={{ cursor: 'text' }}
                      title={record.id}
                    >
                      {record.id.slice(0, 8)}...
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="text-sm text-gray-900"
                      style={{ cursor: 'default' }}
                    >
                      {formatDateTime(new Date(record.intakeTime))}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700"
                      style={{ cursor: 'help' }}
                      title={`${getPeriodByTime(new Date(record.intakeTime))}时段`}
                    >
                      {getPeriodByTime(new Date(record.intakeTime))}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span 
                      className="text-sm font-semibold text-gray-900"
                      style={{ cursor: 'default' }}
                    >
                      {record.amountMl}ml
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700"
                      style={{ cursor: 'help' }}
                      title={WATER_TYPES.find(w => w.value === record.waterType)?.englishName}
                    >
                      <Droplets className="w-3 h-3" />
                      {WATER_TYPES.find(w => w.value === record.waterType)?.label}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="text-sm text-gray-500"
                      style={{ cursor: 'default' }}
                    >
                      {formatDateTime(new Date(record.createdAt))}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(record); }}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        style={{ cursor: 'pointer' }}
                        title="编辑记录"
                      >
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(record.id); }}
                        className="p-1.5 hover:bg-danger-50 rounded-lg transition-colors"
                        style={{ cursor: 'not-allowed' }}
                        title="删除记录"
                      >
                        <Trash2 className="w-4 h-4 text-danger-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Droplets className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">暂无记录</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="py-3 px-4 border-t border-gray-100 text-sm text-gray-500">
          共 {filteredRecords.length} 条记录
        </div>
      </Card>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="编辑记录"
      >
        {editingRecord && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">饮水量 (ml)</label>
              <input
                type="number"
                value={editingRecord.amountMl}
                onChange={(e) => setEditingRecord({ ...editingRecord, amountMl: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">类型</label>
              <Select
                value={editingRecord.waterType}
                onChange={(e) => setEditingRecord({ ...editingRecord, waterType: e.target.value as WaterType })}
                className="w-full"
              >
                {WATER_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">时间</label>
              <input
                type="datetime-local"
                value={new Date(editingRecord.intakeTime).toISOString().slice(0, 16)}
                onChange={(e) => setEditingRecord({ ...editingRecord, intakeTime: new Date(e.target.value) })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">备注</label>
              <textarea
                value={editingRecord.note || ''}
                onChange={(e) => setEditingRecord({ ...editingRecord, note: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={2}
                maxLength={200}
                placeholder="添加备注（可选）"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setShowEditModal(false)}>
                取消
              </Button>
              <Button className="flex-1" onClick={handleSaveEdit}>
                保存
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        title="确认删除"
      >
        <div className="space-y-4">
          <div className="p-4 bg-danger-50 rounded-lg border border-danger-200">
            <div className="flex items-start gap-3">
              <Trash2 className="w-6 h-6 text-danger-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-danger-800">
                  {deleteTarget?.type === 'single'
                    ? '确定要删除这条饮水记录吗？'
                    : `确定要删除选中的 ${deleteTarget?.count || 0} 条记录吗？`}
                </p>
                <p className="text-sm text-danger-600 mt-1">
                  删除后可以在 8 秒内点击"撤销"恢复记录
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={cancelDelete}>
              取消
            </Button>
            <Button variant="danger" className="flex-1 gap-2" onClick={confirmDelete}>
              <Trash2 className="w-4 h-4" />
              确认删除
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
