import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getLegalContent,
  saveLegalDocument,
} from "../services/settingsService";
import Loader from "../components/Loader";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminControls from "../components/admin/AdminControls";
import { HiOutlineSave, HiOutlineX, HiOutlinePlus } from "react-icons/hi";

const LegalPage = () => {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const [sections, setSections] = useState([]);
  const [header, setHeader] = useState({ tag: "Legal Information", title: "" });
  const [loading, setLoading] = useState(true);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", content: "" });
  const [editHeaderForm, setEditHeaderForm] = useState({ tag: "", title: "" });
  const [saveLoading, setSaveLoading] = useState(false);

  const type = pathname.split("/").filter(Boolean).pop()?.replace(/-/g, "_") || "legal";

  const defaultPageTitle = type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  // Default Sections Configuration
  const defaultSections = [
    {
      id: "s1",
      title: "1. Introduction",
      content: `Welcome to our ${defaultPageTitle} page. We are committed to providing the best service to our users.`,
    },
    {
      id: "s2",
      title: "2. Key Information",
      content: "Details about this policy will be listed here. Admin can edit this content directly from the page.",
    },
    {
      id: "s3",
      title: "3. User Responsibilities",
      content: "By using our services, you agree to comply with our policies and guidelines.",
    },
    {
      id: "s4",
      title: "4. Contact Us",
      content: "If you have any questions, please reach out to our support team.",
    },
  ];

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        const data = await getLegalContent(type);

        // Load Header
        setHeader({
          tag: data?.headerTag || "Legal Information",
          title: data?.pageTitle || defaultPageTitle,
        });

        // Load Sections
        if (data && data.sections) {
          if (Array.isArray(data.sections)) {
            setSections(data.sections);
          } else {
            const migrated = Object.entries(data.sections).map(
              ([id, content]) => ({
                id,
                title: id.replace("section", "Section "),
                content,
              }),
            );
            setSections(migrated.length > 0 ? migrated : defaultSections);
          }
        } else {
          setSections(defaultSections);
        }
      } catch (err) {
        console.error(`Failed to fetch ${type}:`, err);
        setSections(defaultSections);
        setHeader({ tag: "Legal Information", title: defaultPageTitle });
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
    window.scrollTo(0, 0);
  }, [type, defaultPageTitle]);

  useEffect(() => {
    document.title = `${header.title} | Airport Transfer`;
  }, [header]);

  const handleEditHeader = () => {
    setIsEditingHeader(true);
    setEditHeaderForm({ tag: header.tag, title: header.title });
  };

  const handleSaveHeader = async () => {
    setSaveLoading(true);
    try {
      await saveLegalDocument(type, {
        headerTag: editHeaderForm.tag,
        pageTitle: editHeaderForm.title,
      });
      setHeader({ tag: editHeaderForm.tag, title: editHeaderForm.title });
      setIsEditingHeader(false);
    } catch (err) {
      console.error("Failed to save header:", err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleEditSection = (section) => {
    setEditingSectionId(section.id);
    setEditForm({ title: section.title, content: section.content });
  };

  const handleSaveSection = async (id) => {
    setSaveLoading(true);
    const updatedSections = sections.map((s) =>
      s.id === id
        ? { ...s, title: editForm.title, content: editForm.content }
        : s,
    );

    try {
      await saveLegalDocument(type, { sections: updatedSections });
      setSections(updatedSections);
      setEditingSectionId(null);
    } catch (err) {
      console.error("Failed to save sections:", err);
      alert("Failed to save changes.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddField = async () => {
    const newSection = {
      id: "s" + Date.now(),
      title: "New Section Title",
      content: "New section content goes here...",
    };
    const updatedSections = [...sections, newSection];

    try {
      setSaveLoading(true);
      await saveLegalDocument(type, { sections: updatedSections });
      setSections(updatedSections);
      handleEditSection(newSection);
    } catch (err) {
      console.error("Failed to add section:", err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteSection = async (id) => {
    if (!window.confirm("Are you sure you want to delete this section?"))
      return;

    const updatedSections = sections.filter((s) => s.id !== id);
    try {
      setSaveLoading(true);
      await saveLegalDocument(type, { sections: updatedSections });
      setSections(updatedSections);
    } catch (err) {
      console.error("Failed to delete section:", err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingSectionId(null);
    setIsEditingHeader(false);
    setEditForm({ title: "", content: "" });
    setEditHeaderForm({ tag: "", title: "" });
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-background2 py-10 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-background1 border border-border1 rounded-[40px] p-8 px-4 md:p-12 shadow-sm relative overflow-hidden"
        >
          {saveLoading && (
            <div className="absolute top-0 left-0 w-full h-1 bg-main overflow-hidden z-50">
              <div className="w-full h-full bg-white/30 animate-pulse" />
            </div>
          )}

          {/* Header Section */}
          <div className="mb-16 text-center relative group">
            {isAdmin && !isEditingHeader && (
              <AdminControls
                onEdit={handleEditHeader}
                onDelete={() => {}} // No delete for main header
              />
            )}

            <AnimatePresence mode="wait">
              {isEditingHeader ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-4 p-6 bg-background2/50 border border-main/20 rounded-3xl"
                >
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground2 uppercase tracking-wider">
                      Top Label / Tag
                    </label>
                    <input
                      type="text"
                      value={editHeaderForm.tag}
                      onChange={(e) =>
                        setEditHeaderForm((prev) => ({
                          ...prev,
                          tag: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 bg-background1 border border-border1 rounded-xl text-foreground1 text-center font-black text-xs uppercase tracking-widest outline-none focus:ring-2 focus:ring-main/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground2 uppercase tracking-wider">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={editHeaderForm.title}
                      onChange={(e) =>
                        setEditHeaderForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 text-center font-black text-3xl outline-none focus:ring-2 focus:ring-main/20"
                    />
                  </div>
                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      onClick={handleCancel}
                      className="px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground2 font-bold text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <HiOutlineX /> Cancel
                    </button>
                    <button
                      onClick={handleSaveHeader}
                      className="px-6 py-2 bg-main text-white rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <HiOutlineSave /> Save Header
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <span className="px-4 py-1.5 bg-main/10 text-main text-xs font-black uppercase tracking-widest rounded-full">
                    {header.tag}
                  </span>
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground1 mt-4">
                    {header.title}
                  </h1>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-16">
            {sections.map((section) => {
              const isEditing = editingSectionId === section.id;

              return (
                <div key={section.id} className="relative group">
                  {isAdmin && !isEditing && (
                    <AdminControls
                      onEdit={() => handleEditSection(section)}
                      onDelete={() => handleDeleteSection(section.id)}
                    />
                  )}

                  <AnimatePresence mode="wait">
                    {isEditing ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-4 p-6 bg-background2/50 border border-main/20 rounded-3xl"
                      >
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-foreground2 uppercase tracking-wider ml-1">
                            Section Title
                          </label>
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 font-black text-xl focus:ring-2 focus:ring-main/20 outline-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-foreground2 uppercase tracking-wider ml-1">
                            Section Content
                          </label>
                          <textarea
                            value={editForm.content}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                content: e.target.value,
                              }))
                            }
                            className="w-full min-h-[150px] p-4 bg-background1 border border-border1 rounded-2xl text-foreground1 leading-relaxed focus:ring-2 focus:ring-main/20 outline-none resize-y"
                          />
                        </div>

                        <div className="flex gap-3 justify-end pt-2">
                          <button
                            onClick={handleCancel}
                            className="px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground2 font-bold hover:bg-background1 transition-all flex items-center gap-2 cursor-pointer"
                          >
                            <HiOutlineX /> Cancel
                          </button>
                          <button
                            onClick={() => handleSaveSection(section.id)}
                            disabled={saveLoading}
                            className="px-6 py-2 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all flex items-center gap-2 shadow-lg shadow-main/20 disabled:opacity-50 cursor-pointer"
                          >
                            {saveLoading ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <HiOutlineSave /> Save Changes
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                      >
                        <h2 className="text-2xl font-bold text-foreground1 tracking-tight">
                          {section.title}
                        </h2>
                        <div className="text-foreground2 leading-relaxed text-lg whitespace-pre-wrap">
                          {section.content}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Add New Section Button (Admin Only) */}
            {isAdmin && !editingSectionId && !isEditingHeader && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddField}
                className="w-full py-6 border-2 border-dashed border-border1 rounded-3xl text-foreground2 hover:text-main hover:border-main/50 transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer bg-background2/20"
              >
                <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center text-foreground2 group-hover:bg-main group-hover:text-white transition-all">
                  <HiOutlinePlus className="text-xl" />
                </div>
                <span className="font-bold text-sm uppercase tracking-widest">
                  Add New Section
                </span>
              </motion.button>
            )}
          </div>

          <div className="mt-20 pt-10 border-t border-border1 flex flex-col md:flex-row justify-between items-center gap-6 text-foreground2 text-sm italic">
            <div className="flex flex-col gap-1 items-center md:items-start text-center md:text-left">
              <p>Last updated: {new Date().toLocaleDateString()}</p>
              <p>
                © {new Date().getFullYear()} Airport Transfer. All rights
                reserved.
              </p>
            </div>
            <div className="px-6 py-3">
              <p className="not-italic font-bold text-foreground1">
                Verified Legal Document
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LegalPage;
