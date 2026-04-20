import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiOutlineCalendar, HiOutlineChartBar } from "react-icons/hi";
import { MdOutlineDirectionsCar } from "react-icons/md";
import { db } from "../../Firebase/firebase.config";
import { collection, onSnapshot, query, where } from "firebase/firestore";

const AdminStatsGrid = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeVehicles: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for Bookings (Total count & Revenue)
    const qBookings = query(collection(db, "bookings"));
    const unsubscribeBookings = onSnapshot(qBookings, (snapshot) => {
      const bookingsData = snapshot.docs.map((doc) => doc.data());
      const total = bookingsData.length;
      const revenue = bookingsData.reduce(
        (acc, curr) => acc + (Number(curr.priceTotal) || 0),
        0,
      );

      setStats((prev) => ({
        ...prev,
        totalBookings: total,
        totalRevenue: revenue,
      }));
    });

    // Listen for Active Vehicles
    const qVehicles = query(
      collection(db, "vehicleTypes"),
      where("active", "==", true),
    );
    const unsubscribeVehicles = onSnapshot(qVehicles, (snapshot) => {
      setStats((prev) => ({
        ...prev,
        activeVehicles: snapshot.docs.length,
      }));
      setLoading(false);
    });

    return () => {
      unsubscribeBookings();
      unsubscribeVehicles();
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  const statItems = [
    {
      label: "Total Bookings",
      value: stats.totalBookings,
      icon: HiOutlineCalendar,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Revenue",
      value: `$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: HiOutlineChartBar,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      label: "Active Vehicles",
      value: stats.activeVehicles,
      icon: MdOutlineDirectionsCar,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-32 bg-whites dark:bg-card border border-border1 rounded-2xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
    >
      {statItems.map((stat, idx) => (
        <motion.div
          key={idx}
          variants={itemVariants}
          className="bg-whites dark:bg-card p-6 rounded-2xl shadow-sm border border-border1"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="text-2xl" />
            </div>
          </div>
          <h3 className="text-foreground2 text-sm font-medium mb-1">
            {stat.label}
          </h3>
          <p className="text-2xl font-bold text-foreground1">{stat.value}</p>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default AdminStatsGrid;
