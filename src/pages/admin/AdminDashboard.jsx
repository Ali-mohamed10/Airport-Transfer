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
import AdminReturnDiscountSection from "../../components/admin/AdminReturnDiscountSection";
import AdminUsersSection from "../../components/admin/AdminUsersSection";
import SEO from "../../components/seo/SEO";

const AdminDashboard = () => {
  const { currentUser, isAdmin, isEditor, logout } = useAuth();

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
    <>
      <SEO
        title="Admin Dashboard | Airport Transfer Egypt"
        description="Admin dashboard for Airport Transfer Egypt."
        robots="noindex, nofollow"
      />
      <div className="min-h-screen bg-background2 p-4 md:p-8 pb-32">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="animate-in fade-in slide-in-from-left-5 duration-700">
              <h1 className="text-3xl font-bold text-foreground1">
                Admin Dashboard
              </h1>
              <p className="text-foreground2 italic">
                Welcome back to your control center
              </p>
            </div>

            <div className="flex items-center gap-4 bg-whites dark:bg-card p-2 px-4 rounded-2xl shadow-sm border border-border1 animate-in fade-in slide-in-from-right-5 duration-700">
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
            </div>
          </header>

          {/* Real-time Stats Grid */}
          {!isEditor && <AdminStatsGrid />}

          {/* Section: Vehicle Management */}
          <div className="mt-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
            <AdminVehiclesSection />
          </div>

          {/* Section: Global SEO Settings */}

          <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100">
            <AdminSEOSettings />
          </div>

          {/* Section: Equipment and Extras */}
          <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200">
            {/* Users Section */}
            {isAdmin && !isEditor && (
              <section id="users" className="mb-12">
                <AdminUsersSection />
              </section>
            )}

            {/* Extras Setup */}
            <AdminExtrasSection />
          </div>

          {/* Section: Return Discount Settings */}
          <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300">
            <AdminReturnDiscountSection />
          </div>

          {/* Section: Booking Form Customization */}
          <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-400">
            <AdminBookingFormSection />
          </div>

          {/* Section: Navigation Menu Management */}
          <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-500">
            <AdminNavSection />
          </div>

          {/* Section: Bookings Management */}
          {!isEditor && (
            <div className="mt-20 border-t border-border1 pt-12 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-600">
              <AdminBookingsSection />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
