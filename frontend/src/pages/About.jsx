import React from 'react';
import { Rocket, Users, Target, Award, Sparkles } from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Platform',
      description: 'Leveraging advanced AI to provide intelligent career guidance and personalized recommendations.'
    },
    {
      icon: Users,
      title: 'For Everyone',
      description: 'Whether you\'re a job seeker, recruiter, or career changer, our platform serves your needs.'
    },
    {
      icon: Target,
      title: 'Career Growth',
      description: 'We help you identify the right path and provide the tools to achieve your career goals.'
    },
    {
      icon: Award,
      title: 'Industry Standard',
      description: 'Trusted by professionals and companies worldwide for career development and recruitment.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
          <Rocket className="w-4 h-4 text-primary-600 dark:text-primary-400" />
          <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
            About Us
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-secondary-900 dark:text-white mb-4">
          Empowering Careers with{' '}
          <span className="gradient-text">Artificial Intelligence</span>
        </h1>
        <p className="text-xl text-secondary-600 dark:text-secondary-400 max-w-3xl mx-auto">
          We combine cutting-edge AI technology with human expertise to revolutionize career guidance and recruitment.
        </p>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {features.map((feature, index) => (
          <div key={index} className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-lg transition-all">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4">
              <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
              {feature.title}
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400">
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      {/* Mission */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-2xl p-8 md:p-12 border border-primary-200 dark:border-primary-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-secondary-900 dark:text-white mb-4">
            Our Mission
          </h2>
          <p className="text-lg text-secondary-700 dark:text-secondary-300">
            To democratize career guidance by making AI-powered tools accessible to everyone,
            helping professionals make informed decisions and achieve their career aspirations.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">10K+</div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">Active Jobs</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">50K+</div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">Job Seekers</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text">95%</div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">Success Rate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;