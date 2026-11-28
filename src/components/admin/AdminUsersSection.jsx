import { useState, useEffect } from "react";
import { collection, query, onSnapshot, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import { HiOutlineUsers, HiOutlineMail, HiOutlinePhone, HiOutlineTrash, HiOutlineShieldCheck, HiOutlineUser, HiOutlinePencil } from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { parseDate, formatDate } from "../../utils/dateUtils";

const AdminUsersSection = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })).sort((a, b) => {
        const timeA = parseDate(a.createdAt)?.getTime() || 0;
        const timeB = parseDate(b.createdAt)?.getTime() || 0;
        return timeB - timeA;
      });
      setUsers(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleToggleAdmin = async (user) => {
    if (user.email?.toLowerCase() === currentUser?.email?.toLowerCase()) {
      alert("You cannot change your own admin status.");
      return;
    }

    const isCurrentlyAdmin = user.role === "admin" || user.isAdmin === true;
    const confirmMessage = isCurrentlyAdmin
      ? `Are you sure you want to remove Admin privileges from ${user.fullName || user.email}?`
      : `Are you sure you want to make ${user.fullName || user.email} an Admin of the site?`;

    if (window.confirm(confirmMessage)) {
      try {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, {
          role: isCurrentlyAdmin ? "user" : "admin",
          isAdmin: !isCurrentlyAdmin,
          isEditor: false,
        });
      } catch (error) {
        console.error("Error toggling admin status:", error);
        alert("Failed to update user role. Please try again.");
      }
    }
  };

  const handleToggleEditor = async (user) => {
    if (user.email?.toLowerCase() === currentUser?.email?.toLowerCase()) {
      alert("You cannot change your own status.");
      return;
    }

    const isCurrentlyEditor = user.role === "editor" || user.isEditor === true;
    const confirmMessage = isCurrentlyEditor
      ? `Are you sure you want to remove Editor privileges from ${user.fullName || user.email}?`
      : `Are you sure you want to make ${user.fullName || user.email} an Editor?`;

    if (window.confirm(confirmMessage)) {
      try {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, {
          role: isCurrentlyEditor ? "user" : "editor",
          isEditor: !isCurrentlyEditor,
          isAdmin: false,
        });
      } catch (error) {
        console.error("Error toggling editor status:", error);
        alert("Failed to update user role. Please try again.");
      }
    }
  };

  const handleDemoteToUser = async (user) => {
    if (user.email?.toLowerCase() === currentUser?.email?.toLowerCase()) {
      alert("You cannot change your own status.");
      return;
    }

    if (window.confirm(`Are you sure you want to revert ${user.fullName || user.email} to a regular user?`)) {
      try {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, {
          role: "user",
          isAdmin: false,
          isEditor: false,
        });
      } catch (error) {
        console.error("Error demoting user:", error);
        alert("Failed to revert user to regular user. Please try again.");
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user permanently?")) {
      try {
        await deleteDoc(doc(db, "users", userId));
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("Failed to delete user. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48 bg-background2 rounded-2xl border border-border1/20">
        <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-background2 rounded-3xl p-6 md:p-8 shadow-xl border border-border1/50">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-main/10 flex items-center justify-center text-main">
          <HiOutlineUsers className="text-2xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground1">Registered Users</h2>
          <p className="text-foreground2 text-sm">
            Total Users: {users.length}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left">
          <thead>
            <tr className="border-b border-border1 text-foreground2 text-sm uppercase tracking-wider">
              <th className="py-4 px-4 font-semibold">User</th>
              <th className="py-4 px-4 font-semibold">Email</th>
              <th className="py-4 px-4 font-semibold">Phone</th>
              <th className="py-4 px-4 font-semibold">Role</th>
              <th className="py-4 px-4 font-semibold">Provider</th>
              <th className="py-4 px-4 font-semibold">Joined At</th>
              <th className="py-4 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border1/50">
            {users.map((user) => {
              const isUserAdmin = user.role === "admin" || user.isAdmin === true;
              const isUserEditor = user.role === "editor" || user.isEditor === true;

              return (
                <tr key={user.id} className="hover:bg-background1 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      {user.profileImageBase64 ? (
                        <>
                          <img 
                            src={user.profileImageBase64} 
                            alt="Avatar" 
                            className="w-10 h-10 rounded-full object-cover" 
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextElementSibling.style.display = 'flex';
                            }}
                          />
                          <div 
                            className="w-10 h-10 rounded-full bg-main/20 hidden items-center justify-center text-main font-bold"
                          >
                            {user.fullName ? user.fullName.charAt(0).toUpperCase() : "?"}
                          </div>
                        </>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-main/20 flex items-center justify-center text-main font-bold">
                          {user.fullName ? user.fullName.charAt(0).toUpperCase() : "?"}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-foreground1">{user.fullName || "Unknown"}</p>
                        <p className="text-xs text-foreground2">{user.country || "No Country"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2 text-foreground2">
                      <HiOutlineMail />
                      <span className="text-sm">{user.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2 text-foreground2">
                      <HiOutlinePhone />
                      <span className="text-sm" style={{direction: "ltr"}}>{user.phoneNumber || "---"}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full uppercase tracking-wider border ${
                      isUserAdmin 
                        ? "bg-red-500/10 text-red-500 border-red-500/20" 
                        : isUserEditor
                        ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-transparent"
                    }`}>
                      {isUserAdmin ? "Admin" : isUserEditor ? "Editor" : "User"}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-full capitalize">
                      {user.provider || "Email"}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-foreground2">
                      {formatDate(user.createdAt)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Toggle Admin Button */}
                      <button
                        onClick={() => handleToggleAdmin(user)}
                        disabled={user.email?.toLowerCase() === currentUser?.email?.toLowerCase()}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          isUserAdmin 
                            ? "text-main bg-main/10 hover:bg-main/20" 
                            : "text-foreground2 hover:text-main hover:bg-main/10"
                        } disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer`}
                        title={isUserAdmin ? "Revoke Admin Status" : "Grant Admin Status"}
                        aria-label={isUserAdmin ? "Revoke Admin Status" : "Grant Admin Status"}
                      >
                        <HiOutlineShieldCheck className="text-xl" />
                      </button>

                      {/* Toggle Editor Button */}
                      <button
                        onClick={() => handleToggleEditor(user)}
                        disabled={user.email?.toLowerCase() === currentUser?.email?.toLowerCase()}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          isUserEditor 
                            ? "text-purple-500 bg-purple-500/10 hover:bg-purple-500/20" 
                            : "text-foreground2 hover:text-purple-500 hover:bg-purple-500/10"
                        } disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer`}
                        title={isUserEditor ? "Revoke Editor Status" : "Grant Editor Status"}
                        aria-label={isUserEditor ? "Revoke Editor Status" : "Grant Editor Status"}
                      >
                        <HiOutlinePencil className="text-xl" />
                      </button>

                      {/* Demote to Regular User Button */}
                      <button
                        onClick={() => handleDemoteToUser(user)}
                        disabled={user.email?.toLowerCase() === currentUser?.email?.toLowerCase() || (!isUserAdmin && !isUserEditor)}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          (isUserAdmin || isUserEditor)
                            ? "text-yellow-600 dark:text-yellow-500 hover:bg-yellow-500/10 cursor-pointer" 
                            : "text-foreground2 opacity-30 cursor-not-allowed"
                        }`}
                        title="Revert to Regular User"
                        aria-label="Revert to Regular User"
                      >
                        <HiOutlineUser className="text-xl" />
                      </button>

                      {/* Delete User Button */}
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={user.email?.toLowerCase() === currentUser?.email?.toLowerCase()}
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-200 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                        title="Delete User"
                        aria-label="Delete user"
                      >
                        <HiOutlineTrash className="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan="7" className="py-8 text-center text-foreground2">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersSection;

