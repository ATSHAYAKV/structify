import React, { useState, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import AIAssistant from '../ai/AIAssistant';
import { AuthContext } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';

/**
 * Main application layout with sidebar and navbar
 */
const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useContext(AuthContext);

  // Initialize socket connection
  useSocket(user?._id);

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main content */}
        <main className="flex-1 p-4 lg:p-6 min-h-[calc(100vh-4rem)] overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* AI Assistant - Visible on ALL pages */}
      <AIAssistant />
    </div>
  );
};

export { Layout };