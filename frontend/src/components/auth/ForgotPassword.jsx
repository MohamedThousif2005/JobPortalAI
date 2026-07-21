import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Sparkles, Send } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSubmitted(true);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      
      {/* Decorative Blur Accents */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-500/5 rounded-full blur-3xl" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        <div className="text-center">
          <Link to="/login" className="inline-flex items-center text-xs font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 group transition-colors mb-4">
            <ArrowLeft className="w-3.5 h-3.5 mr-1 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to login</span>
          </Link>
          <h2 className="text-3xl font-extrabold text-secondary-900 dark:text-white tracking-tight">
            Reset Password
          </h2>
          <p className="mt-2 text-sm text-secondary-500 dark:text-secondary-400">
            {!submitted 
              ? "Enter your email address and we'll send you a recovery link"
              : "We've dispatched recovery instructions to your inbox"}
          </p>
        </div>

        <div className="bg-white dark:bg-secondary-900/60 p-6 sm:p-8 rounded-3xl border border-secondary-200 dark:border-secondary-800/80 shadow-xl dark:shadow-2xl">
          {!submitted ? (
            <form className="space-y-5" onSubmit={handleSubmit}>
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-9"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="spinner spinner-sm border-t-white mr-2"></div>
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <span>Send Reset Link</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="rounded-2xl bg-green-50 dark:bg-green-950/20 border border-green-150 w-16 h-16 flex items-center justify-center mx-auto shadow-inner">
                <Mail className="w-8 h-8 text-green-600 dark:text-green-400 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-secondary-900 dark:text-white">
                  Check Your Inbox
                </h3>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1 max-w-xs mx-auto">
                  A reset link has been sent to <span className="font-semibold text-secondary-800 dark:text-secondary-200">{email}</span>. Click the link inside the email to configure a new password.
                </p>
              </div>
              <button
                onClick={() => setSubmitted(false)}
                className="text-xs font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 block mx-auto transition-colors"
              >
                Didn't receive the email? Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;