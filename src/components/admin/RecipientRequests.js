import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../../firebase/config';
import { collection, query, where, onSnapshot, updateDoc, doc, orderBy, limit, startAfter, getDocs, increment } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';

const RecipientRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const { currentUser } = useAuth();
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    const requestsRef = collection(db, 'hospitals', hospitalId, 'requests');
    let q = query(
      requestsRef,
      filter !== 'all' ? where('status', '==', filter) : where('status', 'in', ['pending', 'approved', 'rejected']),
      orderBy('createdAt', 'desc'),
      limit(ITEMS_PER_PAGE)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setRequests([]);
        setHasMore(false);
      } else {
        const requestsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        }));
        setRequests(requestsData);
        setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
        setHasMore(snapshot.docs.length === ITEMS_PER_PAGE);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, filter]);

  const loadMore = async () => {
    if (!lastDoc || !hasMore) return;

    const hospitalId = currentUser?.uid;
    const requestsRef = collection(db, 'hospitals', hospitalId, 'requests');
    let q = query(
      requestsRef,
      filter !== 'all' ? where('status', '==', filter) : where('status', 'in', ['pending', 'approved', 'rejected']),
      orderBy('createdAt', 'desc'),
      startAfter(lastDoc),
      limit(ITEMS_PER_PAGE)
    );

    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const newRequests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setRequests(prev => [...prev, ...newRequests]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === ITEMS_PER_PAGE);
    } else {
      setHasMore(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    try {
      const requestRef = doc(db, 'hospitals', hospitalId, 'requests', requestId);
      await updateDoc(requestRef, {
        status: newStatus,
        updatedAt: new Date(),
        processedBy: currentUser.email
      });

      // Update inventory if request is approved
      if (newStatus === 'approved') {
        const request = requests.find(r => r.id === requestId);
        if (request) {
          const inventoryRef = doc(db, 'hospitals', hospitalId, 'inventory', request.bloodType);
          // Deduct the requested units from inventory
          await updateDoc(inventoryRef, {
            units: increment(-request.unitsRequested)
          });
        }
      }
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, x: -100 }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Recipient Requests</h1>
        <div className="flex gap-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {requests.map((request) => (
            <motion.div
              key={request.id}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              className="bg-white rounded-lg shadow-md p-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{request.recipientName}</h3>
                  <div className="mt-2 space-y-1">
                    <p className="text-gray-600">Blood Type: {request.bloodType}</p>
                    <p className="text-gray-600">Units Requested: {request.unitsRequested}</p>
                    <p className="text-gray-600">
                      Requested on: {request.createdAt?.toLocaleDateString()}
                    </p>
                    {request.urgencyNote && (
                      <p className="text-gray-700 mt-2 bg-gray-50 p-2 rounded">
                        {request.urgencyNote}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadgeClass(request.status)}`}>
                    {request.status}
                  </span>
                  {request.status === 'pending' && (
                    <div className="mt-4 space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleStatusUpdate(request.id, 'approved')}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                      >
                        Approve
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleStatusUpdate(request.id, 'rejected')}
                        className="border border-red-600 text-red-600 px-4 py-2 rounded hover:bg-red-50 transition-colors"
                      >
                        Reject
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {hasMore && (
        <div className="mt-6 text-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadMore}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Load More
          </motion.button>
        </div>
      )}

      {!loading && requests.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No {filter} requests found</p>
        </div>
      )}
    </div>
  );
};

export default RecipientRequests; 