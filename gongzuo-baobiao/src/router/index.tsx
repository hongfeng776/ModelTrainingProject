import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import UserList from '@/pages/Account/UserList';
import RoleConfig from '@/pages/Account/RoleConfig';
import Profile from '@/pages/Account/Profile';
import DepartmentList from '@/pages/Department/DepartmentList';
import StaffList from '@/pages/Department/StaffList';
import TaskList from '@/pages/Task/TaskList';
import TaskCreate from '@/pages/Task/TaskCreate';
import TaskEdit from '@/pages/Task/TaskEdit';
import TaskVersionHistory from '@/pages/Task/TaskVersionHistory';
import BatchTaskAssign from '@/pages/Task/BatchTaskAssign';
import TaskRecycleBin from '@/pages/Task/TaskRecycleBin';
import TimesheetDaily from '@/pages/Timesheet/Daily';
import TimesheetAudit from '@/pages/Timesheet/Audit';
import WorkhourStatistics from '@/pages/Statistics/Workhour';
import TaskStatistics from '@/pages/Statistics/Task';
import PersonalStats from '@/pages/Statistics/PersonalStats';
import DepartmentStats from '@/pages/Statistics/DepartmentStats';
import QueryDetail from '@/pages/Statistics/QueryDetail';
import ReportTemplates from '@/pages/Report/Templates';
import ReportGenerate from '@/pages/Report/Generate';
import ChartsVisualization from '@/pages/Visualization/Charts';
import DashboardVisual from '@/pages/Visualization/Dashboard';
import WarningRules from '@/pages/Warning/Rules';
import WarningList from '@/pages/Warning/List';
import ExportDownload from '@/pages/Export/Download';
import ExportShare from '@/pages/Export/Share';
import ArchiveManage from '@/pages/Archive/Manage';
import ArchiveBackup from '@/pages/Archive/Backup';
import OperationLog from '@/pages/Audit/Operation';
import LoginLog from '@/pages/Audit/Login';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'account/users', element: <UserList /> },
      { path: 'account/roles', element: <RoleConfig /> },
      { path: 'account/profile', element: <Profile /> },
      { path: 'department/list', element: <DepartmentList /> },
      { path: 'department/staff', element: <StaffList /> },
      { path: 'task/list', element: <TaskList /> },
      { path: 'task/create', element: <TaskCreate /> },
      { path: 'task/:id/edit', element: <TaskEdit /> },
      { path: 'task/:id/versions', element: <TaskVersionHistory /> },
      { path: 'task/batch-assign', element: <BatchTaskAssign /> },
      { path: 'task/recycle-bin', element: <TaskRecycleBin /> },
      { path: 'timesheet/daily', element: <TimesheetDaily /> },
      { path: 'timesheet/audit', element: <TimesheetAudit /> },
      { path: 'statistics/workhour', element: <WorkhourStatistics /> },
      { path: 'statistics/task', element: <TaskStatistics /> },
      { path: 'statistics/personal', element: <PersonalStats /> },
      { path: 'statistics/department', element: <DepartmentStats /> },
      { path: 'statistics/query', element: <QueryDetail /> },
      { path: 'report/templates', element: <ReportTemplates /> },
      { path: 'report/generate', element: <ReportGenerate /> },
      { path: 'visualization/charts', element: <ChartsVisualization /> },
      { path: 'visualization/dashboard', element: <DashboardVisual /> },
      { path: 'warning/rules', element: <WarningRules /> },
      { path: 'warning/list', element: <WarningList /> },
      { path: 'export/download', element: <ExportDownload /> },
      { path: 'export/share', element: <ExportShare /> },
      { path: 'archive/manage', element: <ArchiveManage /> },
      { path: 'archive/backup', element: <ArchiveBackup /> },
      { path: 'audit/operation', element: <OperationLog /> },
      { path: 'audit/login', element: <LoginLog /> },
    ],
  },
]);

export default router;
