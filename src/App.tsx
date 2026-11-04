import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from './contexts/ConfigContext';
import { ToastProvider } from './contexts/ToastContext';
import { ModelsProvider } from './contexts/ModelsContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { ApiPage } from './pages/ApiPage';
import { IngestionPage } from './pages/IngestionPage';
import { ChatPage } from './pages/ChatPage';
import { ConfigPage } from './pages/ConfigPage';
function App() {
  return (
    <ConfigProvider>
      <ToastProvider>
        <ModelsProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/api" element={<ApiPage />} />
                <Route path="/ingestion" element={<IngestionPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/config" element={<ConfigPage />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </ModelsProvider>
      </ToastProvider>
    </ConfigProvider>
  );
}
export default App;
