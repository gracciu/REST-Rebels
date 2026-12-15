import { Route, Routes } from 'react-router-dom';
import './App.css';
import { AppLayout } from './layouts/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { DaftarPasien } from './pages/DaftarPasien';
import { FormPasien } from './pages/FormPasien';
import { DetailPasien } from './pages/DetailPasien';
import { DaftarDokter } from './pages/DaftarDokter';
import { DaftarJanjiTemu } from './pages/DaftarJanjiTemu';
import { FormJanjiTemu } from './pages/FormJanjiTemu';
import { Antrean } from './pages/Antrean';
import { NotFound } from './pages/NotFound';
import { Login } from './pages/Login';
import { RequireAuth } from './components/auth/RequireAuth';

// Daftar halaman (route) Web
function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="pasien" element={<DaftarPasien />} />
        <Route path="pasien/baru" element={<FormPasien />} />
        <Route path="pasien/:id" element={<DetailPasien />} />
        <Route path="pasien/:id/ubah" element={<FormPasien />} />
        <Route path="dokter" element={<DaftarDokter />} />
        <Route path="janji-temu" element={<DaftarJanjiTemu />} />
        <Route path="janji-temu/baru" element={<FormJanjiTemu />} />
        <Route path="janji-temu/:id/ubah" element={<FormJanjiTemu />} />
        <Route path="antrean" element={<Antrean />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
