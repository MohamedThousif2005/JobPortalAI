import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, CheckCircle, ChevronRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  useEffect(() => {
    if (searchParams.get('verified') === 'true') {
      setIsVerified(true);
      toast.success('Email verified! You can now log in.', { duration: 6000 });
    }
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch {
      // handled by auth context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="seeker-portal min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">

      {/* Ambient blobs */}
      <div
        className="absolute top-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.3) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.18) 0%, transparent 70%)' }}
      />

      <div className="w-full max-w-md relative animate-fade-slide" style={{ animationDelay: '0ms' }}>

        {/* Brand mark */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--forest-green)' }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span
            className="text-xl font-bold"
            style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--forest-green)' }}
          >
            AI Career
          </span>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--text-headings)' }}
          >
            Welcome back
          </h1>
          <p className="text-sm text-[#4A4A4A] mt-2">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold hover:underline"
              style={{ color: 'var(--forest-green)' }}
            >
              Sign up free
            </Link>
          </p>
        </div>

        {/* Verified banner */}
        {isVerified && (
          <div
            className="flex items-start gap-3 p-4 rounded-2xl mb-6"
            style={{ background: 'rgba(181,213,197,0.25)', border: '1px solid rgba(122,184,154,0.4)' }}
          >
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--forest-green)' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--forest-green)' }}>
              Email verified! You're ready to log in.
            </p>
          </div>
        )}

        {/* Form card */}
        <div className="bento-card p-8 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wider mb-1.5"
                style={{ color: '#4A4A4A' }}
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-[#4A4A4A]/50" />
                </div>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-[#1A1A1A] outline-none transition-all"
                  style={{
                    background: '#F7F9F7',
                    border: '1px solid #E0EDE6',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--pista-accent)'}
                  onBlur={e => e.target.style.borderColor = '#E0EDE6'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold uppercase tracking-wider"
                  style={{ color: '#4A4A4A' }}
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--forest-green)' }}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-[#4A4A4A]/50" />
                </div>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-[#1A1A1A] outline-none transition-all"
                  style={{ background: '#F7F9F7', border: '1px solid #E0EDE6' }}
                  onFocus={e => e.target.style.borderColor = 'var(--pista-accent)'}
                  onBlur={e => e.target.style.borderColor = '#E0EDE6'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center"
                  style={{ color: '#4A4A4A', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2.5">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="w-4 h-4 rounded cursor-pointer"
                style={{ accentColor: 'var(--forest-green)' }}
              />
              <label
                htmlFor="remember-me"
                className="text-xs font-medium cursor-pointer select-none"
                style={{ color: '#4A4A4A' }}
              >
                Remember me on this device
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-forest w-full py-3 text-sm font-semibold"
            >
              {loading ? (
                <>
                  <div
                    className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-2"
                  />
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative pt-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: '#E0EDE6' }} />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-xs" style={{ background: '#fff', color: '#4A4A4A' }}>
                New here?
              </span>
            </div>
          </div>

          <Link
            to="/signup"
            className="btn-pista-outline w-full flex items-center justify-center gap-2 text-sm font-semibold py-3"
          >
            Create a free account
          </Link>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#4A4A4A' }}>
          By signing in, you agree to our{' '}
          <span className="font-semibold cursor-pointer hover:underline" style={{ color: 'var(--forest-green)' }}>
            Terms
          </span>{' '}
          and{' '}
          <span className="font-semibold cursor-pointer hover:underline" style={{ color: 'var(--forest-green)' }}>
            Privacy Policy
          </span>.
        </p>
      </div>
    </div>
  );
};

export default Login;