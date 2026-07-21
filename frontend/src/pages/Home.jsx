import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Briefcase, FileText, MessageSquare, Target, Clock, Users, Award } from 'lucide-react';
import { jobService } from '../services/jobService';
import JobCard from '../components/job/JobCard';

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Resume Analysis',
      description: 'Get instant feedback on your resume with ATS compatibility scoring.',
      link: '/ai/resume-analyze'
    },
    {
      icon: Target,
      title: 'Smart Job Matching',
      description: 'Find the perfect job match based on your skills and preferences.',
      link: '/ai/job-match'
    },
    {
      icon: MessageSquare,
      title: 'Mock Interview Practice',
      description: 'Practice with AI-powered mock interviews and get real-time feedback.',
      link: '/ai/mock-interview'
    },
    {
      icon: Clock,
      title: 'Career Roadmap',
      description: 'Get a personalized career roadmap to achieve your goals.',
      link: '/ai/career-roadmap'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-secondary-900 dark:text-white mb-6">
              Your AI-Powered Career
              <span className="gradient-text block">Guidance Platform</span>
            </h1>
            <p className="text-xl text-secondary-600 dark:text-secondary-300 mb-8">
              Get intelligent career advice, resume analysis, and personalized job recommendations powered by advanced AI.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/signup"
                className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/jobs"
                className="px-8 py-3 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
              >
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white dark:bg-secondary-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-secondary-900 dark:text-white mb-4">
              AI Features for Your Career
            </h2>
            <p className="text-secondary-600 dark:text-secondary-400">
              Leverage cutting-edge AI technology to accelerate your career growth
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="group p-6 bg-secondary-50 dark:bg-secondary-800 rounded-xl hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-secondary-600 dark:text-secondary-400">
                  {feature.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 bg-secondary-50 dark:bg-secondary-800/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-secondary-900 dark:text-white">
                Featured Jobs
              </h2>
              <p className="text-secondary-600 dark:text-secondary-400">
                Discover top opportunities from leading companies
              </p>
            </div>
            <Link
              to="/jobs"
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-white dark:bg-secondary-800 rounded-lg p-6 h-48">
                    <div className="h-4 bg-secondary-200 dark:bg-secondary-700 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded w-1/2 mb-4"></div>
                    <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.slice(0, 6).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-secondary-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text">10K+</div>
              <p className="text-secondary-600 dark:text-secondary-400 mt-2">Active Jobs</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text">50K+</div>
              <p className="text-secondary-600 dark:text-secondary-400 mt-2">Job Seekers</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text">2K+</div>
              <p className="text-secondary-600 dark:text-secondary-400 mt-2">Companies</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text">95%</div>
              <p className="text-secondary-600 dark:text-secondary-400 mt-2">Success Rate</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;