import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight, Briefcase, FileText,
  MessageSquare, Target, Clock,
  ChevronRight, Zap, MapPin, Award, Sparkles
} from 'lucide-react';
import { jobService } from '../services/jobService';

const AI_FEATURES = [
  {
    icon: FileText,
    title: 'Resume Analyzer',
    desc: 'ATS-score your resume and get keyword-level feedback instantly.',
    link: '/ai/resume-analyze',
  },
  {
    icon: Target,
    title: 'Smart Job Matching',
    desc: 'Surface roles that align perfectly with your skills and goals.',
    link: '/ai/job-match',
  },
  {
    icon: MessageSquare,
    title: 'Mock Interview AI',
    desc: 'Practice real interview questions and get live AI coaching.',
    link: '/ai/mock-interview',
  },
  {
    icon: Clock,
    title: 'Career Roadmap',
    desc: 'Generate a personalised mastery path toward your dream role.',
    link: '/ai/career-roadmap',
  },
  {
    icon: Zap,
    title: 'Resume Builder',
    desc: 'Build a professional, ATS-ready resume powered by AI.',
    link: '/ai/resume-build',
  },
  {
    icon: Sparkles,
    title: 'Interview Questions',
    desc: 'Get tailored question banks for any role or company.',
    link: '/ai/interview-questions',
  },
];

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleViewJobs = () => {
    navigate(isAuthenticated ? '/jobs' : '/login');
  };

  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const response = await jobService.getFeaturedJobs();
        setFeaturedJobs(response);
      } catch (error) {
        console.error('Error fetching featured jobs:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedJobs();
  }, []);

  return (
    <div className="seeker-portal min-h-screen">

      {/* ═══════════════════════════════════
          HERO — two-column layout
      ═══════════════════════════════════ */}
      <section className="relative overflow-hidden py-20 md:py-28">
        {/* Ambient blobs */}
        <div
          className="absolute top-[-80px] right-[-80px] w-[440px] h-[440px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.3) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[-60px] left-[-60px] w-[320px] h-[320px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(181,213,197,0.18) 0%, transparent 70%)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* ── LEFT: Copy ── */}
            <div className="animate-fade-slide" style={{ animationDelay: '0ms' }}>
              {/* Badge */}
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-wider mb-7"
                style={{ background: 'rgba(181,213,197,0.35)', color: 'var(--pista-deep)' }}
              >
                <Zap className="w-3.5 h-3.5" />
                AI-POWERED CAREER PLATFORM
              </div>

              <h1
                className="text-5xl md:text-6xl font-bold leading-tight tracking-tight mb-6"
                style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--text-headings)' }}
              >
                Your AI-Powered
                <span className="block" style={{ color: 'var(--forest-green)' }}>
                  Career Guide
                </span>
              </h1>

              <p className="text-base text-[#4A4A4A] leading-relaxed mb-8 max-w-md">
                Intelligent resume scoring, smart job matching, mock interviews,
                and personalised roadmaps — all in one place.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/signup" className="btn-forest text-sm font-semibold px-8 py-3.5">
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/jobs" className="btn-pista-outline text-sm font-semibold px-8 py-3.5">
                  Browse Jobs
                </Link>
              </div>
            </div>

            {/* ── RIGHT: Live job cards ── */}
            <div className="animate-fade-slide space-y-4" style={{ animationDelay: '120ms' }}>
              {loading ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bento-card animate-pulse h-24" />
                  ))}
                </>
              ) : featuredJobs.length > 0 ? (
                <>
                  {featuredJobs.slice(0, 3).map((job, i) => (
                    <Link
                      key={job.id}
                      to={`/jobs/${job.id}`}
                      className="bento-card flex items-center justify-between gap-4 px-6 py-5 animate-fade-slide"
                      style={{ animationDelay: `${120 + i * 70}ms` }}
                    >
                      {/* Icon */}
                      <div
                        className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                        style={{ background: 'rgba(181,213,197,0.3)', color: 'var(--forest-green)' }}
                      >
                        <Briefcase className="w-5 h-5" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-bold text-[#1A1A1A] truncate"
                          style={{ fontFamily: "'DM Serif Display', serif" }}
                        >
                          {job.title}
                        </p>
                        <p className="text-xs text-[#4A4A4A] mt-0.5">{job.companyName}</p>
                      </div>

                      {/* Meta */}
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <span className="badge-light-green text-[10px]">
                          {job.employmentType?.replace('_', ' ') || 'Full Time'}
                        </span>
                        <span className="flex items-center text-[10px] text-[#4A4A4A]/70">
                          <MapPin className="w-3 h-3 mr-0.5" />
                          {job.location || 'Remote'}
                        </span>
                      </div>
                    </Link>
                  ))}

                  <button
                    onClick={handleViewJobs}
                    className="flex items-center justify-center gap-1.5 text-xs font-semibold pt-1 w-full"
                    style={{ color: 'var(--forest-green)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View all open positions
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="bento-card text-center py-10">
                  <Briefcase className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--pista-accent)' }} />
                  <p className="text-sm text-[#4A4A4A]">No featured jobs yet.</p>
                  <Link to="/jobs" className="btn-forest text-xs font-semibold mt-4">Browse Jobs</Link>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          AI TOOLS GRID
      ═══════════════════════════════════ */}
      <section
        className="py-20"
        style={{ background: 'var(--bg-offwhite)', borderTop: '1px solid #E0EDE6' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b pb-8" style={{ borderColor: '#E0EDE6' }}>
            <div>
              <h2
                className="text-4xl font-bold tracking-tight"
                style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--text-headings)' }}
              >
                AI Power Tools
              </h2>
              <p className="text-[#4A4A4A] mt-2">
                Supercharge your job search with smart, automated assistance.
              </p>
            </div>
            <Link to="/signup" className="btn-forest text-xs font-semibold mt-6 md:mt-0 self-start md:self-auto">
              Unlock All Tools
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AI_FEATURES.map(({ icon: Icon, title, desc, link }, i) => (
              <Link
                key={title}
                to={link}
                className="ai-tool-card flex flex-col justify-between h-52 animate-fade-slide"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div>
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: '#F7F9F7', border: '1px solid #E0EDE6' }}
                  >
                    <Icon className="w-5 h-5 text-[#4A4A4A]" />
                  </div>
                  <h3
                    className="text-xl font-bold text-[#1A1A1A]"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    {title}
                  </h3>
                  <p className="text-xs text-[#4A4A4A] mt-2 leading-relaxed">{desc}</p>
                </div>
                <div className="flex items-center text-xs font-semibold mt-4" style={{ color: 'var(--forest-green)' }}>
                  <span>Explore Tool</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════
          FEATURED JOBS GRID
      ═══════════════════════════════════ */}
      <section
        className="py-20"
        style={{ background: 'rgba(181,213,197,0.08)', borderTop: '1px solid #E0EDE6' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-end justify-between mb-12 border-b pb-8" style={{ borderColor: '#E0EDE6' }}>
            <div>
              <h2
                className="text-4xl font-bold tracking-tight"
                style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--text-headings)' }}
              >
                Featured Jobs
              </h2>
              <p className="text-[#4A4A4A] mt-2">Discover top opportunities from leading companies.</p>
            </div>
            <button
              onClick={handleViewJobs}
              className="text-xs font-semibold flex items-center group"
              style={{ color: 'var(--forest-green)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bento-card animate-pulse h-48" />
              ))}
            </div>
          ) : featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.slice(0, 6).map((job, i) => (
                <div
                  key={job.id}
                  onClick={() => isAuthenticated ? navigate(`/jobs/${job.id}`) : navigate('/login')}
                  className="bento-card flex flex-col justify-between min-h-[180px] animate-fade-slide"
                  style={{ animationDelay: `${i * 60}ms`, cursor: 'pointer' }}
                >
                  <div>
                    <h4
                      className="text-lg font-bold text-[#1A1A1A] truncate"
                      style={{ fontFamily: "'DM Serif Display', serif" }}
                    >
                      {job.title}
                    </h4>
                    <p className="text-sm text-[#4A4A4A] font-medium mt-1">{job.companyName}</p>
                  </div>
                  <div
                    className="mt-4 pt-4 flex items-center justify-between text-xs"
                    style={{ borderTop: '1px solid #E0EDE6' }}
                  >
                    <span className="flex items-center text-[#4A4A4A]/80 font-medium">
                      <MapPin className="w-3.5 h-3.5 mr-1" />
                      {job.location || 'Remote'}
                    </span>
                    <span className="badge-light-green text-[10px]">
                      {job.employmentType?.replace('_', ' ') || 'Full Time'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bento-card text-center py-12">
              <Briefcase className="w-10 h-10 mx-auto mb-4" style={{ color: 'var(--pista-accent)' }} />
              <p className="text-sm text-[#4A4A4A]">No featured jobs available right now.</p>
              <Link to="/jobs" className="btn-forest text-xs font-semibold mt-4">Browse All Jobs</Link>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════
          CTA BANNER
      ═══════════════════════════════════ */}
      <section
        className="py-20"
        style={{ background: 'var(--bg-offwhite)', borderTop: '1px solid #E0EDE6' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bento-card text-center py-16 px-8 animate-fade-slide">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(181,213,197,0.4)', color: 'var(--forest-green)' }}
            >
              <Award className="w-7 h-7" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
              style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--text-headings)' }}
            >
              Ready to land your dream job?
            </h2>
            <p className="text-[#4A4A4A] text-base mb-8 max-w-lg mx-auto">
              Join professionals who use AI Career to get hired faster.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/signup" className="btn-forest font-semibold px-10 py-3.5">
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-pista-outline font-semibold px-10 py-3.5">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;