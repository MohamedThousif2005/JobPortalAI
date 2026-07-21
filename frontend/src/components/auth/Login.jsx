import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, CheckCircle, Sparkles, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  useEffect(() => {
    if (searchParams.get('verified') === 'true') {
      setIsVerified(true);
      toast.success('Email verified! You can now log in.', { duration: 6000 });
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      // Error handled by auth context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-secondary-50 dark:bg-secondary-950 transition-colors duration-300">
      
      {/* Decorative Column (Left Side) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary-900 via-secondary-950 to-black text-white relative overflow-hidden items-center justify-center p-12">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-green-500/5 rounded-full blur-3xl" />
        
        <div className="max-w-md space-y-8 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-primary-950/40 border border-primary-900/60 px-3.5 py-1.5 rounded-full text-xs text-primary-400 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Driven Career Platform</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
              Unlock Your Potential with <span className="text-primary-400 font-bold">Gemini AI</span>
            </h1>
            <p className="text-secondary-400 text-sm leading-relaxed">
              Step into the future of job search. Optimize your resume dynamically, prepare for coding interviews in real-time, and draft customized learning roadmaps.
            </p>
          </div>

          {/* Interactive Feature Cards */}
          <div className="space-y-4 pt-4">
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center space-x-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Resume Analyzer</h4>
                <p className="text-xs text-secondary-400 mt-0.5">Optimize descriptions to pass automated resume screeners.</p>
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center space-x-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Personalized Learning Roadmap</h4>
                <p className="text-xs text-secondary-400 mt-0.5">Generate 30-day mastery paths tailored to specific roles.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Column (Right Side) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="max-w-md w-full space-y-8">
          
          {/* Logo & Welcome */}
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-400">
              New to the platform?{' '}
              <Link to="/signup" className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-colors">
                Create a new account
              </Link>
            </p>
          </div>

          {/* Email-Verified Success Banner */}
          {isVerified && (
            <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-2xl">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 animate-bounce" />
              <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                Your email has been verified successfully! Log in below to get started.
              </p>
            </div>
          )}

          {/* Login Form Wrapper */}
          <div className="bg-white dark:bg-secondary-900/60 p-6 sm:p-8 rounded-3xl border border-secondary-200 dark:border-secondary-800/80 shadow-xl dark:shadow-2xl">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="input-label">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="input-label mb-0">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field pl-10 pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary-400 hover:text-secondary-600 dark:hover:text-white transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="checkbox-field"
                />
                <label htmlFor="remember-me" className="ml-2 text-xs font-medium text-secondary-700 dark:text-secondary-300 cursor-pointer">
                  Remember me on this device
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="spinner spinner-sm border-t-white mr-2"></div>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;