import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaTint, FaCalendar, FaMapMarkerAlt, FaUser } from 'react-icons/fa';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import MainLayout from '../components/layouts/MainLayout';

const Donations = () => {
  const { currentUser } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-donations'); // 'my-donations' or 'requests'

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const donationsQuery = query(
          collection(db, 'donations'),
          where('userId', '==', currentUser.uid),
          orderBy('date', 'desc')
        );
        const donationsSnapshot = await getDocs(donationsQuery);
        const donationsList = donationsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          date: doc.data().date.toDate(),
        }));
        setDonations(donationsList);
      } catch (error) {
        console.error('Error fetching donations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, [currentUser]);

  const renderDonationCard = (donation) => (
    <motion.div
      key={donation.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white shadow rounded-lg overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <FaTint className="text-red-600 h-5 w-5 mr-2" />
            <span className="text-lg font-semibold text-gray-900">
              Blood Type: {donation.bloodType}
            </span>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm ${
            donation.status === 'completed'
              ? 'bg-green-100 text-green-800'
              : donation.status === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center text-gray-600">
            <FaCalendar className="h-4 w-4 mr-2" />
            <span>{donation.date.toLocaleDateString()}</span>
          </div>

          <div className="flex items-center text-gray-600">
            <FaMapMarkerAlt className="h-4 w-4 mr-2" />
            <span>{donation.location}</span>
          </div>

          {donation.recipientName && (
            <div className="flex items-center text-gray-600">
              <FaUser className="h-4 w-4 mr-2" />
              <span>Recipient: {donation.recipientName}</span>
            </div>
          )}
        </div>

        {donation.notes && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-600">{donation.notes}</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Donations</h1>
          <button
            onClick={() => {/* TODO: Implement new donation modal */}}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          >
            New Donation
          </button>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-4" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('my-donations')}
              className={`px-3 py-2 font-medium text-sm rounded-md ${
                activeTab === 'my-donations'
                  ? 'bg-red-100 text-red-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Donations
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-3 py-2 font-medium text-sm rounded-md ${
                activeTab === 'requests'
                  ? 'bg-red-100 text-red-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Blood Requests
            </button>
          </nav>
        </div>

        {activeTab === 'my-donations' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {donations.length > 0 ? (
              donations.map(renderDonationCard)
            ) : (
              <div className="col-span-2 text-center py-12">
                <FaTint className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No donations</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating a new donation.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* TODO: Implement blood requests section */}
            <div className="col-span-2 text-center py-12">
              <FaTint className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No active requests</h3>
              <p className="mt-1 text-sm text-gray-500">
                Blood requests from hospitals and individuals will appear here.
              </p>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Donations; 