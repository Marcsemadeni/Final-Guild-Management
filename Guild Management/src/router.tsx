import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from './components/AppLayout'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import RouteFocus from './components/RouteFocus'
import AdventurerProfilePage from './pages/AdventurerProfilePage'
import AdventurersPage from './pages/AdventurersPage'
import DashboardPage from './pages/DashboardPage'
import GroupDetailPage from './pages/GroupDetailPage'
import GroupsPage from './pages/GroupsPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import QuestBoardPage from './pages/QuestBoardPage'
import QuestDetailPage from './pages/QuestDetailPage'
import RegisterPage from './pages/RegisterPage'
import SettingsPage from './pages/SettingsPage'

// Route table: docs/routes.md
// Login/Register are guest-only; everything else requires a logged-in guild master.
export const router = createBrowserRouter([
  {
    // Moves focus to each new page's heading (components/RouteFocus.tsx).
    element: <RouteFocus />,
    children: [
      { path: '/', element: <Navigate to="/dashboard" replace /> },
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/groups', element: <GroupsPage /> },
              { path: '/groups/:groupId', element: <GroupDetailPage /> },
              { path: '/adventurers', element: <AdventurersPage /> },
              { path: '/adventurers/:adventurerId', element: <AdventurerProfilePage /> },
              { path: '/quests', element: <QuestBoardPage /> },
              { path: '/quests/:questId', element: <QuestDetailPage /> },
              { path: '/settings', element: <SettingsPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])
