import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CircleAlert, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { MedicareLogo } from '../components/ui/MedicareLogo';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { NAV_ITEMS } from '../components/layout/navItems';
import { useAuth } from '../context/useAuth';
import { errorMessage } from '../utils/apiErrors';

export function Login() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  // true saat sedang proses login
  const [loading, setLoading] = useState(false);

  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'Masuk · MediCare Clinic';
  }, []);

  // kalau login gagal, kursor balik ke kolom kata sandi
  useEffect(() => {
    if (formError) passwordRef.current?.focus();
  }, [formError]);

  // kalau sudah login, langsung ke dashboard
  if (admin) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newErrors: typeof errors = {};
    if (!username.trim()) newErrors.username = 'Nama pengguna wajib diisi';
    if (!password) newErrors.password = 'Kata sandi wajib diisi';
    setErrors(newErrors);
    setFormError('');

    // fokus ke kolom yang masih kosong
    if (newErrors.username) {
      usernameRef.current?.focus();
      return;
    }
    if (newErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <aside className="login__brand">
        {/* hiasan lingkaran */}
        <svg className="login__rings" viewBox="0 0 880 880" aria-hidden>
          <circle cx="440" cy="440" r="439" strokeOpacity="0.06" />
          <circle cx="440" cy="440" r="359" strokeOpacity="0.08" />
          <circle cx="440" cy="440" r="279" strokeOpacity="0.1" />
          <circle cx="440" cy="440" r="199" strokeOpacity="0.12" />
        </svg>
        <div className="login__glow" aria-hidden />

        <div className="login__logo">
          <span className="login__logo-tile">
            <MedicareLogo />
          </span>
          <div>
            <b>MediCare</b>
            <span>Clinic</span>
          </div>
        </div>

        <div className="login__hero">
          <p className="login__kick">Web Admin MediCare Clinic</p>
          <h2>
            Klinik yang tertata, <em>dari satu layar.</em>
          </h2>
          <p>Data pasien, dokter, janji temu, dan antrean dikelola dalam satu ruang kerja untuk Admin Klinik.</p>

          {/* menu yang ada di web (tanpa Dashboard) */}
          <ul className="login__mods">
            {NAV_ITEMS.slice(1).map((item) => (
              <li key={item.to}>
                <span>
                  <item.icon size={18} aria-hidden />
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <p className="login__note">Khusus Admin Klinik. Pasien memakai aplikasi Mobile, Dokter memakai aplikasi Desktop.</p>
      </aside>

      <div className="login__side">
        <div className="login__top">
          <ThemeToggle />
        </div>

        <div className="login__formwrap">
          <form className="login__form" noValidate onSubmit={handleSubmit}>
            <div>
              <h1>Masuk</h1>
              <p className="login__lead">Gunakan akun Admin Klinik Anda.</p>
            </div>

            {formError && (
              <div className="login__msg" role="alert">
                <CircleAlert size={18} aria-hidden />
                <p>
                  <b>Gagal masuk</b>
                  {formError}
                </p>
              </div>
            )}

            <div className={errors.username ? 'field field--error' : 'field'}>
              <label className="field__label" htmlFor="username">
                Nama Pengguna
              </label>
              <input
                ref={usernameRef}
                id="username"
                className="input"
                autoComplete="username"
                value={username}
                disabled={loading}
                aria-invalid={!!errors.username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors({ ...errors, username: undefined });
                }}
              />
              {errors.username && (
                <p className="field__error">
                  <CircleAlert size={14} aria-hidden />
                  {errors.username}
                </p>
              )}
            </div>

            <div className={errors.password ? 'field field--error' : 'field'}>
              <label className="field__label" htmlFor="password">
                Kata Sandi
              </label>
              <div className="login__pw">
                <input
                  ref={passwordRef}
                  id="password"
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  disabled={loading}
                  aria-invalid={!!errors.password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({ ...errors, password: undefined });
                  }}
                />
                <button
                  type="button"
                  className="icon-btn login__eye"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  disabled={loading}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                </button>
              </div>
              {errors.password && (
                <p className="field__error">
                  <CircleAlert size={14} aria-hidden />
                  {errors.password}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn--primary btn--block login__submit" disabled={loading}>
              {loading && <LoaderCircle size={18} className="spin" aria-hidden />}
              <span>{loading ? 'Memproses…' : 'Masuk'}</span>
            </button>

            <p className="login__help">Lupa kata sandi? Hubungi administrator sistem.</p>
          </form>
        </div>

        <p className="login__foot">© MediCare Clinic · Web Admin</p>
      </div>
    </div>
  );
}
