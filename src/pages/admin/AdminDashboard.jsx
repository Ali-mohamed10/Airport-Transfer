import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { HiOutlineLogout, HiOutlineUserCircle } from "react-icons/hi";
import AdminVehiclesSection from "../../components/admin/AdminVehiclesSection";
import AdminStatsGrid from "../../components/admin/AdminStatsGrid";
import AdminBookingsSection from "../../components/admin/AdminBookingsSection";
import AdminExtrasSection from "../../components/admin/AdminExtrasSection";
import AdminSEOSettings from "../../components/admin/AdminSEOSettings";
import AdminBookingFormSection from "../../components/admin/AdminBookingFormSection";
import AdminNavSection from "../../components/admin/AdminNavSection";

const AdminDashboard = () => {
  const { currentUser, isEditor, logout } = useAuth();

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background2 p-4 md:p-8 pb-32">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-bold text-foreground1">
              Admin Dashboard
            </h1>
            <p className="text-foreground2 italic">
              Welcome back to your control center
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 bg-whites dark:bg-card p-2 px-4 rounded-2xl shadow-sm border border-border1"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-main/10 rounded-full flex items-center justify-center text-main">
                <HiOutlineUserCircle className="text-2xl" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-foreground2 leading-none mb-1">
                  Signed in as
                </p>
                <p className="text-sm font-semibold text-foreground1 truncate max-w-[150px]">
                  {currentUser?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-foreground2 hover:text-red-500 transition-colors bg-background2 dark:bg-background1 rounded-lg cursor-pointer"
              title="Logout"
            >
              <HiOutlineLogout className="text-xl" />
            </button>
          </motion.div>
        </header>

        {/* Real-time Stats Grid */}
        {!isEditor && <AdminStatsGrid />}

        {/* Section: Vehicle Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <AdminVehiclesSection />
        </motion.div>

        {/* Section: Global SEO Settings */}
        {!isEditor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42 }}
            className="mt-20 border-t border-border1 pt-12"
          >
            <AdminSEOSettings />
          </motion.div>
        )}

        {/* Section: Equipment and Extras */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-20 border-t border-border1 pt-12"
        >
          <AdminExtrasSection />
        </motion.div>

        {/* Section: Booking Form Customization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.47 }}
          className="mt-20 border-t border-border1 pt-12"
        >
          <AdminBookingFormSection />
        </motion.div>

        {/* Section: Navigation Menu Management */}
        {!isEditor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.49 }}
            className="mt-20 border-t border-border1 pt-12"
          >
            <AdminNavSection />
          </motion.div>
        )}

        {/* Section: Bookings Management */}
        {!isEditor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-20 border-t border-border1 pt-12"
          >
            <AdminBookingsSection />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
