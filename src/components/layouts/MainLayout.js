import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { FaHome, FaUser, FaSignOutAlt, FaDonate, FaHistory, FaHospital } from 'react-icons/fa';

const MainLayout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center">
                <FaDonate className="h-8 w-8 text-red-600" />
                <span className="ml-2 text-xl font-bold text-gray-800">BloodLife</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/" className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600">
                <FaHome className="mr-1" /> Home
              </Link>
              <Link to="/profile" className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600">
                <FaUser className="mr-1" /> Profile
              </Link>
              <Link to="/donations" className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600">
                <FaHistory className="mr-1" /> History
              </Link>
              {currentUser?.role === 'hospital' && (
                <Link to="/admin" className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600">
                  <FaHospital className="mr-1" /> Admin Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600"
              >
                <FaSignOutAlt className="mr-1" /> Logout
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-500"
              >
                <span className="sr-only">Open main menu</span>
                <svg
                  className={`${isMenuOpen ? 'hidden' : 'block'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <svg
                  className={`${isMenuOpen ? 'block' : 'hidden'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <motion.div
          initial={false}
          animate={isMenuOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden overflow-hidden"
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link to="/" className="block px-3 py-2 text-gray-700 hover:text-red-600">
              <FaHome className="inline mr-1" /> Home
            </Link>
            <Link to="/profile" className="block px-3 py-2 text-gray-700 hover:text-red-600">
              <FaUser className="inline mr-1" /> Profile
            </Link>
            <Link to="/donations" className="block px-3 py-2 text-gray-700 hover:text-red-600">
              <FaHistory className="inline mr-1" /> History
            </Link>
            {currentUser?.role === 'hospital' && (
              <Link to="/admin" className="block px-3 py-2 text-gray-700 hover:text-red-600">
                <FaHospital className="inline mr-1" /> Admin Dashboard
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="block w-full text-left px-3 py-2 text-gray-700 hover:text-red-600"
            >
              <FaSignOutAlt className="inline mr-1" /> Logout
            </button>
          </div>
        </motion.div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white shadow-lg mt-8">
        <div className="max-w-7xl mx-auto py-6 px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">About BloodLife</h3>
              <p className="text-gray-600">
                Connecting donors with those in need, making blood donation accessible and efficient.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="text-gray-600 hover:text-red-600">About Us</Link>
                </li>
                <li>
                  <Link to="/contact" className="text-gray-600 hover:text-red-600">Contact</Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-gray-600 hover:text-red-600">Privacy Policy</Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Connect With Us</h3>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-600 hover:text-red-600">
                  <span className="sr-only">Facebook</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.77,7.46H14.5v-1.9c0-.9.6-1.1,1-1.1h3V.5h-4.33C10.24.5,9.5,3.44,9.5,5.32v2.15h-3v4h3v12h5v-12h3.85l.42-4Z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-600 hover:text-red-600">
                  <span className="sr-only">Twitter</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953,4.57a10,10,0,0,1-2.825.775,4.958,4.958,0,0,0,2.163-2.723,10.163,10.163,0,0,1-3.127,1.184A4.92,4.92,0,0,0,11.78,8.28,13.941,13.941,0,0,1,1.64,3.162,4.822,4.822,0,0,0,.974,5.022,4.904,4.904,0,0,0,3.2,9.713a4.869,4.869,0,0,1-2.23-.616v.061A4.923,4.923,0,0,0,4.857,14a4.989,4.989,0,0,1-2.22.084,4.937,4.937,0,0,0,4.6,3.419A9.868,9.868,0,0,1,0,19.282a13.922,13.922,0,0,0,7.548,2.209,13.912,13.912,0,0,0,13.965-14.6q0-.317-.014-.63A10.024,10.024,0,0,0,23.953,4.57Z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-600 hover:text-red-600">
                  <span className="sr-only">Instagram</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12,2.163c3.2,0,3.584.012,4.85.07,3.252.148,4.771,1.691,4.919,4.919.058,1.265.069,1.645.069,4.849s-.012,3.584-.069,4.849c-.149,3.225-1.664,4.771-4.919,4.919-1.266.058-1.644.07-4.85.07s-3.584-.012-4.849-.07c-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849s.013-3.583.07-4.849C2.381,3.924,3.9,2.38,7.151,2.232,8.417,2.175,8.8,2.163,12,2.163ZM12,0C8.741,0,8.332.014,7.052.072c-4.367.2-6.784,2.615-6.984,6.984-.059,1.281-.073,1.689-.073,4.948S.014,15.672.072,16.952c.2,4.367,2.617,6.784,6.984,6.984,1.281.058,1.689.072,4.948.072s3.668-.014,4.948-.072c4.354-.2,6.782-2.618,6.979-6.984.059-1.28.073-1.689.073-4.948s-.014-3.667-.072-4.947c-.196-4.354-2.617-6.78-6.979-6.98C15.668.014,15.259,0,12,0Zm0,5.838A6.163,6.163,0,1,0,18.162,12,6.162,6.162,0,0,0,12,5.838Zm0,10.167A4,4,0,1,1,16,12,4,4,0,0,1,12,16.005ZM19.846,5.595a1.44,1.44,0,1,1-1.44-1.44A1.441,1.441,0,0,1,19.846,5.595Z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200 pt-6 text-center">
            <p className="text-gray-500">&copy; {new Date().getFullYear()} BloodLife. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout; 