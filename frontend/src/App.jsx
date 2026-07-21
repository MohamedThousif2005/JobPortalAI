import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/common/Layout';
import Loader from './components/common/Loader';

// Lazy load components
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./components/auth/Login'));
const Signup = lazy(() => import('./components/auth/Signup'));
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword'));
const VerifyEmail = lazy(() => import('./components/auth/VerifyEmail'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Admin Components
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const PendingRegistrations = lazy(() => import('./components/admin/PendingRegistrations'));
const UserManagement = lazy(() => import('./components/admin/UserManagement'));
const CompanyManagement = lazy(() => import('./components/admin/CompanyManagement'));
const JobManagement = lazy(() => import('./components/admin/JobManagement'));

// Seeker Components
const SeekerDashboard = lazy(() => import('./components/seeker/SeekerDashboard'));
const ProfileManagement = lazy(() => import('./components/seeker/ProfileManagement'));
const ApplicationTracker = lazy(() => import('./components/seeker/ApplicationTracker'));
const SavedJobs = lazy(() => import('./components/seeker/SavedJobs'));

// Recruiter Components
const RecruiterDashboard = lazy(() => import('./components/recruiter/RecruiterDashboard'));
const CompanyProfile = lazy(() => import('./components/recruiter/CompanyProfile'));
const RecruiterJobList = lazy(() => import('./components/recruiter/JobList'));
const JobPosting = lazy(() => import('./components/recruiter/JobPosting'));
const ApplicantList = lazy(() => import('./components/recruiter/ApplicantList'));
const InterviewScheduler = lazy(() => import('./components/recruiter/InterviewScheduler'));

// AI Components
const ResumeAnalyzer = lazy(() => import('./components/ai/ResumeAnalyzer'));
const ResumeBuilder = lazy(() => import('./components/ai/ResumeBuilder'));
const JobMatchAnalyzer = lazy(() => import('./components/ai/JobMatchAnalyzer'));
const InterviewQuestionGenerator = lazy(() => import('./components/ai/InterviewQuestionGenerator'));
const MockInterview = lazy(() => import('./components/ai/MockInterview'));
const CareerRoadmap = lazy(() => import('./components/ai/CareerRoadmap'));

// Job Components
const JobList = lazy(() => import('./components/job/JobList'));
const JobDetails = lazy(() => import('./components/job/JobDetails'));

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Suspense fallback={<Loader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/jobs" element={<JobList />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              
              {/* Protected Routes */}
              <Route element={<Layout />}>
                {/* Dashboard Router */}
                <Route path="/dashboard" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'RECRUITER', 'SEEKER']}>
                    <Dashboard />
                  </ProtectedRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/registrations" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                    <PendingRegistrations />
                  </ProtectedRoute>
                } />
                <Route path="/admin/users" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                    <UserManagement />
                  </ProtectedRoute>
                } />
                <Route path="/admin/companies" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                    <CompanyManagement />
                  </ProtectedRoute>
                } />
                <Route path="/admin/jobs" element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                    <JobManagement />
                  </ProtectedRoute>
                } />
                
                {/* Seeker Routes */}
                <Route path="/seeker" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <SeekerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/seeker/profile" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <ProfileManagement />
                  </ProtectedRoute>
                } />
                <Route path="/seeker/applications" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <ApplicationTracker />
                  </ProtectedRoute>
                } />
                <Route path="/seeker/saved" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <SavedJobs />
                  </ProtectedRoute>
                } />
                
                {/* Recruiter Routes */}
                <Route path="/recruiter" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <RecruiterDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/company" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <CompanyProfile />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/jobs" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <RecruiterJobList />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/jobs/post" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <JobPosting />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/jobs/:id/edit" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <JobPosting />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/applicants" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <ApplicantList />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/interviews" element={
                  <ProtectedRoute allowedRoles={['RECRUITER']}>
                    <InterviewScheduler />
                  </ProtectedRoute>
                } />
                
                {/* AI Feature Routes */}
                <Route path="/ai/resume-analyze" element={
                  <ProtectedRoute allowedRoles={['SEEKER', 'ADMIN']}>
                    <ResumeAnalyzer />
                  </ProtectedRoute>
                } />
                <Route path="/ai/resume-build" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <ResumeBuilder />
                  </ProtectedRoute>
                } />
                <Route path="/ai/job-match" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <JobMatchAnalyzer />
                  </ProtectedRoute>
                } />
                <Route path="/ai/interview-questions" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <InterviewQuestionGenerator />
                  </ProtectedRoute>
                } />
                <Route path="/ai/mock-interview" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <MockInterview />
                  </ProtectedRoute>
                } />
                <Route path="/ai/career-roadmap" element={
                  <ProtectedRoute allowedRoles={['SEEKER']}>
                    <CareerRoadmap />
                  </ProtectedRoute>
                } />
              </Route>
              
              {/* 404 Redirect */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;