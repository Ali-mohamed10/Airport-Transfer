import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineCube,
  HiOutlineCurrencyDollar,
  HiOutlineCheckCircle,
  HiOutlineBriefcase,
  HiOutlineUserGroup,
  HiOutlineSave,
  HiOutlineExclamation,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlinePlus,
  HiOutlineTag,
  HiOutlinePencil,
} from "react-icons/hi";
import {
  updateEquipmentExtras,
  initializeEquipmentExtras,
} from "../../services/equipmentService";
import { resolveIcon } from "../../utils/iconResolver";
import IconPickerModal from "./IconPickerModal";

const AdminExtrasSection = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [deleteConfirm, setDeleteConfirm] = useState({
    show: false,
    category: null,
    itemId: null,
    itemName: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await initializeEquipmentExtras();
        setData(result || {});
      } catch (err) {
        console.error("Fetch Error:", err);
        setMessage({ type: "error", text: "Failed to load settings" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await updateEquipmentExtras(data);
      setMessage({ type: "success", text: "Settings saved successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Save Error:", err);
      setMessage({ type: "error", text: "Failed to save settings" });
    } finally {
      setSaving(false);
    }
  };

  const updateCategory = (category, field, value) => {
    setData((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value,
      },
    }));
  };

  const updateItem = (category, itemId, field, value) => {
    setData((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        items: {
          ...prev[category].items,
          [itemId]: {
            ...prev[category].items[itemId],
            [field]: value,
          },
        },
      },
    }));
  };

  const deleteItem = () => {
    const { category, itemId } = deleteConfirm;
    setData((prev) => {
      const newItems = { ...prev[category].items };
      delete newItems[itemId];
      return {
        ...prev,
        [category]: {
          ...prev[category],
          items: newItems,
        },
      };
    });
    setDeleteConfirm({
      show: false,
      category: null,
      itemId: null,
      itemName: "",
    });
  };

  const openDeleteModal = (category, itemId, itemName) => {
    setDeleteConfirm({
      show: true,
      category,
      itemId,
      itemName,
    });
  };

  const removeCategory = (categoryKey) => {
    const categoryTitle = data[categoryKey].title || categoryKey;
    if (window.confirm(`Are you sure you want to delete the entire "${categoryTitle}" category?`)) {
      setData((prev) => {
        const newData = { ...prev };
        delete newData[categoryKey];
        return newData;
      });
    }
  };

  const addCategory = () => {
    const newKey = `category_${Date.now()}`;
    setData((prev) => ({
      ...prev,
      [newKey]: {
        title: "New Category",
        chargeable: true,
        pricePerItem: 0,
        items: {},
      },
    }));
  };

  

  const addItem = (category) => {
    setData((prev) => {
      const newId = `item_${Date.now()}`;
      return {
        ...prev,
        [category]: {
          ...prev[category],
          items: {
            ...(prev[category]?.items || {}),
            [newId]: {
              name: "New Item",
              description: "",
              pricePerItem: 0,
              active: true,
              isFree: false,
              icon: "HiOutlinePlusCircle",
            },
          },
        },
      };
    });
  };

  const [pickingIcon, setPickingIcon] = useState(null); // { type: 'category'|'item', key, itemId }

  const handleIconSelect = (iconName) => {
    if (pickingIcon.type === "category") {
      updateCategory(pickingIcon.key, "icon", iconName);
    } else {
      updateItem(pickingIcon.key, pickingIcon.itemId, "icon", iconName);
    }
    setPickingIcon(null);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-64 bg-whites dark:bg-card border border-border1 rounded-3xl"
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
            Equipment and Extras
          </h2>
          <p className="text-foreground2 italic">
            Control the prices and availability of extra items
          </p>
        </div>
        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={addCategory}
            className="flex items-center gap-2 px-6 py-3 bg-background2 text-foreground1 rounded-xl font-bold hover:bg-background2/80 transition-all cursor-pointer"
          >
            <HiOutlinePlus className="text-xl" />
            Add Category
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all shadow-lg cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <HiOutlineSave className="text-xl" />
            )}
            Save Settings
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl flex items-center gap-3 ${
              message.type === "success"
                ? "bg-green-500/10 text-green-500 border border-green-500/20"
                : "bg-red-500/10 text-red-500 border border-red-500/20"
            }`}
          >
            {message.type === "success" ? (
              <HiOutlineCheckCircle />
            ) : (
              <HiOutlineExclamation />
            )}
            <span className="font-bold">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Object.entries(data || {})
          .filter(([key]) => key !== "updatedAt" && typeof data[key] === "object")
          .map(([key, categoryData]) => {
          // Icons Mapping for built-in categories
          const icons = {
            luggages: <HiOutlineBriefcase />,
            childSeats: <HiOutlineUserGroup />,
            pets: <HiOutlineCube />,
            wheelchair: <HiOutlineCube />,
          };

          return (
            <CategoryCard
              key={key}
              title={categoryData.title ?? key}
              onTitleChange={(val) => updateCategory(key, "title", val)}
              icon={categoryData.icon ? resolveIcon(categoryData.icon) : (icons[key] || <HiOutlineCube />)}
              onIconClick={() => setPickingIcon({ type: "category", key })}
              chargeable={categoryData.chargeable}
              onToggleChargeable={(val) =>
                updateCategory(key, "chargeable", val)
              }
              onAdd={() => addItem(key)}
              onDelete={() => removeCategory(key)}
            >
              {categoryData.items ? (
                <div className="space-y-4">
                  {Object.entries(categoryData.items).map(([id, item]) => (
                    <ItemRow
                      key={id}
                      item={item}
                      showDescription={key === "childSeats" || key === "pets"}
                      onUpdate={(field, val) => updateItem(key, id, field, val)}
                      onDelete={() => openDeleteModal(key, id, item.name)}
                      onIconClick={() => setPickingIcon({ type: "item", key, itemId: id })}
                    />
                  ))}
                </div>
              ) : (
                <PriceInput
                  label={`Price per ${categoryData.title || key}`}
                  value={categoryData.pricePerItem}
                  onChange={(val) => updateCategory(key, "pricePerItem", val)}
                />
              )}
            </CategoryCard>
          );
        })}
      </div>
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() =>
                setDeleteConfirm({
                  show: false,
                  category: null,
                  itemId: null,
                  itemName: "",
                })
              }
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-background1 border border-border1 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
                <HiOutlineExclamation />
              </div>
              <h3 className="text-xl font-black text-foreground1 mb-2">
                Are you sure?
              </h3>
              <p className="text-foreground2 mb-8 text-sm leading-relaxed">
                You are about to delete{" "}
                <span className="font-bold text-foreground1">
                  "{deleteConfirm.itemName}"
                </span>
                . This action cannot be undone unless you refresh without
                saving.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() =>
                    setDeleteConfirm({
                      show: false,
                      category: null,
                      itemId: null,
                      itemName: "",
                    })
                  }
                  className="flex-1 px-6 py-3 bg-background2 text-foreground1 rounded-xl font-bold hover:bg-background2/80 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteItem}
                  className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <IconPickerModal
        isOpen={!!pickingIcon}
        onClose={() => setPickingIcon(null)}
        onSelect={handleIconSelect}
      />
    </div>
  );
};

const CategoryCard = ({
  title,
  onTitleChange,
  onDelete,
  icon,
  onIconClick,
  chargeable,
  onToggleChargeable,
  onAdd,
  children,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-whites dark:bg-card border border-border1 rounded-3xl p-6 shadow-sm flex flex-col h-full"
  >
    <div className="flex flex-wrap gap-2 items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <button 
          onClick={onIconClick}
          className="p-3 bg-main/10 text-main rounded-xl text-3xl hover:bg-main hover:text-white transition-all cursor-pointer group relative"
          title="Change Icon"
        >
          {icon}
          <div className="absolute -top-2 -right-2 bg-main border-2 border-white text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <HiOutlinePencil className="text-[10px]" />
          </div>
        </button>
        <div>
          <div className="relative group/title flex items-center gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-xl font-bold text-foreground1 bg-transparent border-b-2 border-transparent hover:border-main/30 focus:border-main focus:bg-main/5 px-1 rounded-lg outline-none transition-all w-full max-w-[200px]"
              placeholder="Category Name"
            />
            <HiOutlinePencil className="text-foreground2 opacity-0 group-hover/title:opacity-100 transition-opacity text-sm" />
          </div>
          {onAdd && (
            <button
              onClick={onAdd}
              className="text-sm bg-main/10 px-2 py-1 rounded-lg flex items-center gap-1 text-main font-bold uppercase tracking-wider hover:opacity-70 transition-all cursor-pointer mt-1"
            >
              <HiOutlinePlus className="text-xs" />
              Add New Item
            </button>
          )}
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={chargeable}
          onChange={(e) => onToggleChargeable(e.target.checked)}
        />
        <div className="w-11 h-6 bg-background2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
        <span className="ml-3 text-sm font-bold text-foreground2">
          {chargeable ? "Paid" : "Free"}
        </span>
      </label>
      <button
        onClick={onDelete}
        className="p-2 bg-red-500 text-white rounded-lg transition-all cursor-pointer"
        title="Delete Category"
      >
        <HiOutlineTrash />
      </button>
    </div>

    <div className="flex-1">{children}</div>
  </motion.div>
);

const ItemRow = ({ item, onUpdate, onDelete, onIconClick, showDescription = false }) => (
  <div className="relative group p-4 bg-background2 rounded-2xl border border-border1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-center gap-3">
       <button
        onClick={onIconClick}
        className="w-12 h-12 bg-background1 border border-border1 rounded-xl flex items-center justify-center text-main text-2xl hover:border-main transition-colors cursor-pointer group relative"
      >
        {resolveIcon(item.icon || "HiOutlinePlusCircle")}
        <div className="absolute -top-1 -right-1 bg-main text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 text-[8px]">
          <HiOutlinePencil />
        </div>
      </button>
      <button
        onClick={onDelete}
        className="p-1.5 bg-red-500/10 text-red-500 rounded-lg transition-all w-fit cursor-pointer hover:bg-red-500 hover:text-white"
        title="Delete Item"
      >
        <HiOutlineTrash />
      </button>
    </div>
    <div className="flex-1">
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <input
          type="text"
          value={item.name}
          onChange={(e) => onUpdate("name", e.target.value)}
          className="bg-transparent font-bold text-foreground1 outline-none border-b focus:border-main min-w-[120px]"
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdate("active", !item.active)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border outline-none cursor-pointer ${
              item.active
                ? "bg-main/10 text-main border-main/20 hover:bg-main hover:text-white"
                : "bg-background1 text-foreground2 border-border1 hover:border-foreground2"
            }`}
            title={
              item.active ? "Visibile to Customer" : "Hidden from Customer"
            }
          >
            {item.active ? (
              <>
                <HiOutlineEye className="text-lg" />
                <span>Shown</span>
              </>
            ) : (
              <>
                <HiOutlineEyeOff className="text-lg" />
                <span>Hidden</span>
              </>
            )}
          </button>
          <button
            onClick={() => onUpdate("isFree", !item.isFree)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border outline-none cursor-pointer ${
              item.isFree
                ? "bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500 hover:text-white"
                : "bg-orange-500/10 text-orange-600 border-orange-500/20 hover:bg-orange-500 hover:text-white"
            }`}
            title={item.isFree ? "Item is FREE" : "Item is PAID"}
          >
            <HiOutlineTag className="text-lg" />
            <span>{item.isFree ? "Free" : "Paid"}</span>
          </button>
        </div>
      </div>
      {showDescription && (
        <input
          type="text"
          value={item.description}
          onChange={(e) => onUpdate("description", e.target.value)}
          placeholder="Description"
          className="w-full text-sm text-foreground2 bg-transparent outline-none border-b focus:border-main py-1 italic"
        />
      )}
    </div>
    <div
      className={`flex items-center w-fit gap-2 bg-background1 px-3 py-2 rounded-xl border mt-4 sm:mt-0 transition-all ${
        item.isFree
          ? "opacity-40 border-dashed border-foreground2 cursor-not-allowed"
          : "border-border1 hover:border-main/50"
      }`}
    >
      <HiOutlineCurrencyDollar className="text-foreground2" />
      <input
        type="number"
        value={item.isFree ? 0 : item.pricePerItem}
        disabled={item.isFree}
        onChange={(e) => onUpdate("pricePerItem", Number(e.target.value))}
        className="bg-transparent w-20 font-bold text-foreground1 outline-none appearance-auto disabled:cursor-not-allowed"
      />
    </div>
  </div>
);

const PriceInput = ({ label, value, onChange }) => (
  <div className="p-6 bg-background2 rounded-2xl border border-border1">
    <label className="block text-sm font-bold text-foreground2 mb-4">
      {label}
    </label>
    <div className="flex items-center gap-4">
      <div className="flex-1 flex items-center gap-3 bg-background1 px-4 py-3 rounded-2xl border border-border1 hover:border-main/50 transition-colors">
        <HiOutlineCurrencyDollar className="text-xl text-main" />
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="bg-transparent w-full font-black text-2xl text-foreground1 outline-none"
        />
      </div>
    </div>
  </div>
);

export default AdminExtrasSection;
