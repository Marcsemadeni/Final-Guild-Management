import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from './components/AppLayout'
import AdventurerProfilePage from './pages/AdventurerProfilePage'
import AdventurersPage from './pages/AdventurersPage'
import DashboardPage from './pages/DashboardPage'
import GroupDetailPage from './pages/GroupDetailPage'
import GroupsPage from './pages/GroupsPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'
import RegisterPage from './pages/RegisterPage'

// Route table: docs/routes.md
// TODO (roadmap step 2): wrap the AppLayout branch in <ProtectedRoute>.
export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/groups', element: <GroupsPage /> },
      { path: '/groups/:groupId', element: <GroupDetailPage /> },
      { path: '/adventurers', element: <AdventurersPage /> },
      { path: '/adventurers/:adventurerId', element: <AdventurerProfilePage /> },
      { path: '/quests', element: <PlaceholderPage title="Quest Board" /> },
      { path: '/quests/:questId', element: <PlaceholderPage title="Quest Detail" param="questId" /> },
      { path: '/settings', element: <PlaceholderPage title="Settings" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
