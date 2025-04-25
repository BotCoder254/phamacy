import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaDonate, FaUsers, FaHandHoldingHeart } from 'react-icons/fa';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

const LandingPage = () => {
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    successfulDonations: 0,
  });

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

    fetchStats();
  }, []);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Regular Donor',
      image: 'https://randomuser.me/api/portraits/women/1.jpg',
      content: "Being a part of BloodLife has made donating blood so much easier. The process is streamlined and I feel like I'm making a real difference.",
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Blood Recipient',
      image: 'https://randomuser.me/api/portraits/men/2.jpg',
      content: 'Thanks to BloodLife, I received the blood transfusion I urgently needed. This platform is literally saving lives!',
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      role: 'Hospital Partner',
      image: 'https://randomuser.me/api/portraits/women/3.jpg',
      content: "The efficiency of BloodLife's system has greatly improved our ability to manage blood donations and requests.",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative h-screen flex items-center justify-center bg-gradient-to-r from-red-600 to-red-800 text-white"
      >
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1920"
            alt="Blood Donation"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6"
          >
            Save Lives Through Blood Donation
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl sm:text-2xl mb-8 max-w-3xl mx-auto"
          >
            Join our community of donors and help save lives. Every drop counts.
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <Link
              to="/register"
              className="bg-white text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-red-50 transition-colors"
            >
              Become a Donor
            </Link>
            <Link
              to="/login"
              className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Statistics Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="bg-white rounded-lg shadow-lg p-6 text-center"
            >
              <FaUsers className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-4xl font-bold text-gray-900 mb-2">{stats.totalDonors}</h3>
              <p className="text-gray-600">Total Donors</p>
            </motion.div>
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="bg-white rounded-lg shadow-lg p-6 text-center"
            >
              <FaDonate className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-4xl font-bold text-gray-900 mb-2">{stats.totalRequests}</h3>
              <p className="text-gray-600">Blood Requests</p>
            </motion.div>
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
              className="bg-white rounded-lg shadow-lg p-6 text-center"
            >
              <FaHandHoldingHeart className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-4xl font-bold text-gray-900 mb-2">{stats.successfulDonations}</h3>
              <p className="text-gray-600">Successful Donations</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What People Say</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Hear from our community of donors and recipients about their experiences with BloodLife.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <motion.div
                key={testimonial.id}
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="bg-gray-50 rounded-lg p-6 shadow-lg"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div className="ml-4">
                    <h4 className="text-lg font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700">{testimonial.content}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage; 