import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaChartBar, FaTint, FaUsers, FaBars, FaTimes, FaHospital, FaCog } from 'react-icons/fa';

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartBar />, path: '/admin' },
    { id: 'inventory', label: 'Blood Inventory', icon: <FaTint />, path: '/admin/inventory' },
    { id: 'requests', label: 'Recipient Requests', icon: <FaUsers />, path: '/admin/requests' },
    { id: 'hospital', label: 'Hospital Profile', icon: <FaHospital />, path: '/admin/profile' },
    { id: 'settings', label: 'Settings', icon: <FaCog />, path: '/admin/settings' },
  ];

  const sidebarVariants = {
    open: { width: '250px', transition: { duration: 0.3 } },
    closed: { width: '80px', transition: { duration: 0.3 } }
  };

  const itemVariants = {
    open: { opacity: 1, x: 0 },
    closed: { opacity: 0, x: -20 }
  };

  return (
    <motion.div
      variants={sidebarVariants}
      animate={isOpen ? 'open' : 'closed'}
      className="bg-red-600 text-white h-screen fixed left-0 top-0 z-30"
    >
      <div className="p-4 flex justify-between items-center">
        {isOpen && (
          <motion.h2
            initial="closed"
            animate="open"
            variants={itemVariants}
            className="text-xl font-bold"
          >
            Admin Panel
          </motion.h2>
        )}
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-red-700 rounded transition-colors"
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center p-4 hover:bg-red-700 transition-colors ${
                isActive ? 'bg-red-700' : ''
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {isOpen && (
                <motion.span
                  variants={itemVariants}
                  initial="closed"
                  animate="open"
                  className="ml-4"
                >
                  {item.label}
                </motion.span>
              )}
            </Link>
          );
        })}
      </nav>
    </motion.div>
  );
};

export default AdminSidebar; 