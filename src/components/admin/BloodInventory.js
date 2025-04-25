import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../../firebase/config';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, increment, orderBy, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';

const BloodInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [selectedType, setSelectedType] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('expiryDate');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState({
    totalUnits: 0,
    expiringUnits: 0,
    lowStock: [],
  });
  const [editMode, setEditMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    bloodType: 'A+',
    units: '',
    expiryDate: '',
    notes: '',
    location: '',
    donorInfo: '',
    batchNumber: '',
  });

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const LOW_STOCK_THRESHOLD = 5;
  const EXPIRING_SOON_DAYS = 30;

  useEffect(() => {
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    const inventoryRef = collection(db, 'hospitals', hospitalId, 'inventory');
    const q = query(inventoryRef, orderBy(sortBy, sortOrder));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const inventoryData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        expiryDate: doc.data().expiryDate?.toDate()
      }));
      setInventory(inventoryData);
      calculateStats(inventoryData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, sortBy, sortOrder]);

  const calculateStats = (data) => {
    const now = new Date();
    const expiryThreshold = new Date();
    expiryThreshold.setDate(now.getDate() + EXPIRING_SOON_DAYS);

    const stats = {
      totalUnits: data.reduce((sum, item) => sum + item.units, 0),
      expiringUnits: data.filter(item => item.expiryDate <= expiryThreshold).length,
      lowStock: bloodTypes.filter(type => {
        const typeUnits = data
          .filter(item => item.bloodType === type)
          .reduce((sum, item) => sum + item.units, 0);
        return typeUnits <= LOW_STOCK_THRESHOLD;
      })
    };
    setStats(stats);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    try {
      const inventoryRef = collection(db, 'hospitals', hospitalId, 'inventory');
      const data = {
        ...formData,
        units: parseInt(formData.units),
        createdAt: new Date(),
        updatedAt: new Date(),
        expiryDate: new Date(formData.expiryDate),
        batchNumber: formData.batchNumber || `BATCH-${Date.now()}`
      };

      if (editMode && selectedItem) {
        await updateDoc(doc(db, 'hospitals', hospitalId, 'inventory', selectedItem.id), data);
      } else {
        await addDoc(inventoryRef, data);
      }

      // Add to history
      await addDoc(collection(db, 'hospitals', hospitalId, 'inventory-history'), {
        action: editMode ? 'update' : 'add',
        bloodType: data.bloodType,
        units: data.units,
        timestamp: new Date(),
        performedBy: currentUser.email
      });

      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error managing inventory:', error);
    }
  };

  const handleDelete = async (ids) => {
    const hospitalId = currentUser?.uid;
    if (!hospitalId) return;

    try {
      for (const id of Array.isArray(ids) ? ids : [ids]) {
        const item = inventory.find(i => i.id === id);
        await deleteDoc(doc(db, 'hospitals', hospitalId, 'inventory', id));

        // Add to history
        await addDoc(collection(db, 'hospitals', hospitalId, 'inventory-history'), {
          action: 'delete',
          bloodType: item.bloodType,
          units: item.units,
          timestamp: new Date(),
          performedBy: currentUser.email
        });
      }
      setSelectedItems([]);
    } catch (error) {
      console.error('Error deleting inventory:', error);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      bloodType: item.bloodType,
      units: item.units.toString(),
      expiryDate: item.expiryDate.toISOString().split('T')[0],
      notes: item.notes || '',
      location: item.location || '',
      donorInfo: item.donorInfo || '',
      batchNumber: item.batchNumber || ''
    });
    setEditMode(true);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      bloodType: 'A+',
      units: '',
      expiryDate: '',
      notes: '',
      location: '',
      donorInfo: '',
      batchNumber: ''
    });
    setEditMode(false);
    setSelectedItem(null);
  };

  const filteredInventory = selectedType === 'all'
    ? inventory
    : inventory.filter(item => item.bloodType === selectedType);

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 }
  };

  const isExpiringSoon = (date) => {
    const now = new Date();
    const expiryThreshold = new Date();
    expiryThreshold.setDate(now.getDate() + EXPIRING_SOON_DAYS);
    return date <= expiryThreshold;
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
        <h1 className="text-2xl font-bold text-gray-900">Blood Inventory Management</h1>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowStats(!showStats)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            {showStats ? 'Hide Stats' : 'Show Stats'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsModalOpen(true);
              resetForm();
            }}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            Add New Unit
          </motion.button>
        </div>
      </div>

      {/* Stats Panel */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-white rounded-lg shadow-md p-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="text-lg font-semibold text-gray-900">Total Units</h3>
                <p className="text-3xl font-bold text-red-600">{stats.totalUnits}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="text-lg font-semibold text-gray-900">Expiring Soon</h3>
                <p className="text-3xl font-bold text-yellow-600">{stats.expiringUnits}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="text-lg font-semibold text-gray-900">Low Stock Types</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {stats.lowStock.map(type => (
                    <span key={type} className="px-2 py-1 bg-red-100 text-red-800 rounded">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter and Sort Controls */}
      <div className="mb-6 flex flex-wrap gap-4">
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="all">All Types</option>
          {bloodTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="expiryDate">Sort by Expiry</option>
          <option value="units">Sort by Units</option>
          <option value="bloodType">Sort by Type</option>
          <option value="updatedAt">Sort by Last Updated</option>
        </select>

        <button
          onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
          className="px-4 py-2 border rounded hover:bg-gray-50"
        >
          {sortOrder === 'asc' ? '↑' : '↓'}
        </button>

        {selectedItems.length > 0 && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleDelete(selectedItems)}
            className="px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
          >
            Delete Selected ({selectedItems.length})
          </motion.button>
        )}
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredInventory.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`bg-white rounded-lg shadow-md p-6 ${
                selectedItems.includes(item.id) ? 'ring-2 ring-red-500' : ''
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item.id)}
                      onChange={(e) => {
                        setSelectedItems(prev =>
                          e.target.checked
                            ? [...prev, item.id]
                            : prev.filter(id => id !== item.id)
                        );
                      }}
                      className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                    />
                    <h3 className="text-xl font-semibold text-gray-900">{item.bloodType}</h3>
                  </div>
                  <div className="mt-2 space-y-2">
                    <p className="text-gray-600">Units Available: {item.units}</p>
                    <p className={`text-gray-600 ${
                      isExpiringSoon(item.expiryDate) ? 'text-red-600 font-semibold' : ''
                    }`}>
                      Expires: {item.expiryDate?.toLocaleDateString()}
                      {isExpiringSoon(item.expiryDate) && ' (Expiring Soon)'}
                    </p>
                    {item.batchNumber && (
                      <p className="text-gray-600">Batch: {item.batchNumber}</p>
                    )}
                    {item.location && (
                      <p className="text-gray-600">Location: {item.location}</p>
                    )}
                    {item.notes && (
                      <p className="text-gray-600 bg-gray-50 p-2 rounded mt-2">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleEdit(item)}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-lg p-6 w-full max-w-md"
            >
              <h2 className="text-xl font-bold mb-4 text-gray-900">
                {editMode ? 'Edit Blood Unit' : 'Add New Blood Unit'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">Blood Type</label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {bloodTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Units</label>
                  <input
                    type="number"
                    value={formData.units}
                    onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Expiry Date</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Batch Number</label>
                  <input
                    type="text"
                    value={formData.batchNumber}
                    onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Storage Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Donor Information</label>
                  <input
                    type="text"
                    value={formData.donorInfo}
                    onChange={(e) => setFormData({ ...formData, donorInfo: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    rows="3"
                    placeholder="Optional"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      resetForm();
                    }}
                    className="px-4 py-2 border rounded hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                  >
                    {editMode ? 'Save Changes' : 'Add Unit'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {filteredInventory.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No blood units found for {selectedType === 'all' ? 'any type' : selectedType}
          </p>
        </div>
      )}
    </div>
  );
};

export default BloodInventory; 