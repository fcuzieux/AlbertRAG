import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from './contexts/ConfigContext';
import { ToastProvider } from './contexts/ToastContext';
import { UserProvider } from './contexts/UserContext';
import { ModelsProvider } from './contexts/ModelsContext';
import { CollectionsProvider } from './contexts/CollectionsContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { ApiPage } from './pages/ApiPage';
import { IngestionPage } from './pages/IngestionPage';
import { ChatPage } from './pages/ChatPage';
import { ConfigPage } from './pages/ConfigPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { UploadPage } from './pages/UploadPage';
function App() {
  return (
    <ConfigProvider>
      <ToastProvider>
        <UserProvider>
          <ModelsProvider>
            <CollectionsProvider>
              <BrowserRouter>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/collections" element={<CollectionsPage />} />
                    <Route path="/api" element={<ApiPage />} />
                    <Route path="/ingestion" element={<IngestionPage />} />
                    <Route path="/upload" element={<UploadPage />} />
                    <Route path="/chat" element={<ChatPage />} />
                    <Route path="/config" element={<ConfigPage />} />
                  </Routes>
                </Layout>
              </BrowserRouter>
            </CollectionsProvider>
          </ModelsProvider>
        </UserProvider>
      </ToastProvider>
    </ConfigProvider>
  );
}
export default App;
