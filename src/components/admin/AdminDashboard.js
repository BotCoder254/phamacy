import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

const AdminDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const contentVariants = {
    open: { marginLeft: '250px', transition: { duration: 0.3 } },
    closed: { marginLeft: '80px', transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      
      <motion.main
        variants={contentVariants}
        animate={isSidebarOpen ? 'open' : 'closed'}
        className="min-h-screen bg-gray-50 transition-all duration-300"
      >
        <div className="p-8">
          <Outlet />
        </div>
      </motion.main>
    </div>
  );
};

export default AdminDashboard; 