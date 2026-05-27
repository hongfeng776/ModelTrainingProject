import { useState, useMemo } from 'react';
import { Search, Filter, Edit2, Trash2, Calendar, Droplets, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useIntakeStore } from '@/store';
import { WATER_TYPES } from '@/constants/config';
import { formatDateTime } from '@/utils/date';
import { Modal } from '@/components/ui/Modal';

export const RecordsPage = () => {
  const { records, updateRecord, deleteRecord, batchDeleteRecords } = useIntakeStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);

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
    if (confirm(`确定要删除选中的 ${selectedRecords.length} 条记录吗？`)) {
      batchDeleteRecords(selectedRecords);
      setSelectedRecords([]);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteRecord(id);
    }
  };

  const handleEdit = (record: any) => {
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
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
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
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">类型</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">水量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">备注</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map(record => (
                <tr key={record.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedRecords.includes(record.id)}
                      onChange={(e) => handleSelectRecord(record.id, e.target.checked)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-900">{formatDateTime(new Date(record.intakeTime))}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                      <Droplets className="w-3 h-3" />
                      {WATER_TYPES.find(w => w.value === record.waterType)?.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-sm font-semibold text-gray-900">{record.amountMl}ml</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-500 truncate max-w-[150px] inline-block align-bottom">
                      {record.note || '-'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => handleEdit(record)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="p-1.5 hover:bg-danger-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-danger-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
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
                onChange={(e) => setEditingRecord({ ...editingRecord, waterType: e.target.value })}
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
    </div>
  );
};
