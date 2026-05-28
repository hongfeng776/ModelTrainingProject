import { useState, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  ChevronDown,
  Building2,
  X,
  GripVertical,
  Users,
  Calendar,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { mockDepartments } from '@/mock';
import { Department } from '@/types';

interface DeptFormData {
  name: string;
  leader: string;
  establishedDate: string;
  description: string;
  remarks: string;
  parentId: number | null;
}

const emptyForm: DeptFormData = {
  name: '',
  leader: '',
  establishedDate: '',
  description: '',
  remarks: '',
  parentId: null,
};

const DepartmentList = () => {
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [expandedIds, setExpandedIds] = useState<number[]>([1, 10, 11]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [addForm, setAddForm] = useState<DeptFormData>(emptyForm);
  const [editForm, setEditForm] = useState<DeptFormData>(emptyForm);
  const [editingDeptId, setEditingDeptId] = useState<number | null>(null);
  const [addError, setAddError] = useState('');
  const [editError, setEditError] = useState('');
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<'before' | 'inside' | 'after' | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const flattenDepartments = (depts: Department[]): Department[] => {
    const result: Department[] = [];
    const walk = (list: Department[]) => {
      list.forEach((d) => {
        result.push(d);
        if (d.children) walk(d.children);
      });
    };
    walk(depts);
    return result;
  };

  const getDeptById = (id: number, depts: Department[]): Department | null => {
    for (const d of depts) {
      if (d.id === id) return d;
      if (d.children) {
        const found = getDeptById(id, d.children);
        if (found) return found;
      }
    }
    return null;
  };

  const removeDeptFromTree = (id: number, depts: Department[]): Department[] => {
    return depts
      .filter((d) => d.id !== id)
      .map((d) => ({
        ...d,
        children: d.children ? removeDeptFromTree(id, d.children) : undefined,
      }));
  };

  const insertDeptIntoTree = (depts: Department[], dept: Department, targetId: number, position: 'before' | 'inside' | 'after'): Department[] => {
    const result: Department[] = [];
    for (const d of depts) {
      if (d.id === targetId) {
        if (position === 'before') {
          result.push(dept, d);
        } else if (position === 'after') {
          result.push(d, dept);
        } else {
          result.push({
            ...d,
            children: [...(d.children || []), { ...dept, parentId: d.id }],
          });
        }
      } else {
        result.push({
          ...d,
          children: d.children ? insertDeptIntoTree(d.children, dept, targetId, position) : undefined,
        });
      }
    }
    return result;
  };

  const updateDeptInTree = (depts: Department[], id: number, updates: Partial<Department>): Department[] => {
    return depts.map((d) => {
      if (d.id === id) {
        return { ...d, ...updates };
      }
      return {
        ...d,
        children: d.children ? updateDeptInTree(d.children, id, updates) : undefined,
      };
    });
  };

  const getParentOptions = (excludeId?: number) => {
    const options: { id: number; name: string; depth: number }[] = [];
    const walk = (list: Department[], depth: number) => {
      list.forEach((d) => {
        if (d.id !== excludeId) {
          options.push({ id: d.id, name: d.name, depth });
          if (d.children) walk(d.children, depth + 1);
        }
      });
    };
    walk(departments, 0);
    return options;
  };

  const getNextId = () => {
    const all = flattenDepartments(departments);
    return Math.max(...all.map((d) => d.id), 0) + 1;
  };

  const handleAdd = () => {
    if (!addForm.name.trim()) {
      setAddError('请填写部门名称');
      return;
    }
    if (!addForm.leader.trim()) {
      setAddError('请填写负责人');
      return;
    }
    const newDept: Department = {
      id: getNextId(),
      name: addForm.name.trim(),
      parentId: addForm.parentId,
      leader: addForm.leader.trim(),
      description: addForm.description.trim(),
      establishedDate: addForm.establishedDate || undefined,
      remarks: addForm.remarks.trim() || undefined,
      children: [],
    };
    if (addForm.parentId === null) {
      setDepartments([...departments, newDept]);
    } else {
      const addAsChild = (depts: Department[]): Department[] => {
        return depts.map((d) => {
          if (d.id === addForm.parentId) {
            return { ...d, children: [...(d.children || []), newDept] };
          }
          return { ...d, children: d.children ? addAsChild(d.children) : undefined };
        });
      };
      setDepartments(addAsChild(departments));
      if (!expandedIds.includes(addForm.parentId)) {
        setExpandedIds([...expandedIds, addForm.parentId]);
      }
    }
    setShowAddModal(false);
    setAddForm(emptyForm);
    setAddError('');
  };

  const handleEdit = () => {
    if (!editForm.name.trim()) {
      setEditError('请填写部门名称');
      return;
    }
    if (!editForm.leader.trim()) {
      setEditError('请填写负责人');
      return;
    }
    setDepartments(
      updateDeptInTree(departments, editingDeptId!, {
        name: editForm.name.trim(),
        leader: editForm.leader.trim(),
        description: editForm.description.trim(),
        establishedDate: editForm.establishedDate || undefined,
        remarks: editForm.remarks.trim() || undefined,
      })
    );
    setShowEditModal(false);
    setEditingDeptId(null);
    setEditForm(emptyForm);
    setEditError('');
  };

  const openEditModal = (dept: Department) => {
    setEditingDeptId(dept.id);
    setEditForm({
      name: dept.name,
      leader: dept.leader,
      establishedDate: dept.establishedDate || '',
      description: dept.description || '',
      remarks: dept.remarks || '',
      parentId: dept.parentId,
    });
    setEditError('');
    setShowEditModal(true);
  };

  const openAddChildModal = (parentId: number) => {
    setAddForm({ ...emptyForm, parentId });
    setAddError('');
    setShowAddModal(true);
  };

  const handleDelete = (id: number) => {
    const dept = getDeptById(id, departments);
    if (!dept) return;
    if (dept.children && dept.children.length > 0) {
      alert('该部门下还有子部门，无法删除。请先删除或移动子部门。');
      setDeleteConfirm(null);
      return;
    }
    setDepartments(removeDeptFromTree(id, departments));
    setDeleteConfirm(null);
  };

  const isDescendant = (parentId: number, childId: number, depts: Department[]): boolean => {
    const parent = getDeptById(parentId, depts);
    if (!parent || !parent.children) return false;
    for (const child of parent.children) {
      if (child.id === childId) return true;
      if (isDescendant(child.id, childId, depts)) return true;
    }
    return false;
  };

  const handleDragStart = useCallback((e: React.DragEvent, id: number) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
    setDragId(id);
    setTimeout(() => {
      if (e.currentTarget instanceof HTMLElement) {
        e.currentTarget.style.opacity = '0.5';
      }
    }, 0);
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '1';
    }
    setDragId(null);
    setDragOverId(null);
    setDragOverPosition(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragId === id) return;
    if (dragId !== null && isDescendant(dragId, id, departments)) return;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const h = rect.height;
    let position: 'before' | 'inside' | 'after';
    if (y < h * 0.25) {
      position = 'before';
    } else if (y > h * 0.75) {
      position = 'after';
    } else {
      position = 'inside';
    }
    setDragOverId(id);
    setDragOverPosition(position);
  }, [dragId, departments]);

  const handleDragLeave = useCallback(() => {
    setDragOverId(null);
    setDragOverPosition(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: number) => {
      e.preventDefault();
      e.stopPropagation();
      const sourceId = Number(e.dataTransfer.getData('text/plain'));
      if (sourceId === targetId || !dragOverPosition) return;
      if (isDescendant(sourceId, targetId, departments)) return;
      const sourceDept = getDeptById(sourceId, departments);
      if (!sourceDept) return;
      const withoutSource = removeDeptFromTree(sourceId, departments);
      let movedDept: Department;
      if (dragOverPosition === 'inside') {
        movedDept = { ...sourceDept, parentId: targetId };
      } else {
        const targetDept = getDeptById(targetId, withoutSource);
        movedDept = { ...sourceDept, parentId: targetDept?.parentId ?? null };
      }
      const newTree = insertDeptIntoTree(withoutSource, movedDept, targetId, dragOverPosition);
      setDepartments(newTree);
      if (dragOverPosition === 'inside' && !expandedIds.includes(targetId)) {
        setExpandedIds([...expandedIds, targetId]);
      }
      setDragId(null);
      setDragOverId(null);
      setDragOverPosition(null);
    },
    [dragOverPosition, departments, expandedIds]
  );

  const getLevelIcon = (level: number) => {
    const colors = [
      'bg-amber-100 text-amber-600',
      'bg-blue-100 text-blue-600',
      'bg-green-100 text-green-600',
      'bg-purple-100 text-purple-600',
    ];
    return colors[Math.min(level, colors.length - 1)];
  };

  const getLevelLabel = (level: number) => {
    const labels = ['总公司', '分公司', '部门', '小组'];
    return labels[Math.min(level, labels.length - 1)];
  };

  const renderDepartmentTree = (dept: Department, level = 0) => {
    const hasChildren = dept.children && dept.children.length > 0;
    const isExpanded = expandedIds.includes(dept.id);
    const isDragOver = dragOverId === dept.id;
    const isBeingDragged = dragId === dept.id;

    return (
      <div key={dept.id}>
        <div
          draggable
          onDragStart={(e) => handleDragStart(e, dept.id)}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleDragOver(e, dept.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, dept.id)}
          className={`
            flex items-center justify-between p-3 rounded-lg transition-all group cursor-pointer
            ${level > 0 ? 'ml-6' : ''}
            ${isBeingDragged ? 'opacity-50 bg-blue-50' : 'hover:bg-gray-50'}
            ${isDragOver && dragOverPosition === 'before' ? 'border-t-2 border-blue-500' : ''}
            ${isDragOver && dragOverPosition === 'after' ? 'border-b-2 border-blue-500' : ''}
            ${isDragOver && dragOverPosition === 'inside' ? 'bg-blue-50 ring-2 ring-blue-300' : ''}
          `}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="p-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
              title="拖拽调整层级"
            >
              <GripVertical className="w-4 h-4" />
            </div>
            {hasChildren ? (
              <button
                onClick={() => toggleExpand(dept.id)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>
            ) : (
              <span className="w-6" />
            )}
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${getLevelIcon(level)}`}>
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-800 truncate">{dept.name}</p>
                <span className={`px-1.5 py-0.5 rounded text-xs ${getLevelIcon(level)}`}>
                  {getLevelLabel(level)}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {dept.leader}
                </span>
                {dept.establishedDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {dept.establishedDate}
                  </span>
                )}
                {dept.description && (
                  <span className="truncate max-w-[200px]" title={dept.description}>
                    {dept.description}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openAddChildModal(dept.id);
              }}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
              title="添加子部门"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(dept);
              }}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
              title="编辑"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDeleteConfirm(dept.id);
              }}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
              title="删除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {deleteConfirm === dept.id && (
          <div className={`flex items-center gap-3 p-3 ${level > 0 ? 'ml-6' : ''} bg-red-50 rounded-lg mt-1`}>
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-sm text-red-700">确定删除「{dept.name}」？此操作不可恢复。</span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-3 py-1 text-sm border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(dept.id)}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                删除
              </button>
            </div>
          </div>
        )}

        {hasChildren && isExpanded && (
          <div className="border-l-2 border-gray-200 ml-7">
            {dept.children!.map((child) => renderDepartmentTree(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderModal = (
    show: boolean,
    onClose: () => void,
    title: string,
    form: DeptFormData,
    setForm: (f: DeptFormData) => void,
    onConfirm: () => void,
    error: string,
    excludeId?: number
  ) => {
    if (!show) return null;
    const parentOptions = getParentOptions(excludeId);
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                部门名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (error) {
                    if (title.includes('新增')) setAddError('');
                    else setEditError('');
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入部门名称"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                上级部门
              </label>
              <select
                value={form.parentId ?? ''}
                onChange={(e) => setForm({ ...form, parentId: e.target.value ? Number(e.target.value) : null })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">无（顶级部门）</option>
                {parentOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {'　'.repeat(opt.depth)}{opt.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  负责人 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.leader}
                  onChange={(e) => setForm({ ...form, leader: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入负责人"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">成立时间</label>
                <input
                  type="date"
                  value={form.establishedDate}
                  onChange={(e) => setForm({ ...form, establishedDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">部门描述</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入部门描述"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  备注
                </span>
              </label>
              <textarea
                rows={3}
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="请输入备注信息"
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-red-500 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    );
  };

  const totalDepts = flattenDepartments(departments).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">组织架构管理</h1>
          <p className="text-gray-500 mt-1">搭建多级组织架构，支持拖拽调整部门层级</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">共 {totalDepts} 个部门</span>
          <button
            onClick={() => {
              setAddForm({ ...emptyForm, parentId: null });
              setAddError('');
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增顶级部门
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="mb-4 p-3 bg-amber-50 rounded-lg flex items-center gap-2 text-sm text-amber-700">
          <GripVertical className="w-4 h-4" />
          <span>提示：拖拽部门可调整层级关系，拖拽到部门上方/下方调整同级排序，拖拽到部门中间区域可将该部门设为目标部门的子部门</span>
        </div>
        <div className="space-y-1">
          {departments.map((dept) => renderDepartmentTree(dept))}
        </div>
        {departments.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无部门数据，请点击"新增顶级部门"开始搭建组织架构</p>
          </div>
        )}
      </div>

      {renderModal(
        showAddModal,
        () => {
          setShowAddModal(false);
          setAddForm(emptyForm);
          setAddError('');
        },
        '新增部门',
        addForm,
        setAddForm,
        handleAdd,
        addError
      )}

      {renderModal(
        showEditModal,
        () => {
          setShowEditModal(false);
          setEditingDeptId(null);
          setEditForm(emptyForm);
          setEditError('');
        },
        '编辑部门',
        editForm,
        setEditForm,
        handleEdit,
        editError,
        editingDeptId ?? undefined
      )}
    </div>
  );
};

export default DepartmentList;
