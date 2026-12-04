import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ItemsListPage from './pages/ItemsListPage';
import ItemDetailPage from './pages/ItemDetailPage';
import CollectionsPage from './pages/CollectionsPage';
import CollectionDetailPage from './pages/CollectionDetailPage';
import ConnectionsPage from './pages/ConnectionsPage';
import SharePage from './pages/SharePage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={
                <LibraryProvider>
                  <AppLayout />
                </LibraryProvider>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="saved" element={<ItemsListPage mode="saved" />} />
              <Route path="recent" element={<ItemsListPage mode="recent" />} />
              <Route path="favorites" element={<ItemsListPage mode="favorites" />} />
              <Route path="archived" element={<ItemsListPage mode="archived" />} />
              <Route path="items/:id" element={<ItemDetailPage />} />
              <Route path="collections" element={<CollectionsPage />} />
              <Route path="collections/:id" element={<CollectionDetailPage />} />
              <Route path="connections" element={<ConnectionsPage />} />
              <Route path="share" element={<SharePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
