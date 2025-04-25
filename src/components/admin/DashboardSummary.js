import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { db } from '../../firebase/config';
import { collection, query, where, onSnapshot, doc, getDoc, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';

const DashboardSummary = () => {
  const [summaryData, setSummaryData] = useState({
    totalDonations: 0,
    pendingRequests: 0,
    totalRecipients: 0,
    availableUnits: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    // Subscribe to dashboard summary
    const summaryRef = doc(db, 'hospitals', hospitalId, 'dashboard-summary', 'stats');
    const unsubscribeSummary = onSnapshot(summaryRef, (doc) => {
      if (doc.exists()) {
        setSummaryData(prev => ({
          ...prev,
          ...doc.data()
        }));
      }
    });

    // Subscribe to recent activity
    const activityRef = collection(db, 'hospitals', hospitalId, 'activity');
    const activityQuery = query(activityRef, orderBy('timestamp', 'desc'), limit(5));
    const unsubscribeActivity = onSnapshot(activityQuery, (snapshot) => {
      const activities = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate()
      }));
      setSummaryData(prev => ({
        ...prev,
        recentActivity: activities
      }));
      setLoading(false);
    });

    return () => {
      unsubscribeSummary();
      unsubscribeActivity();
    };
  }, [currentUser]);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Donations',
      value: summaryData.totalDonations,
      color: 'bg-red-500',
      icon: '🩸'
    },
    {
      title: 'Pending Requests',
      value: summaryData.pendingRequests,
      color: 'bg-red-400',
      icon: '⏳'
    },
    {
      title: 'Total Recipients',
      value: summaryData.totalRecipients,
      color: 'bg-red-600',
      icon: '👥'
    },
    {
      title: 'Available Units',
      value: summaryData.availableUnits,
      color: 'bg-red-500',
      icon: '📦'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'donation':
        return '🩸';
      case 'request':
        return '📝';
      case 'approval':
        return '✅';
      case 'rejection':
        return '❌';
      default:
        return '📋';
    }
  };

  const formatTimeAgo = (date) => {
    if (!date) return '';
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>
      
      {/* Stats Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
      >
        {cards.map((card) => (
          <motion.div
            key={card.title}
            variants={cardVariants}
            className={`${card.color} rounded-lg p-6 text-white shadow-lg hover:shadow-xl transition-shadow`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg opacity-80">{card.title}</p>
                <h3 className="text-3xl font-bold mt-2">{card.value}</h3>
              </div>
              <span className="text-4xl">{card.icon}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Recent Activity</h2>
        <div className="space-y-4">
          {summaryData.recentActivity.map((activity) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-4 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{getActivityIcon(activity.type)}</span>
                <div>
                  <p className="font-medium text-gray-900">{activity.title}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">
                {formatTimeAgo(activity.timestamp)}
              </span>
            </motion.div>
          ))}
          {summaryData.recentActivity.length === 0 && (
            <p className="text-center text-gray-500 py-4">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardSummary; 