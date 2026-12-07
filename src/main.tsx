import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import './styles/global.css';
import { AppProvider } from './app/AppContext';
import { ErrorBoundary } from './ui/States';
import { PlainLayout, VehicleLayout } from './pages/VehicleLayout';
import { Home } from './pages/Home';
import { About, NotFound } from './pages/About';
import { Library } from './pages/Library';
import { VehicleOverview } from './pages/VehicleOverview';
import { ManualLayout } from './pages/ManualLayout';
import { ManualPageView } from './pages/ManualPageView';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AppProvider>
        <ErrorBoundary>
          <Routes>
            <Route element={<PlainLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="favoris" element={<Library />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="v/:vehicleId" element={<VehicleLayout />}>
              <Route index element={<VehicleOverview />} />
              <Route path="favoris" element={<Library />} />
              <Route path="manuel" element={<ManualLayout />}>
                <Route path=":pageId" element={<ManualPageView />} />
              </Route>
            </Route>
          </Routes>
        </ErrorBoundary>
      </AppProvider>
    </HashRouter>
  </StrictMode>,
);
