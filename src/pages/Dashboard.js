import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUserPlus, FaTint, FaCalendarCheck, FaHospital, FaSearch, FaFilter } from 'react-icons/fa';
import { collection, getDocs, query, orderBy, limit, where, addDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import MainLayout from '../components/layouts/MainLayout';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    successfulDonations: 0,
    activeRequests: 0,
  });
  const [recentDonations, setRecentDonations] = useState([]);
  const [userRequests, setUserRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodType, setSelectedBloodType] = useState('all');
  const [requestForm, setRequestForm] = useState({
    bloodType: 'A+',
    units: '',
    urgencyLevel: 'normal',
    note: ''
  });

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencyLevels = ['low', 'normal', 'high', 'critical'];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const statsDoc = await getDocs(collection(db, 'statistics'));
        statsDoc.forEach((doc) => {
          if (doc.id === 'global') {
            setStats(doc.data());
          }
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    const fetchRecentDonations = async () => {
      try {
        const donationsQuery = query(
          collection(db, 'donations'),
          orderBy('date', 'desc'),
          limit(5)
        );
        const donationsSnapshot = await getDocs(donationsQuery);
        const donations = donationsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setRecentDonations(donations);
      } catch (error) {
        console.error('Error fetching recent donations:', error);
      }
    };

    // Subscribe to user's requests
    const unsubscribeRequests = onSnapshot(
      query(
        collection(db, 'users', currentUser.uid, 'requests'),
        orderBy('createdAt', 'desc')
      ),
      (snapshot) => {
        const requests = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        }));
        setUserRequests(requests);
      }
    );

    fetchStats();
    fetchRecentDonations();

    return () => unsubscribeRequests();
  }, [currentUser]);

  const handleSearchHospitals = async () => {
    try {
      let q = query(collection(db, 'hospitals'));
      
      if (selectedBloodType !== 'all') {
        q = query(q, where(`inventory.${selectedBloodType}.available`, '>', 0));
      }
      
      if (searchQuery) {
        q = query(q, where('location', '>=', searchQuery));
      }

      const snapshot = await getDocs(q);
      const hospitalsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setHospitals(hospitalsData);
    } catch (error) {
      console.error('Error searching hospitals:', error);
    }
  };

  const handleRequestSubmit = async (hospitalId) => {
    try {
      // Create request in user's requests collection
      await addDoc(collection(db, 'users', currentUser.uid, 'requests'), {
        ...requestForm,
        hospitalId,
        status: 'pending',
        createdAt: new Date(),
        userId: currentUser.uid,
        userEmail: currentUser.email
      });

      // Create request in hospital's requests collection
      await addDoc(collection(db, 'hospitals', hospitalId, 'requests'), {
        ...requestForm,
        status: 'pending',
        createdAt: new Date(),
        userId: currentUser.uid,
        userEmail: currentUser.email
      });

      setIsRequestModalOpen(false);
      setRequestForm({
        bloodType: 'A+',
        units: '',
        urgencyLevel: 'normal',
        note: ''
      });
    } catch (error) {
      console.error('Error submitting request:', error);
    }
  };

  const filteredRequests = userRequests.filter(request => 
    selectedTab === 'all' ? true : request.status === selectedTab
  );

  return (
    <MainLayout>
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

          {/* Statistics Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FaUserPlus className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Donors
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {stats.totalDonors}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FaTint className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Requests
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {stats.totalRequests}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FaCalendarCheck className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Successful Donations
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {stats.successfulDonations}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FaHospital className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Active Requests
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {stats.activeRequests}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Request Blood Section */}
          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">Request Blood</h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsRequestModalOpen(true)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                New Request
              </motion.button>
            </div>

            {/* Search Hospitals */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search hospitals by location..."
                    className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <select
                  value={selectedBloodType}
                  onChange={(e) => setSelectedBloodType(e.target.value)}
                  className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All Blood Types</option>
                  {bloodTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSearchHospitals}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Search
                </motion.button>
              </div>

              {/* Hospital Results */}
              <AnimatePresence>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {hospitals.map((hospital) => (
                    <motion.div
                      key={hospital.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="border rounded-lg p-4 hover:shadow-lg transition-shadow"
                    >
                      <h3 className="text-lg font-semibold">{hospital.name}</h3>
                      <p className="text-gray-600">{hospital.location}</p>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">Available Blood Types:</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {Object.entries(hospital.inventory || {}).map(([type, data]) => (
                            data.available > 0 && (
                              <span key={type} className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">
                                {type}: {data.available} units
                              </span>
                            )
                          ))}
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleRequestSubmit(hospital.id)}
                        className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors w-full"
                      >
                        Request Blood
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </div>

            {/* Request Status Tabs */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  {['pending', 'approved', 'rejected', 'all'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSelectedTab(tab)}
                      className={`${
                        selectedTab === tab
                          ? 'border-red-500 text-red-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm capitalize`}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Request List */}
              <div className="divide-y divide-gray-200">
                <AnimatePresence>
                  {filteredRequests.map((request) => (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-6"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Blood Type: {request.bloodType}
                          </p>
                          <p className="text-sm text-gray-500">
                            Units: {request.units}
                          </p>
                          <p className="text-sm text-gray-500">
                            Urgency: {request.urgencyLevel}
                          </p>
                          {request.note && (
                            <p className="mt-2 text-sm text-gray-600">
                              Note: {request.note}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              request.status === 'approved'
                                ? 'bg-green-100 text-green-800'
                                : request.status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {request.status}
                          </span>
                          <p className="mt-2 text-xs text-gray-500">
                            {request.createdAt?.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Recent Donations */}
          <div className="mt-8">
            <h2 className="text-lg font-medium text-gray-900">Recent Donations</h2>
            <div className="mt-4 bg-white shadow overflow-hidden sm:rounded-lg">
              <ul className="divide-y divide-gray-200">
                {recentDonations.map((donation) => (
                  <motion.li
                    key={donation.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="px-4 py-4 sm:px-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <FaTint className="h-5 w-5 text-red-600" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900">
                            {donation.donorName}
                          </p>
                          <p className="text-sm text-gray-500">
                            Blood Type: {donation.bloodType}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">
                          {new Date(donation.date.toDate()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Request Modal */}
      <AnimatePresence>
        {isRequestModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg p-6 w-full max-w-md"
            >
              <h2 className="text-xl font-bold mb-4">New Blood Request</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                handleRequestSubmit();
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Blood Type</label>
                    <select
                      value={requestForm.bloodType}
                      onChange={(e) => setRequestForm({ ...requestForm, bloodType: e.target.value })}
                      className="mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    >
                      {bloodTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Units Needed</label>
                    <input
                      type="number"
                      min="1"
                      value={requestForm.units}
                      onChange={(e) => setRequestForm({ ...requestForm, units: e.target.value })}
                      className="mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Urgency Level</label>
                    <select
                      value={requestForm.urgencyLevel}
                      onChange={(e) => setRequestForm({ ...requestForm, urgencyLevel: e.target.value })}
                      className="mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    >
                      {urgencyLevels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Additional Notes</label>
                    <textarea
                      value={requestForm.note}
                      onChange={(e) => setRequestForm({ ...requestForm, note: e.target.value })}
                      rows="3"
                      className="mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsRequestModalOpen(false)}
                    className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

export default Dashboard;