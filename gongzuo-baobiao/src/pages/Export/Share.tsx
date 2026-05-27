import { useState } from 'react';
import { Share2, Plus, Copy, Trash2, Eye, Calendar, Clock, Users, Link, Lock, Unlock } from 'lucide-react';

const ExportShare = () => {
  const [shares, setShares] = useState([
    { id: 'SH001', reportName: '2024年1月工时统计报表', createdBy: '管理员', expiresAt: '2024-02-28 23:59:59', viewCount: 156, hasPassword: false, status: 'active', createdAt: '2024-01-31 18:00:00' },
    { id: 'SH002', reportName: '技术部周工作报表', createdBy: '李经理', expiresAt: '2024-02-15 23:59:59', viewCount: 42, hasPassword: true, status: 'active', createdAt: '2024-01-28 10:00:00' },
    { id: 'SH003', reportName: '员工绩效分析报表', createdBy: '管理员', expiresAt: '2024-01-25 23:59:59', viewCount: 89, hasPassword: false, status: 'expired', createdAt: '2024-01-15 14:00:00' },
    { id: 'SH004', reportName: 'Q1任务完成报告', createdBy: '管理员', expiresAt: '2024-04-01 23:59:59', viewCount: 234, hasPassword: true, status: 'active', createdAt: '2024-01-20 09:00:00' },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyLink = (id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const deleteShare = (id: string) => {
    setShares(shares.filter(s => s.id !== id));
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return { bg: 'bg-green-100', text: 'text-green-700', label: '有效' };
      case 'expired':
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: '已过期' };
      case 'disabled':
        return { bg: 'bg-red-100', text: 'text-red-700', label: '已禁用' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
    }
  };

  const activeCount = shares.filter(s => s.status === 'active').length;
  const totalViews = shares.reduce((acc, s) => acc + s.viewCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">分享管理</h1>
          <p className="text-gray-500 mt-1">管理报表分享链接和访问权限</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          创建分享
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Share2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{shares.length}</p>
              <p className="text-sm text-gray-500">分享总数</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Link className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{activeCount}</p>
              <p className="text-sm text-gray-500">有效链接</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{totalViews}</p>
              <p className="text-sm text-gray-500">总浏览量</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Lock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{shares.filter(s => s.hasPassword).length}</p>
              <p className="text-sm text-gray-500">密码保护</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分享ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">报表名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建人</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">过期时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览量</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">安全</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {shares.map((share) => {
              const statusConfig = getStatusConfig(share.status);
              return (
                <tr key={share.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-blue-600">{share.id}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-800">{share.reportName}</td>
                  <td className="px-6 py-4 text-gray-600">{share.createdBy}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{share.expiresAt}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{share.viewCount}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {share.hasPassword ? (
                      <span className="flex items-center gap-1 text-orange-600">
                        <Lock className="w-4 h-4" />
                        <span className="text-sm">密码保护</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-500">
                        <Unlock className="w-4 h-4" />
                        <span className="text-sm">公开</span>
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                      {statusConfig.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => copyLink(share.id)}
                        className={`p-2 rounded transition-colors ${
                          copiedId === share.id 
                            ? 'text-green-600 bg-green-50' 
                            : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                        }`} 
                        title="复制链接"
                      >
                        {copiedId === share.id ? (
                          <span className="text-xs">已复制</span>
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded" title="查看详情">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteShare(share.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">创建分享链接</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择报表</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>2024年1月工时统计报表</option>
                  <option>2024年Q1任务完成报告</option>
                  <option>技术部周工作报表</option>
                  <option>员工绩效分析报表</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">有效期</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="7">7天</option>
                  <option value="30">30天</option>
                  <option value="90">90天</option>
                  <option value="365">1年</option>
                  <option value="0">永久有效</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">访问密码（可选）</label>
                <input
                  type="password"
                  placeholder="设置密码保护"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                创建链接
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportShare;
