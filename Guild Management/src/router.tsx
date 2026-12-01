import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from './components/AppLayout'
import DashboardPage from './pages/DashboardPage'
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
      { path: '/groups', element: <PlaceholderPage title="Groups" /> },
      { path: '/groups/:groupId', element: <PlaceholderPage title="Group Detail" param="groupId" /> },
      { path: '/adventurers', element: <PlaceholderPage title="All Adventurers" /> },
      {
        path: '/adventurers/:adventurerId',
        element: <PlaceholderPage title="Adventurer Profile" param="adventurerId" />,
      },
      { path: '/quests', element: <PlaceholderPage title="Quest Board" /> },
      { path: '/quests/:questId', element: <PlaceholderPage title="Quest Detail" param="questId" /> },
      { path: '/settings', element: <PlaceholderPage title="Settings" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
