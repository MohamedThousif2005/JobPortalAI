import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-secondary-900 border-t border-secondary-200 dark:border-secondary-700">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <h3 className="text-2xl font-bold gradient-text mb-4">AI Career</h3>
            <p className="text-secondary-600 dark:text-secondary-400 text-sm">
              Smart career guidance powered by AI technology.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-secondary-900 dark:text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/jobs" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Browse Jobs</Link></li>
              <li><Link to="/ai/resume-analyze" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">AI Tools</Link></li>
              <li><Link to="/about" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">About Us</Link></li>
              <li><Link to="/contact" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Contact</Link></li>
            </ul>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 className="font-semibold text-secondary-900 dark:text-white mb-4">For Job Seekers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/seeker/profile" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Create Profile</Link></li>
              <li><Link to="/seeker/applications" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Track Applications</Link></li>
              <li><Link to="/ai/career-roadmap" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Career Roadmap</Link></li>
              <li><Link to="/ai/mock-interview" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-400 dark:hover:text-primary-400">Mock Interview</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-secondary-900 dark:text-white mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2 text-secondary-600 dark:text-secondary-400">
                <Mail className="w-4 h-4" />
                <span>support@aicareer.com</span>
              </li>
              <li className="flex items-center space-x-2 text-secondary-600 dark:text-secondary-400">
                <Phone className="w-4 h-4" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-2 text-secondary-600 dark:text-secondary-400">
                <MapPin className="w-4 h-4" />
                <span>San Francisco, CA</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-8 pt-8 border-t border-secondary-200 dark:border-secondary-700 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-secondary-500 dark:text-secondary-400">
            © 2024 AI Career Platform. All rights reserved.
          </p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;