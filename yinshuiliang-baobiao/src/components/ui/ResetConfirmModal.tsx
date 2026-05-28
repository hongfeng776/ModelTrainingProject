import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  recordCount?: number;
}

export const ResetConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = '重置今日数据',
  message,
  recordCount = 0,
}: ResetConfirmModalProps) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button variant="danger" onClick={handleConfirm} autoFocus>
            确认重置
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center py-2">
        <div className="w-16 h-16 rounded-full bg-warning-50 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-warning-500" />
        </div>
        <p className="text-gray-900 font-medium mb-2">
          {message || '确定要重置今日的饮水数据吗？'}
        </p>
        {recordCount > 0 && (
          <p className="text-sm text-gray-500">
            此操作将删除今日的 <span className="font-semibold text-warning-600">{recordCount}</span> 条饮水记录
          </p>
        )}
        {recordCount === 0 && (
          <p className="text-sm text-gray-500">
            今日暂无饮水记录
          </p>
        )}
        <p className="text-xs text-gray-400 mt-3">
          提示：删除后的数据无法恢复
        </p>
      </div>
    </Modal>
  );
};
