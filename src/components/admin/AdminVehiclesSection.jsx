import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "../../Firebase/firebase.config";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
} from "firebase/firestore";
import VehicleCard from "../Booking/Results/VehicleCard";
import {
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineExclamation,
} from "react-icons/hi";
import AdminEditVehicleModal from "./AdminEditVehicleModal";
import AdminCreateVehicleModal from "./AdminCreateVehicleModal";
import { HiOutlinePlus } from "react-icons/hi";

const AdminVehiclesSection = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "vehicleTypes"), orderBy("name", "asc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setVehicles(data);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore Listen Error:", err);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, "vehicleTypes", id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Failed to delete vehicle");
    } finally {
      setDeletingId(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: { scale: 1, opacity: 1 },
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-[450px] bg-whites dark:bg-card border border-border1 rounded-3xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-foreground1">
            Manage Vehicles
          </h2>
          <p className="text-foreground2 italic">
            Edit pricing, capacity and services for each vehicle type
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block bg-main/10 text-main px-4 py-2 rounded-xl text-sm font-bold border border-main/20">
            {vehicles.length} Vehicle Types Active
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-foreground1 text-background1 rounded-xl font-bold hover:bg-main hover:text-white transition-all shadow-lg cursor-pointer"
          >
            <HiOutlinePlus className="text-xl" />
            Add Vehicle
          </motion.button>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="bg-whites dark:bg-card border border-border1 rounded-3xl p-16 text-center">
          <HiOutlineExclamation className="text-5xl text-foreground2 opacity-20 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-foreground1 mb-2">
            No Vehicles Found
          </h3>
          <p className="text-foreground2 italic mb-8">
            Start by adding your first vehicle to the fleet.
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-8 py-4 bg-main text-white rounded-2xl font-bold hover:bg-main/90 transition-all shadow-xl shadow-main/20 cursor-pointer"
          >
            <HiOutlinePlus className="text-xl" />
            Add First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
          {vehicles.map((vehicle, idx) => (
            <motion.div
              key={vehicle.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="relative"
            >
              {/* Overlay for deleting state */}
              {deletingId === vehicle.id && (
                <div className="absolute inset-0 z-10 bg-background1/60 backdrop-blur-sm flex items-center justify-center rounded-3xl">
                  <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              <VehicleCard
                name={vehicle.name || "Unnamed Vehicle"}
                priceTotal={Number(vehicle.pricePerKm || 0)}
                maxPassengers={vehicle.maxPassengers || 0}
                maxLuggage={vehicle.maxLuggage || 0}
                maxWaitMinutes={vehicle.maxWaitMinutes || 0}
                softDrink={
                  vehicle.softDrinkIncluded ?? vehicle.softDrink ?? false
                }
                amenities={vehicle.amenities}
                image={
                  vehicle.imageBase64 ||
                  (vehicle.images && vehicle.images[0]) ||
                  ""
                }
                rating={vehicle.rating}
                refundHours={vehicle.refundHours || 24} // Add fallback
                showCancellation={vehicle.showCancellation}
                onSelect={() => {}} // Disabled for admin
                adminActions={
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setSelectedVehicle(vehicle);
                        setIsEditModalOpen(true);
                      }}
                      className="p-3 bg-white text-main rounded-2xl shadow-xl hover:bg-main hover:text-white transition-all cursor-pointer"
                      title="Edit Vehicle"
                    >
                      <HiOutlinePencilAlt className="text-xl" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteConfirmId(vehicle.id)}
                      className="p-3 bg-white text-red-500 rounded-2xl shadow-xl hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                      title="Delete Vehicle"
                    >
                      <HiOutlineTrash className="text-xl" />
                    </motion.button>
                  </div>
                }
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-whites dark:bg-card border border-border1 p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <HiOutlineTrash className="text-3xl" />
              </div>
              <h3 className="text-xl font-bold text-foreground1 mb-2">
                Delete Vehicle?
              </h3>
              <p className="text-foreground2 text-sm italic mb-8">
                This action cannot be undone. All pricing data for this type
                will be lost.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 px-4 py-3 border border-border1 rounded-xl font-bold hover:bg-background2 transition-colors cursor-pointer text-foreground1"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors cursor-pointer shadow-lg shadow-red-500/20"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AdminEditVehicleModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedVehicle(null);
        }}
        vehicle={selectedVehicle}
      />

      {/* Create Modal */}
      <AdminCreateVehicleModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};

export default AdminVehiclesSection;
