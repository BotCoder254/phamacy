import { motion } from 'framer-motion';

const AuthLayout = ({ children, image, title }) => {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Image */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
      >
        <img
          src={image || "https://images.unsplash.com/photo-1615461066841-6116e61058f4?q=80&w=1000&auto=format&fit=crop"}
          alt="Blood Donation"
          className="object-cover w-full h-full"
        />
        <div className="absolute inset-0 bg-red-600/30" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <h2 className="text-4xl font-bold mb-4">{title}</h2>
          <p className="text-lg">Join us in saving lives through blood donation</p>
        </div>
      </motion.div>

      {/* Right side - Form */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex items-center justify-center p-8 bg-gray-50"
      >
        <div className="w-full max-w-md">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthLayout; 