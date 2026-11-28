import { useState, useEffect } from "react";
import {
  HiOutlinePencilAlt,
  HiOutlineSave,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
  HiOutlineTrash,
  HiOutlinePlus,
  HiOutlineChevronUp,
  HiOutlineChevronDown,
} from "react-icons/hi";
import { getNavLinks, updateNavLinks } from "../../services/navService";
import { resolveIcon } from "../../utils/iconResolver";
import IconPickerModal from "./IconPickerModal";

const AdminNavSection = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [iconPickerOpenFor, setIconPickerOpenFor] = useState(null);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const result = await getNavLinks();
      setLinks(result);
    } catch (err) {
      console.error("Fetch Error:", err);
      setMessage({ type: "error", text: "Failed to load navigation links" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLink = (id, field, value) => {
    setLinks((prev) =>
      prev.map((link) => (link.id === id ? { ...link, [field]: value } : link))
    );
  };

  const handleAddLink = () => {
    const newId = `nav_${Date.now()}`;
    setLinks((prev) => [
      ...prev,
      { id: newId, name: "New Link", href: "/", icon: "HiLink" },
    ]);
  };

  const handleRemoveLink = (id) => {
    setLinks((prev) => prev.filter((link) => link.id !== id));
  };

  const handleMove = (index, direction) => {
    const newLinks = [...links];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newLinks.length) return;
    [newLinks[index], newLinks[targetIndex]] = [newLinks[targetIndex], newLinks[index]];
    setLinks(newLinks);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await updateNavLinks(links);
      setMessage({ type: "success", text: "Navigation updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Save Error:", err);
      setMessage({ type: "error", text: "Failed to save navigation" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-whites dark:bg-card w-1/4 rounded-xl" />
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 bg-whites dark:bg-card rounded-2xl border border-border1" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-foreground1 flex items-center gap-3">
            <HiOutlinePencilAlt className="text-main" />
            Navigation Menu Editor
          </h2>
          <p className="text-foreground2 italic">
            Customize labels, URLs, and icons of the main navigation menu
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleAddLink}
            className="flex items-center gap-2 px-6 py-3 bg-background2 text-foreground1 rounded-xl font-bold hover:bg-background2/80 transition-all cursor-pointer"
          >
            <HiOutlinePlus className="text-xl" />
            Add Link
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all shadow-lg cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <HiOutlineSave className="text-xl" />
            )}
            Save Navigation
          </button>
        </div>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
            message.type === "success"
              ? "bg-green-500/10 text-green-500 border border-green-500/20"
              : "bg-red-500/10 text-red-500 border border-red-500/20"
          }`}
        >
          {message.type === "success" ? <HiOutlineCheckCircle /> : <HiOutlineExclamation />}
          <span className="font-bold">{message.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {links.map((link, index) => (
          <div
            key={link.id}
            className="group relative p-6 bg-whites dark:bg-card border border-border1 rounded-[2rem] hover:border-main/30 transition-all flex flex-col md:flex-row md:items-center gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Reorder Buttons */}
            <div className="flex md:flex-col gap-2">
              <button
                onClick={() => handleMove(index, -1)}
                disabled={index === 0}
                className="p-1.5 bg-background2 rounded-lg text-foreground2 hover:text-main disabled:opacity-20 cursor-pointer"
              >
                <HiOutlineChevronUp />
              </button>
              <button
                onClick={() => handleMove(index, 1)}
                disabled={index === links.length - 1}
                className="p-1.5 bg-background2 rounded-lg text-foreground2 hover:text-main disabled:opacity-20 cursor-pointer"
              >
                <HiOutlineChevronDown />
              </button>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground2 uppercase tracking-widest mb-1.5">Label</label>
                <input
                  type="text"
                  value={link.name}
                  onChange={(e) => handleUpdateLink(link.id, "name", e.target.value)}
                  className="w-full bg-background2 px-4 py-2 rounded-xl border border-transparent focus:border-main outline-none font-bold text-foreground1"
                  placeholder="Link Name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground2 uppercase tracking-widest mb-1.5">URL / Hash</label>
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => handleUpdateLink(link.id, "href", e.target.value)}
                  className="w-full bg-background2 px-4 py-2 rounded-xl border border-transparent focus:border-main outline-none text-foreground2 font-medium"
                  placeholder="/#section or /page"
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-bold text-foreground2 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                  Icon
                </label>
                <button
                  type="button"
                  onClick={() => setIconPickerOpenFor(link.id)}
                  className="w-full flex items-center justify-between bg-background2 px-4 py-2 rounded-xl border border-transparent hover:border-main focus:border-main outline-none text-foreground1 font-medium cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-main text-2xl flex items-center justify-center w-8 h-8 rounded-lg bg-main/10">{resolveIcon(link.icon)}</span>
                    <span className="truncate max-w-[100px] text-left text-sm">{link.icon}</span>
                  </div>
                  <HiOutlineChevronDown className="text-foreground2 shrink-0" />
                </button>
              </div>
            </div>

            <button
              onClick={() => handleRemoveLink(link.id)}
              className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all cursor-pointer"
              title="Delete Link"
            >
              <HiOutlineTrash className="text-xl" />
            </button>
          </div>
        ))}
        {links.length === 0 && (
          <div className="p-12 border-2 border-dashed border-border1 rounded-[2.5rem] text-center">
            <p className="text-foreground2 italic mb-4">No navigation links found.</p>
            <button
              onClick={handleAddLink}
              className="px-6 py-2 bg-main/10 text-main rounded-xl font-bold hover:bg-main hover:text-white transition-all cursor-pointer"
            >
              Initialize Default Menu
            </button>
          </div>
        )}
      </div>

      <IconPickerModal
        isOpen={!!iconPickerOpenFor}
        onClose={() => setIconPickerOpenFor(null)}
        onSelect={(iconName) => {
          handleUpdateLink(iconPickerOpenFor, "icon", iconName);
          setIconPickerOpenFor(null);
        }}
      />
    </div>
  );
};

export default AdminNavSection;
