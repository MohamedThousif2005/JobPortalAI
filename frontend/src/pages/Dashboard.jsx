import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, isAdmin, isRecruiter, isSeeker } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  if (isRecruiter) {
    return <Navigate to="/recruiter" />;
  }

  if (isSeeker) {
    return <Navigate to="/seeker" />;
  }

  return <Navigate to="/" />;
};

export default Dashboard;