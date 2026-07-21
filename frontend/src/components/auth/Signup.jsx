import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, Phone, Eye, EyeOff, Sparkles, ChevronRight, Building } from 'lucide-react';
import toast from 'react-hot-toast';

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
    industry: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.firstName || formData.firstName.trim().length < 2) {
      toast.error('First name must be at least 2 characters');
      return false;
    }
    if (!formData.lastName || formData.lastName.trim().length < 2) {
      toast.error('Last name must be at least 2 characters');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast.error('Phone number must contain between 10 and 15 digits');
      return false;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return false;
    }
    if (formData.role === 'RECRUITER') {
      if (!formData.companyName || formData.companyName.trim().length < 2) {
        toast.error('Company Name is required for Recruiters (min 2 characters)');
        return false;
      }
      if (!formData.companyWebsite || formData.companyWebsite.trim().length < 2) {
        toast.error('Company Website is required for Recruiters');
        return false;
      }
      if (!formData.industry || formData.industry.trim().length < 2) {
        toast.error('Industry is required for Recruiters');
        return false;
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
      const response = await register(payload);
      navigate(`/verify-email?email=${encodeURIComponent(payload.email)}`);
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
              Join the Next-Gen <span className="text-primary-400 font-bold">Job Portal</span>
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
                <h4 className="text-sm font-bold">Mock Interview Evaluator</h4>
                <p className="text-xs text-secondary-400 mt-0.5">Receive direct scores, key improvement tips, and answer breakdowns.</p>
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center space-x-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Recruiter Match Engine</h4>
                <p className="text-xs text-secondary-400 mt-0.5">Verify candidate resume similarity scores before reaching out.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Column (Right Side) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-16 overflow-y-auto max-h-screen">
        <div className="max-w-md w-full space-y-8 py-8">
          
          {/* Welcome Text */}
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white">
              Create Your Account
            </h2>
            <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-colors">
                Sign in instead
              </Link>
            </p>
          </div>

          {/* Form Container */}
          <div className="bg-white dark:bg-secondary-900/60 p-6 sm:p-8 rounded-3xl border border-secondary-200 dark:border-secondary-800/80 shadow-xl dark:shadow-2xl">
            <form className="space-y-4" onSubmit={handleSubmit}>
              
              {/* Names row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="input-label">
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                    </div>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={handleChange}
                      className="input-field pl-9"
                      placeholder="Jane"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="lastName" className="input-label">
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                    </div>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      className="input-field pl-9"
                      placeholder="Doe"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="input-label">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field pl-9"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="input-label">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="input-field pl-9"
                    placeholder="+1 555-0199"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="input-label">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field pl-9 pr-9"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary-400 hover:text-secondary-650"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Role Select */}
              <div>
                <label htmlFor="role" className="input-label">
                  Account Type
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="select-field"
                >
                  <option value="SEEKER">Job Seeker</option>
                  <option value="RECRUITER">Recruiter / Employer</option>
                </select>
              </div>

              {/* Dynamic Recruiter Details */}
              {formData.role === 'RECRUITER' && (
                <div className="space-y-4 pt-2 border-t border-secondary-100 dark:border-secondary-800 transition-all">
                  <div>
                    <label htmlFor="companyName" className="input-label">
                      Company Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Building className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                      </div>
                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={handleChange}
                        className="input-field pl-9"
                        placeholder="Company name"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="companyWebsite" className="input-label">
                      Company Website
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Building className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                      </div>
                      <input
                        id="companyWebsite"
                        name="companyWebsite"
                        type="url"
                        required
                        value={formData.companyWebsite}
                        onChange={handleChange}
                        className="input-field pl-9"
                        placeholder="https://company.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="industry" className="input-label">
                      Industry
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Building className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                      </div>
                      <input
                        id="industry"
                        name="industry"
                        type="text"
                        required
                        value={formData.industry}
                        onChange={handleChange}
                        className="input-field pl-9"
                        placeholder="e.g. Technology, Biotech, Finance"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 mt-4 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="spinner spinner-sm border-t-white mr-2"></div>
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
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

export default Signup;