import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, Phone, Eye, EyeOff, ChevronRight, Zap, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const inputBase = {
  background: '#F7F9F7',
  border: '1px solid #E0EDE6',
};

const Signup = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    role: 'SEEKER',
    companyName: '',
    companyWebsite: '',
    industry: '',
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateForm = () => {
    if (!formData.firstName || formData.firstName.trim().length < 2) {
      toast.error('First name must be at least 2 characters'); return false;
    }
    if (!formData.lastName || formData.lastName.trim().length < 2) {
      toast.error('Last name must be at least 2 characters'); return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address'); return false;
    }
    if (!/^\+?[0-9]{10,15}$/.test(formData.phone)) {
      toast.error('Phone number must contain between 10 and 15 digits'); return false;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters'); return false;
    }
    if (formData.role === 'RECRUITER') {
      if (!formData.companyName || formData.companyName.trim().length < 2) {
        toast.error('Company name is required'); return false;
      }
      if (!formData.companyWebsite || formData.companyWebsite.trim().length < 2) {
        toast.error('Company website is required'); return false;
      }
      if (!formData.industry || formData.industry.trim().length < 2) {
        toast.error('Industry is required'); return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const payload = { ...formData };
      if (payload.role !== 'RECRUITER') {
        delete payload.companyName;
        delete payload.companyWebsite;
        delete payload.industry;
      }
      await register(payload);
      navigate(`/verify-email?email=${encodeURIComponent(payload.email)}`);
    } catch {
      // handled by auth context
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "block text-xs font-bold uppercase tracking-wider mb-1.5";
  const fieldWrap = "relative";
  const iconWrap = "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none";
  const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl text-sm text-[#1A1A1A] outline-none transition-all";

  const handleFocus = (e) => { e.target.style.borderColor = 'var(--pista-accent)'; };
  const handleBlur  = (e) => { e.target.style.borderColor = '#E0EDE6'; };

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

      <div className="w-full max-w-lg relative animate-fade-slide" style={{ animationDelay: '0ms' }}>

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
            Create your account
          </h1>
          <p className="text-sm text-[#4A4A4A] mt-2">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold hover:underline"
              style={{ color: 'var(--forest-green)' }}
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Form card */}
        <div className="bento-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className={labelClass} style={{ color: '#4A4A4A' }}>First Name</label>
                <div className={fieldWrap}>
                  <div className={iconWrap}><User className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                  <input
                    id="firstName" name="firstName" type="text" required
                    value={formData.firstName} onChange={handleChange}
                    placeholder="Jane"
                    className={inputClass} style={inputBase}
                    onFocus={handleFocus} onBlur={handleBlur}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="lastName" className={labelClass} style={{ color: '#4A4A4A' }}>Last Name</label>
                <div className={fieldWrap}>
                  <div className={iconWrap}><User className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                  <input
                    id="lastName" name="lastName" type="text" required
                    value={formData.lastName} onChange={handleChange}
                    placeholder="Doe"
                    className={inputClass} style={inputBase}
                    onFocus={handleFocus} onBlur={handleBlur}
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className={labelClass} style={{ color: '#4A4A4A' }}>Email Address</label>
              <div className={fieldWrap}>
                <div className={iconWrap}><Mail className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                <input
                  id="reg-email" name="email" type="email" autoComplete="email" required
                  value={formData.email} onChange={handleChange}
                  placeholder="name@example.com"
                  className={inputClass} style={inputBase}
                  onFocus={handleFocus} onBlur={handleBlur}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className={labelClass} style={{ color: '#4A4A4A' }}>Phone Number</label>
              <div className={fieldWrap}>
                <div className={iconWrap}><Phone className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                <input
                  id="phone" name="phone" type="tel" required
                  value={formData.phone} onChange={handleChange}
                  placeholder="+1 555-0199"
                  className={inputClass} style={inputBase}
                  onFocus={handleFocus} onBlur={handleBlur}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className={labelClass} style={{ color: '#4A4A4A' }}>Password</label>
              <div className={fieldWrap}>
                <div className={iconWrap}><Lock className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                <input
                  id="reg-password" name="password" type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password" required
                  value={formData.password} onChange={handleChange}
                  placeholder="Min. 8 characters"
                  className={`${inputClass} pr-11`} style={inputBase}
                  onFocus={handleFocus} onBlur={handleBlur}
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

            {/* Role */}
            <div>
              <label htmlFor="role" className={labelClass} style={{ color: '#4A4A4A' }}>Account Type</label>
              <select
                id="role" name="role"
                value={formData.role} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl text-sm text-[#1A1A1A] outline-none appearance-none cursor-pointer"
                style={{
                  ...inputBase,
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.75rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.25em 1.25em',
                  paddingRight: '2.5rem',
                }}
              >
                <option value="SEEKER">Job Seeker</option>
                <option value="RECRUITER">Recruiter / Employer</option>
              </select>
            </div>

            {/* Recruiter extra fields */}
            {formData.role === 'RECRUITER' && (
              <div
                className="space-y-4 pt-4"
                style={{ borderTop: '1px solid #E0EDE6' }}
              >
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#4A4A4A' }}>
                  Company Details
                </p>

                <div>
                  <label htmlFor="companyName" className={labelClass} style={{ color: '#4A4A4A' }}>Company Name</label>
                  <div className={fieldWrap}>
                    <div className={iconWrap}><Building className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                    <input
                      id="companyName" name="companyName" type="text" required
                      value={formData.companyName} onChange={handleChange}
                      placeholder="Acme Corp"
                      className={inputClass} style={inputBase}
                      onFocus={handleFocus} onBlur={handleBlur}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="companyWebsite" className={labelClass} style={{ color: '#4A4A4A' }}>Company Website</label>
                  <div className={fieldWrap}>
                    <div className={iconWrap}><Building className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                    <input
                      id="companyWebsite" name="companyWebsite" type="url" required
                      value={formData.companyWebsite} onChange={handleChange}
                      placeholder="https://company.com"
                      className={inputClass} style={inputBase}
                      onFocus={handleFocus} onBlur={handleBlur}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="industry" className={labelClass} style={{ color: '#4A4A4A' }}>Industry</label>
                  <div className={fieldWrap}>
                    <div className={iconWrap}><Building className="h-4 w-4 text-[#4A4A4A]/50" /></div>
                    <input
                      id="industry" name="industry" type="text" required
                      value={formData.industry} onChange={handleChange}
                      placeholder="e.g. Technology, Finance"
                      className={inputClass} style={inputBase}
                      onFocus={handleFocus} onBlur={handleBlur}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-forest w-full py-3 text-sm font-semibold mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-2" />
                  Creating account…
                </>
              ) : (
                <>
                  Create Account
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>

          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#4A4A4A' }}>
          By creating an account, you agree to our{' '}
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

export default Signup;