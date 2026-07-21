import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader, MailCheck, KeyRound, ArrowLeft } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const emailParam = params.get('email') || '';
  const token = params.get('token');

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isVerified, setIsVerified] = useState(false);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!emailParam) {
      toast.error('Email parameter is missing. Please register again.');
      return;
    }
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.verifyOtp(emailParam, otp);
      setIsVerified(true);
      toast.success(res.message || 'Account activated successfully!');
      setTimeout(() => {
        navigate('/login?verified=true');
      }, 3000);
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!emailParam) {
      toast.error('Email parameter is missing.');
      return;
    }
    setResending(true);
    try {
      const res = await authService.resendOtp(emailParam);
      toast.success(res.message || 'OTP resent successfully!');
      setTimer(60);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend OTP';
      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  // If verified (either automatically or manually via OTP screen success)
  if (isVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4 relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary-600/10 rounded-full blur-3xl" />
        
        <div className="max-w-md w-full text-center relative z-10">
          <div className="bg-white dark:bg-secondary-900/60 p-8 sm:p-10 rounded-3xl border border-secondary-200 dark:border-secondary-800/80 shadow-2xl">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-green-50 dark:bg-green-950/20 border border-green-150 rounded-full flex items-center justify-center shadow-inner">
                <CheckCircle className="w-10 h-10 text-green-650 dark:text-green-400 animate-bounce" />
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-secondary-900 dark:text-white tracking-tight">
              Email Verified!
            </h1>
            <p className="text-secondary-500 dark:text-secondary-400 mt-3 leading-relaxed text-sm">
              Your account has been activated. You are being redirected to login shortly, or click below.
            </p>

            <Link
              to="/login"
              className="mt-8 btn-primary w-full py-3"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // OTP Verification Form
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-primary-600/10 rounded-full blur-3xl" />

      <div className="max-w-md w-full text-center relative z-10">
        <div className="bg-white dark:bg-secondary-900/60 p-8 sm:p-10 rounded-3xl border border-secondary-200 dark:border-secondary-800/80 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-primary-50 dark:bg-primary-950/20 border border-primary-150 rounded-full flex items-center justify-center shadow-inner">
              <MailCheck className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            </div>
          </div>

          <h1 className="text-3xl font-extrabold text-secondary-900 dark:text-white tracking-tight">
            Verify Email
          </h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-450 mt-2">
            We dispatched a 6-digit OTP code to
          </p>
          <p className="text-sm font-bold text-primary-600 dark:text-primary-400 mt-0.5 mb-6 truncate max-w-xs mx-auto">
            {emailParam || 'your registered email'}
          </p>

          <form onSubmit={handleVerify} className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-secondary-400 dark:text-secondary-500" />
              </div>
              <input
                type="text"
                maxLength={6}
                pattern="\d{6}"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000 000"
                className="input-field pl-10 text-center text-xl font-bold tracking-[0.4em]"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full btn-primary py-3"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify & Activate</span>
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center justify-between space-y-4 pt-4 border-t border-secondary-100 dark:border-secondary-800">
            <div className="text-xs">
              {timer > 0 ? (
                <span className="text-secondary-500 dark:text-secondary-400">
                  Resend code in <span className="font-bold text-primary-600">{timer}s</span>
                </span>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-bold transition-colors disabled:opacity-50"
                >
                  {resending ? 'Resending...' : 'Resend OTP'}
                </button>
              )}
            </div>

            <Link
              to="/login"
              className="inline-flex items-center text-xs text-secondary-500 hover:text-secondary-800 dark:text-secondary-400 group transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
