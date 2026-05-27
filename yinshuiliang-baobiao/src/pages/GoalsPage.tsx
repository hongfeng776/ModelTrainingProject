import { useState } from 'react';
import { Target, Plus, Edit2, Trash2, Check, Clock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useIntakeStore } from '@/store';
import { calculateRecommendedDailyIntake } from '@/utils/health';
import { useUserStore } from '@/store';

export const GoalsPage = () => {
  const { goals, setActiveGoal, addGoal, updateGoal, deleteGoal } = useIntakeStore();
  const { user } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    dailyTargetMl: 2000,
    hourlyDistribution: {} as Record<number, number>,
    description: '',
  });

  const recommendedIntake = calculateRecommendedDailyIntake(
    user?.profile?.weight || 65,
    user?.profile?.activityLevel || 'moderate',
    user?.profile?.climate || 'moderate',
    user?.profile?.gender,
    user?.profile?.age,
    user?.profile?.height
  );

  const handleAddNew = () => {
    setEditingGoal(null);
    setFormData({
      name: '',
      dailyTargetMl: 2000,
      hourlyDistribution: {},
      description: '',
    });
    setShowModal(true);
  };

  const handleEdit = (goal: any) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name,
      dailyTargetMl: goal.dailyTargetMl,
      hourlyDistribution: goal.hourlyDistribution || {},
      description: goal.description || '',
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingGoal) {
      updateGoal(editingGoal.id, formData);
    } else {
      addGoal({
        ...formData,
        isActive: goals.length === 0,
        startDate: new Date(),
      });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个目标吗？')) {
      deleteGoal(id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">目标配置</h1>
          <p className="text-gray-500 mt-1">设置您的个性化饮水目标</p>
        </div>
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="w-4 h-4" />
          新建目标
        </Button>
      </div>

      <Card className="p-6 bg-gradient-to-r from-primary-50 to-cyan-50 border-primary-100">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
            <Target className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">推荐饮水量</h3>
            <p className="text-gray-600 mt-1">
              根据您的个人资料，系统推荐您每日饮水 <span className="font-bold text-primary-600">{recommendedIntake}ml</span>
            </p>
            <p className="text-sm text-gray-500 mt-2">
              计算依据：体重 {user?.profile?.weight || 65}kg · 活动水平 {user?.profile?.activityLevel || '中等'} · 气候 {user?.profile?.climate || '温和'}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map(goal => (
          <Card
            key={goal.id}
            className={`p-5 relative overflow-hidden ${goal.isActive ? 'ring-2 ring-primary-500' : ''}`}
          >
            {goal.isActive && (
              <div className="absolute top-3 right-3">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                  <Check className="w-3 h-3" />
                  当前使用
                </span>
              </div>
            )}
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${goal.isActive ? 'bg-primary-100' : 'bg-gray-100'}`}>
                <Target className={`w-6 h-6 ${goal.isActive ? 'text-primary-600' : 'text-gray-400'}`} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{goal.name}</h3>
                <p className="text-sm text-gray-500">{goal.description || '自定义目标'}</p>
              </div>
            </div>
            
            <div className="mb-4">
              <p className="text-3xl font-bold text-gray-900">{goal.dailyTargetMl}ml</p>
              <p className="text-sm text-gray-500">每日目标</p>
            </div>

            <div className="flex gap-2">
              {!goal.isActive && (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setActiveGoal(goal.id)}
                >
                  设为当前
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEdit(goal)}
              >
                <Edit2 className="w-4 h-4" />
              </Button>
              {!goal.isActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(goal.id)}
                >
                  <Trash2 className="w-4 h-4 text-danger-500" />
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">时段分配建议</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { time: '早晨 6:00-9:00', amount: 400, tip: '起床后喝一杯温水' },
            { time: '上午 9:00-12:00', amount: 500, tip: '工作间隙适量饮水' },
            { time: '下午 12:00-18:00', amount: 600, tip: '午后补充水分' },
            { time: '晚间 18:00-22:00', amount: 500, tip: '晚餐后少量饮水' },
          ].map((item, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-medium text-gray-700">{item.time}</span>
              </div>
              <p className="text-xl font-bold text-gray-900">{item.amount}ml</p>
              <p className="text-xs text-gray-500 mt-1">{item.tip}</p>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingGoal ? '编辑目标' : '新建目标'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">目标名称</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="例如：日常饮水、运动模式"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">每日目标 (ml)</label>
            <input
              type="number"
              value={formData.dailyTargetMl}
              onChange={(e) => setFormData({ ...formData, dailyTargetMl: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">推荐值：{recommendedIntake}ml</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="可选：描述这个目标的用途"
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
              取消
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              保存
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
