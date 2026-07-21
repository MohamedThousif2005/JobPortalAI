import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';

// Auth
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';

// Admin
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import CompanyManagement from './components/admin/CompanyManagement';
import JobManagement from './components/admin/JobManagement';
import Analytics from './components/admin/Analytics';
import PendingRegistrations from './components/admin/PendingRegistrations';

// AI
import ResumeAnalyzer from './components/ai/ResumeAnalyzer';
import ResumeBuilder from './components/ai/ResumeBuilder';
import JobMatchAnalyzer from './components/ai/JobMatchAnalyzer';
import InterviewQuestionGenerator from './components/ai/InterviewQuestionGenerator';
import MockInterview from './components/ai/MockInterview';
import CareerRoadmap from './components/ai/CareerRoadmap';

// Job
import JobList from './components/job/JobList';
import JobDetails from './components/job/JobDetails';

// Protected Route
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/common/Layout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: 'jobs', element: <JobList /> },
      { path: 'jobs/:id', element: <JobDetails /> },
      
      // Auth routes (public)
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Signup /> },
      { path: 'forgot-password', element: <ForgotPassword /> },
      
      // Admin routes
      {
        path: 'admin',
        element: <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: 'users', element: <UserManagement /> },
          { path: 'companies', element: <CompanyManagement /> },
          { path: 'jobs', element: <JobManagement /> },
          { path: 'analytics', element: <Analytics /> },
          { path: 'registrations', element: <PendingRegistrations /> }
        ]
      },
      
      // AI routes
      {
        path: 'ai',
        children: [
          {
            path: 'resume-analyze',
            element: <ProtectedRoute allowedRoles={['SEEKER', 'ADMIN']} />,
            children: [{ index: true, element: <ResumeAnalyzer /> }]
          },
          {
            path: 'resume-build',
            element: <ProtectedRoute allowedRoles={['SEEKER']} />,
            children: [{ index: true, element: <ResumeBuilder /> }]
          },
          {
            path: 'job-match',
            element: <ProtectedRoute allowedRoles={['SEEKER']} />,
            children: [{ index: true, element: <JobMatchAnalyzer /> }]
          },
          {
            path: 'interview-questions',
            element: <ProtectedRoute allowedRoles={['SEEKER']} />,
            children: [{ index: true, element: <InterviewQuestionGenerator /> }]
          },
          {
            path: 'mock-interview',
            element: <ProtectedRoute allowedRoles={['SEEKER']} />,
            children: [{ index: true, element: <MockInterview /> }]
          },
          {
            path: 'career-roadmap',
            element: <ProtectedRoute allowedRoles={['SEEKER']} />,
            children: [{ index: true, element: <CareerRoadmap /> }]
          }
        ]
      },
      
      // Dashboard
      {
        path: 'dashboard',
        element: <ProtectedRoute />,
        children: [{ index: true, element: <Dashboard /> }]
      }
    ]
  }
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default router;