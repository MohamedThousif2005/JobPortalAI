import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import SeekerNavbar from './SeekerNavbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { isAuthenticated, isSeeker } = useAuth();

  const showSidebar = isAuthenticated && !isSeeker;

  return (
    <div className={
      isSeeker
        ? "min-h-screen seeker-portal transition-all duration-300"
        : "min-h-screen bg-secondary-50 dark:bg-secondary-950 text-secondary-900 dark:text-white transition-colors duration-300"
    }>
      {isSeeker ? (
        <SeekerNavbar />
      ) : (
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      )}
      
      <div className="flex">
        {showSidebar && (
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          />
        )}
        
        <main className={`flex-1 ${
          showSidebar 
            ? isSidebarCollapsed 
              ? 'lg:ml-28' 
              : 'lg:ml-72' 
            : ''
        } transition-all duration-300 min-h-[calc(100vh-4rem)]`}>
          <div className="container mx-auto px-4 py-8">
            <Outlet />
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default Layout;