import { useState, useEffect } from "react";
import {
  HiOutlineX,
  HiOutlineSave,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import { updateFooterData } from "../../services/footerService";

const COUNTRIES = [
  { code: "", name: "No Flag" },
  { code: "eg", name: "Egypt" },
  { code: "gb", name: "United Kingdom" },
  { code: "us", name: "USA" },
  { code: "ae", name: "UAE" },
  { code: "sa", name: "Saudi Arabia" },
  { code: "kw", name: "Kuwait" },
  { code: "qa", name: "Qatar" },
  { code: "bh", name: "Bahrain" },
  { code: "om", name: "Oman" },
  { code: "jo", name: "Jordan" },
  { code: "lb", name: "Lebanon" },
  { code: "tr", name: "Turkey" },
  { code: "de", name: "Germany" },
  { code: "fr", name: "France" },
  { code: "it", name: "Italy" },
  { code: "es", name: "Spain" },
  { code: "nl", name: "Netherlands" },
  { code: "ch", name: "Switzerland" },
];

const ListEditor = ({ title, listName, items = [], onAdd, onRemove, onChange, onTitleChange }) => (
  <div className="space-y-4 p-4 bg-background2/50 rounded-2xl border border-border1">
    <div className="flex justify-between items-center gap-4">
      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange(listName + "Title", e.target.value)}
        className="font-bold text-foreground1 bg-transparent border-b border-border1 focus:border-main outline-none flex-1"
        placeholder="Section Title"
      />
      <button
        type="button"
        onClick={() => onAdd(listName)}
        className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all cursor-pointer shrink-0"
      >
        <HiOutlinePlus />
      </button>
    </div>
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          <input
            type="text"
            value={item.name}
            onChange={(e) => onChange(listName, index, "name", e.target.value)}
            className="flex-2 px-3 py-2 bg-background1 border border-border1 rounded-lg text-sm"
            placeholder="Name"
          />
          {listName !== "navigation" && (
            <input
              type="text"
              value={item.href}
              onChange={(e) =>
                onChange(listName, index, "href", e.target.value)
              }
              className="flex-1 px-3 py-2 bg-background1 border border-border1 rounded-lg text-sm"
              placeholder="Link (e.g. /#home)"
            />
          )}
          <button
            type="button"
            onClick={() => onRemove(listName, index)}
            className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
          >
            <HiOutlineTrash />
          </button>
        </div>
      ))}
    </div>
  </div>
);

const MultiInputEditor = ({ title, name, items, onAdd, onRemove, onChange, type = "text" }) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center">
      <label className="text-sm font-bold text-foreground2 capitalize">{title}</label>
      <button
        type="button"
        onClick={() => onAdd(name)}
        className="text-[10px] bg-main/10 text-main px-2 py-0.5 rounded-md hover:bg-main hover:text-white transition-all cursor-pointer"
      >
        + Add {title}
      </button>
    </div>
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex gap-2">
          {name !== "email" && (
            <select
              value={item.countryCode || ""}
              onChange={(e) => onChange(name, index, "countryCode", e.target.value)}
              className="w-24 px-1 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none text-[10px] font-bold text-center uppercase appearance-none"
              title="Choose Country Flag"
            >
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          )}
          <input
            type={type}
            value={item.text || ""}
            onChange={(e) => onChange(name, index, "text", e.target.value)}
            className="flex-1 px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none text-sm"
            placeholder={`Enter ${title}`}
          />
          <button
            type="button"
            onClick={() => onRemove(name, index)}
            className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
          >
            <HiOutlineTrash />
          </button>
        </div>
      ))}
    </div>
  </div>
);

const FooterEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    description: "",
    address: [],
    phone: [],
    email: [],
    whatsapp: "",
    navigation: [],
    services: [],
    facebook: "",
    instagram: "",
    tiktok: "",
    snapchat: "",
    youtube: "",
    twitter: "",
    copyright: "",
    exploreTitle: "",
    appTitle: "",
    paymentTitle: "",
    customSections: [],
    bottomLinks: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      const normalize = (val) => {
        if (!val) return [];
        const arr = Array.isArray(val) ? val : [val];
        return arr.map(item =>
          typeof item === "string" ? { text: item, countryCode: "" } : item
        );
      };
      setFormData({
        description: initialData.description || "",
        address: normalize(initialData.address),
        phone: normalize(initialData.phone),
        email: normalize(initialData.email),
        whatsapp: initialData.whatsapp || "",
        navigation: initialData.navigation || [],
        services: initialData.services || [],
        facebook: initialData.facebook || "",
        instagram: initialData.instagram || "",
        tiktok: initialData.tiktok || "",
        snapchat: initialData.snapchat || "",
        youtube: initialData.youtube || "",
        twitter: initialData.twitter || "",
        copyright: initialData.copyright || "",
        exploreTitle: initialData.exploreTitle || "",
        appTitle: initialData.appTitle || "",
        paymentTitle: initialData.paymentTitle || "",
        customSections: initialData.customSections || [],
        bottomLinks: initialData.bottomLinks || [],
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTitleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addItem = (listName) => {
    const defaultItem = { name: "", href: "/#search" };
    setFormData((prev) => ({
      ...prev,
      [listName]: [defaultItem, ...prev[listName]],
    }));
  };

  const removeItem = (listName, index) => {
    setFormData((prev) => ({
      ...prev,
      [listName]: prev[listName].filter((_, i) => i !== index),
    }));
  };

  const handleItemChange = (listName, index, field, value) => {
    const newList = [...formData[listName]];
    newList[index] = { ...newList[index], [field]: value };
    setFormData((prev) => ({ ...prev, [listName]: newList }));
  };

  const handleMultiInputChange = (name, index, field, value) => {
    const newList = [...formData[name]];
    newList[index] = { ...newList[index], [field]: value };
    setFormData((prev) => ({ ...prev, [name]: newList }));
  };

  const addMultiInput = (name) => {
    setFormData((prev) => ({
      ...prev,
      [name]: [{ text: "", countryCode: "" }, ...prev[name]],
    }));
  };

  const removeMultiInput = (name, index) => {
    setFormData((prev) => ({
      ...prev,
      [name]: prev[name].filter((_, i) => i !== index),
    }));
  };

  const addCustomSection = (title) => {
    setFormData((prev) => ({
      ...prev,
      customSections: [
        ...(prev.customSections || []),
        { title, items: [{ name: "Example Text" }] },
      ],
    }));
  };

  const removeCustomSection = (index) => {
    setFormData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((_, i) => i !== index),
    }));
  };

  const updateCustomSectionTitle = (index, title) => {
    const newSections = [...formData.customSections];
    newSections[index].title = title;
    setFormData((prev) => ({ ...prev, customSections: newSections }));
  };

  const addCustomSectionItem = (sectionIndex) => {
    const newSections = [...formData.customSections];
    const section = { ...newSections[sectionIndex] };
    section.items = [...(section.items || []), { name: "" }];
    newSections[sectionIndex] = section;
    setFormData((prev) => ({ ...prev, customSections: newSections }));
  };

  const removeCustomSectionItem = (sectionIndex, itemIndex) => {
    const newSections = [...formData.customSections];
    const section = { ...newSections[sectionIndex] };
    section.items = section.items.filter((_, i) => i !== itemIndex);
    newSections[sectionIndex] = section;
    setFormData((prev) => ({ ...prev, customSections: newSections }));
  };

  const handleCustomItemChange = (sectionIndex, itemIndex, field, value) => {
    const newSections = [...formData.customSections];
    const section = { ...newSections[sectionIndex] };
    const newItems = [...section.items];
    newItems[itemIndex] = { ...newItems[itemIndex], [field]: value };
    section.items = newItems;
    newSections[sectionIndex] = section;
    setFormData((prev) => ({ ...prev, customSections: newSections }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateFooterData(formData);
      onUpdate();
      onClose();
    } catch {
      setError("Failed to update footer");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div
          className="bg-background1 border border-border1 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Footer Content
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-background2 rounded-full text-foreground2 transition-colors cursor-pointer"
            >
              <HiOutlineX className="text-xl" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 overflow-y-auto flex-1 space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* General Info */}
              <div className="space-y-4 md:col-span-2">
                <h3 className="text-lg font-bold text-main border-b border-main/20 pb-2">
                  General Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none resize-none"
                    />
                  </div>
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <MultiInputEditor
                      title="Address"
                      name="address"
                      items={formData.address}
                      onAdd={addMultiInput}
                      onRemove={removeMultiInput}
                      onChange={handleMultiInputChange}
                    />
                    <MultiInputEditor
                      title="Phone"
                      name="phone"
                      items={formData.phone}
                      onAdd={addMultiInput}
                      onRemove={removeMultiInput}
                      onChange={handleMultiInputChange}
                    />
                    <MultiInputEditor
                      title="Email"
                      name="email"
                      items={formData.email}
                      onAdd={addMultiInput}
                      onRemove={removeMultiInput}
                      onChange={handleMultiInputChange}
                      type="email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      WhatsApp (ex: 2010...)
                    </label>
                    <input
                      type="text"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      Facebook Link
                    </label>
                    <input
                      type="text"
                      name="facebook"
                      value={formData.facebook}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      Instagram Link
                    </label>
                    <input
                      type="text"
                      name="instagram"
                      value={formData.instagram}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      TikTok Link
                    </label>
                    <input
                      type="text"
                      name="tiktok"
                      value={formData.tiktok}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      Snapchat Link
                    </label>
                    <input
                      type="text"
                      name="snapchat"
                      value={formData.snapchat}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      YouTube Link
                    </label>
                    <input
                      type="text"
                      name="youtube"
                      value={formData.youtube}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      X (Twitter) Link
                    </label>
                    <input
                      type="text"
                      name="twitter"
                      value={formData.twitter}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-foreground2 mb-2">
                      Copyright Text (after year)
                    </label>
                    <input
                      type="text"
                      name="copyright"
                      value={formData.copyright}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                      placeholder="e.g. Rentcars. All Rights Reserved."
                    />
                    <ListEditor
                      title="Bottom Links (Privacy, etc)"
                      listName="bottomLinks"
                      items={formData.bottomLinks || []}
                      onAdd={addItem}
                      onRemove={removeItem}
                      onChange={handleItemChange}
                      onTitleChange={handleTitleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Lists Sections */}
              <div className="space-y-6 md:col-span-2">
                <h3 className="text-lg font-bold text-main border-b border-main/20 pb-2 flex justify-between items-center">
                  Sections & Lists
                  <button
                    type="button"
                    onClick={() => {
                      const title = prompt("Enter Section Title:");
                      if (title) addCustomSection(title);
                    }}
                    className="text-xs bg-main/20 text-main px-3 py-1 rounded-lg hover:bg-main hover:text-white transition-all cursor-pointer"
                  >
                    + Add New Section
                  </button>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <ListEditor
                    title={formData.exploreTitle || "Explore"}
                    listName="navigation"
                    items={formData.navigation || []}
                    onAdd={addItem}
                    onRemove={removeItem}
                    onChange={handleItemChange}
                    onTitleChange={handleTitleChange}
                  />


                  {/* Custom Sections */}
                  {formData.customSections?.map((section, sIndex) => (
                    <div
                      key={sIndex}
                      className="space-y-4 p-4 bg-background2/50 rounded-2xl border border-main/30 relative group"
                    >
                      <button
                        type="button"
                        onClick={() => removeCustomSection(sIndex)}
                        className="absolute top-2 bg-red-500 right-2 p-2 text-white hover:bg-red-500/10 rounded-full transition-all cursor-pointer"
                      >
                        <HiOutlineTrash />
                      </button>
                      <div className="flex justify-between items-center pr-8">
                        <input
                          type="text"
                          value={section.title}
                          onChange={(e) =>
                            updateCustomSectionTitle(sIndex, e.target.value)
                          }
                          className="font-bold text-foreground1 bg-transparent border-b border-border1 focus:border-main outline-none w-full"
                          placeholder="Section Title"
                        />
                        <button
                          type="button"
                          onClick={() => addCustomSectionItem(sIndex)}
                          className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all cursor-pointer ml-2"
                        >
                          <HiOutlinePlus />
                        </button>
                      </div>
                      <div className="space-y-3">
                        {section.items.map((item, iIndex) => (
                          <div key={iIndex} className="flex gap-2">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                handleCustomItemChange(
                                  sIndex,
                                  iIndex,
                                  "name",
                                  e.target.value,
                                )
                              }
                              className="flex-1 px-3 py-1.5 bg-background1 border border-border1 rounded-lg text-sm"
                              placeholder="Text content"
                            />
                            <input
                              type="text"
                              value={item.href || ""}
                              onChange={(e) =>
                                handleCustomItemChange(
                                  sIndex,
                                  iIndex,
                                  "href",
                                  e.target.value,
                                )
                              }
                              className="flex-1 px-3 py-1.5 bg-background1 border border-border1 rounded-lg text-sm"
                              placeholder="Link (optional)"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                removeCustomSectionItem(sIndex, iIndex)
                              }
                              className="p-1 px-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                            >
                              <HiOutlineTrash />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm font-bold text-center">
                {error}
              </p>
            )}
          </form>

          <div className="p-6 border-t border-border1 bg-background2/30 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-4 border border-border1 rounded-2xl text-foreground1 font-bold hover:bg-background2 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-2 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <HiOutlineSave className="text-xl" />
              )}
              Save Footer Settings
            </button>
          </div>
        </div>
      </div>
  );
};

export default FooterEditModal;
