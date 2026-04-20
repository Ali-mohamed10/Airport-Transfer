import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  HiOutlineX, HiOutlineSave, HiOutlineCloudUpload, HiOutlineTrash,
  HiChevronLeft, HiChevronRight
} from "react-icons/hi";
import { addOffer, updateOffer, getOfferImages } from "../../services/offersService";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import { hiIconNames, resolveIcon } from "../../utils/iconResolver";
import { HiOutlinePlus, HiOutlineInformationCircle } from "react-icons/hi2";

const INPUT_STYLES = "w-full px-4 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors";
const LABEL_STYLES = "block text-sm font-bold text-foreground2 mb-2";

const EGYPTIAN_GOVERNORATES = [
  "Cairo", "Alexandria", "Giza", "Dakahlia", "Red Sea", "Beheira", "Fayoum", "Gharbiya", 
  "Ismailia", "Menofia", "Minya", "Qalyubia", "New Valley", "Sharqia", "Suez", "Aswan", 
  "Assiut", "Beni Suef", "Port Said", "Damietta", "South Sinai", "Kafr El Sheikh", 
  "Matrouh", "Luxor", "Qena", "North Sinai", "Sohag"
];

const OfferModal = ({ isOpen, onClose, initialData, onUpdate, mode = "view" }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    governorate: "",
    moreInformation: [],
    cancellation: "",
    rating: 0,
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [error, setError] = useState("");
  const sliderRef = useRef(null);
  const fileInputRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [replaceImageIndex, setReplaceImageIndex] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Migration: convert old moreInformation object to array if needed
        let infos = [];
        if (initialData.moreInformation && !Array.isArray(initialData.moreInformation)) {
          Object.entries(initialData.moreInformation).forEach(([key, value]) => {
            if (key === "cancellation" || !value) return;
            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            const defaultIcons = {
              duration: "HiOutlineClock",
              included: "HiOutlineInformationCircle",
              bookingInfo: "HiOutlineCalendar",
              voucherType: "HiOutlineTicket",
              accessibility: "HiOutlineUserGroup",
              sustainability: "HiOutlineSparkles",
              pets: "HiOutlineHeart",
            };
            infos.push({
              id: key,
              label: label,
              value: value,
              icon: defaultIcons[key] || "HiOutlineInformationCircle"
            });
          });
        } else if (Array.isArray(initialData.moreInformation)) {
          infos = initialData.moreInformation;
        }

        setFormData({
          title: initialData.title || "",
          description: initialData.description || "",
          price: initialData.price || "",
          moreInformation: infos,
          cancellation: initialData.cancellation || initialData.moreInformation?.cancellation || "",
          governorate: initialData.governorate || "",
          rating: initialData.rating || 0,
        });
        
        // Fetch images
        const fetchImages = async () => {
          setImagesLoading(true);
          try {
            const fetched = await getOfferImages(initialData.id);
            if (fetched && fetched.length > 0) {
              setImages(fetched);
            } else if (initialData.image) {
              setImages([initialData.image]);
            } else {
              setImages([]);
            }
          } catch (err) {
            console.error(err);
          } finally {
            setImagesLoading(false);
          }
        };
        fetchImages();
      } else {
        // Reset
        setFormData({
          title: "",
          description: "",
          price: "",
          moreInformation: [],
          cancellation: "",
          governorate: "",
          rating: 0,
        });
        setImages([]);
      }
      setCurrentSlide(0);
      setError("");
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDynamicFieldChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      moreInformation: prev.moreInformation.map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addDynamicField = () => {
    const newField = {
      id: "field_" + Date.now(),
      label: "",
      value: "",
      icon: "HiOutlineInformationCircle"
    };
    setFormData((prev) => ({
      ...prev,
      moreInformation: [...prev.moreInformation, newField]
    }));
  };

  const removeDynamicField = (id) => {
    setFormData((prev) => ({
      ...prev,
      moreInformation: prev.moreInformation.filter((item) => item.id !== id)
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    // Reset file input so same file can be chosen again
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (replaceImageIndex === null && images.length + files.length > 5) {
      setError("Maximum 5 images allowed.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      const newImagesBase64 = await Promise.all(
        files.map(async (file) => {
          return await compressAndConvertToBase64(file, {
            maxWidthOrHeight: 1200,
            maxSizeMB: 0.2, // ~200kb per image -> 5 = 1MB safe
          });
        })
      );
      
      setImages((prev) => {
        if (replaceImageIndex !== null) {
          const newImages = [...prev];
          newImages[replaceImageIndex] = newImagesBase64[0];
          
          // If user selected multiple files during replace, append the rest if space allows
          const remaining = newImagesBase64.slice(1);
          const spaceLeft = 5 - newImages.length;
          if (spaceLeft > 0 && remaining.length > 0) {
            return [...newImages, ...remaining.slice(0, spaceLeft)];
          }
          return newImages;
        } else {
          const spaceLeft = 5 - prev.length;
          return [...prev, ...newImagesBase64.slice(0, spaceLeft)];
        }
      });
      
    } catch (err) {
      console.error(err);
      setError(err?.message || "Failed to process images. Please try again.");
    } finally {
      setLoading(false);
      setReplaceImageIndex(null);
    }
  };

  const triggerUpload = (index = null) => {
    setReplaceImageIndex(index);
    fileInputRef.current?.click();
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.price || !formData.governorate || images.length === 0) {
      setError("Please fill in the title, description, price, governorate, and add at least one image.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const dataToSave = {
        ...formData,
        price: Number(formData.price),
        rating: Number(formData.rating)
      };

      if (mode === "edit" && initialData?.id) {
        await updateOffer(initialData.id, dataToSave, images);
      } else {
        await addOffer(dataToSave, images);
      }
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to save offer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    if (images.length <= 1) return;
    const newIdx = (currentSlide + 1) % images.length;
    setCurrentSlide(newIdx);
    scrollToSlide(newIdx);
  };

  const prevSlide = () => {
    if (images.length <= 1) return;
    const newIdx = currentSlide === 0 ? images.length - 1 : currentSlide - 1;
    setCurrentSlide(newIdx);
    scrollToSlide(newIdx);
  };

  const scrollToSlide = (idx) => {
    if (sliderRef.current) {
      const slideWidth = sliderRef.current.clientWidth;
      sliderRef.current.scrollTo({
        left: slideWidth * idx,
        behavior: "smooth"
      });
    }
  };

  const handleScroll = (e) => {
    const scrollPosition = e.target.scrollLeft;
    const slideWidth = e.target.clientWidth;
    const newIndex = Math.round(scrollPosition / slideWidth);
    if (newIndex !== currentSlide) {
      setCurrentSlide(newIndex);
    }
  };

  if (!isOpen) return null;

  const isViewMode = mode === "view";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-background1 border border-border1 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30 shrink-0">
            <h2 className="text-xl md:text-2xl font-bold text-foreground1">
              {mode === "view" ? formData.title : mode === "add" ? "Add New Offer" : "Edit Offer"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-background2 rounded-full text-foreground2 transition-colors cursor-pointer"
            >
              <HiOutlineX className="text-xl" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto w-full">
            {isViewMode ? (
              // --------- VIEW MODE ---------
              <div className="p-0">
                {/* Image Slider */}
                <div className="relative w-full h-[300px] md:h-[450px] bg-background2">
                  {imagesLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : images.length > 0 ? (
                    <>
                      <div 
                        ref={sliderRef}
                        onScroll={handleScroll}
                        className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                        style={{ scrollBehavior: 'smooth' }}
                      >
                        {images.map((img, i) => (
                          <div key={i} className="min-w-full h-full snap-start flex-shrink-0 flex items-center justify-center bg-black/5">
                            <img src={img} alt={`Slide ${i+1}`} className="max-w-full max-h-full object-contain" loading="lazy" />
                          </div>
                        ))}
                      </div>
                      
                      {images.length > 1 && (
                        <>
                          <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors z-10 cursor-pointer">
                            <HiChevronLeft className="text-2xl" />
                          </button>
                          <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors z-10 cursor-pointer">
                            <HiChevronRight className="text-2xl" />
                          </button>
                          
                          {/* Dots */}
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                            {images.map((_, idx) => (
                              <button 
                                key={idx}
                                onClick={() => scrollToSlide(idx)}
                                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${currentSlide === idx ? 'bg-white' : 'bg-white/50'}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-foreground2">
                      No images available
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 space-y-8">
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div>
                      <h3 className="text-3xl font-bold text-foreground1 mb-1">{formData.title}</h3>
                      {formData.rating > 0 && (
                        <div className="flex gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={i < formData.rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}>
                              ★
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-foreground2 text-lg leading-relaxed max-w-3xl whitespace-pre-wrap">
                        {formData.description}
                      </p>
                    </div>
                    {formData.price && (
                      <div className="bg-main/10 text-main px-6 py-3 rounded-2xl shrink-0">
                        <span className="block text-sm font-semibold uppercase tracking-wider mb-1 text-center">Price</span>
                        <span className="text-3xl font-black">${formData.price}</span>
                      </div>
                    )}
                  </div>

                  {/* More Information Section */}
                  <div className="bg-background2 p-6 md:p-8 rounded-3xl">
                    <h4 className="text-xl font-bold text-foreground1 mb-6">More Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                      {formData.moreInformation.map((item) => (
                        <div key={item.id} className="space-y-1 border-b border-border1 pb-4 md:border-0 md:pb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-main">{resolveIcon(item.icon)}</span>
                            <span className="block text-sm font-semibold text-foreground2 uppercase tracking-wide">
                              {item.label || "Untilted Field"}
                            </span>
                          </div>
                          <span className="block text-foreground1 font-medium whitespace-pre-wrap">
                            {item.value}
                          </span>
                        </div>
                      ))}
                      {formData.governorate && (
                        <div className="space-y-1 border-b border-border1 pb-4 md:border-0 md:pb-0">
                          <span className="block text-sm font-semibold text-foreground2 uppercase tracking-wide">
                            Governorate
                          </span>
                          <span className="block text-foreground1 font-medium whitespace-pre-wrap">
                            {formData.governorate}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // --------- ADD / EDIT MODE ---------
              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-8">
                  
                  {/* Images Info */}
                  <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                    <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                      Upload up to 5 images. Images will be automatically compressed before saving.
                    </p>
                  </div>

                  {/* Image Upload Area */}
                  <div>
                    <label className={LABEL_STYLES}>
                      Offer Images ({images.length} / 5) *
                    </label>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                      {images.map((img, idx) => (
                        <div 
                          key={idx} 
                          className="relative aspect-square rounded-xl overflow-hidden border border-border1 group cursor-pointer"
                          onClick={() => triggerUpload(idx)}
                        >
                          <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveImage(idx);
                            }}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-lg cursor-pointer z-20"
                            title="Remove image"
                          >
                            <HiOutlineTrash />
                          </button>
                        </div>
                      ))}
                      
                      {images.length < 5 && (
                        <div 
                          onClick={() => triggerUpload(null)}
                          className="relative aspect-square rounded-xl border-2 border-dashed border-border1 flex flex-col items-center justify-center bg-background2 hover:border-main transition-colors group cursor-pointer overflow-hidden"
                        >
                          <HiOutlineCloudUpload className="text-3xl text-foreground2 group-hover:text-main mb-1" />
                          <span className="text-xs text-foreground2 group-hover:text-main font-medium">Upload</span>
                        </div>
                      )}

                      {/* Hidden File Input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className={LABEL_STYLES}>Offer Title *</label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className={INPUT_STYLES}
                        placeholder="e.g., Summer Discount 20%"
                        required
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className={LABEL_STYLES}>Description *</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className={`${INPUT_STYLES} resize-none`}
                        placeholder="Describe the offer..."
                        required
                      />
                    </div>

                    <div>
                      <label className={LABEL_STYLES}>Price ($) *</label>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        className={INPUT_STYLES}
                        placeholder="e.g., 150"
                        required
                      />
                    </div>

                    <div>
                      <label className={LABEL_STYLES}>Governorate *</label>
                      <select
                        name="governorate"
                        value={formData.governorate}
                        onChange={handleChange}
                        className={INPUT_STYLES}
                        required
                      >
                        <option value="">Select Governorate</option>
                        {EGYPTIAN_GOVERNORATES.sort().map((gov) => (
                          <option key={gov} value={gov}>
                            {gov}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={LABEL_STYLES}>Rating (Stars)</label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                            className={`text-3xl transition-colors cursor-pointer ${
                              star <= formData.rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-700"
                            } hover:scale-110`}
                          >
                            ★
                          </button>
                        ))}
                        {formData.rating > 0 && (
                          <button 
                            type="button" 
                            onClick={() => setFormData(prev => ({ ...prev, rating: 0 }))}
                            className="ml-4 text-xs text-foreground2 hover:text-red-500 underline"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />
                  
                  {/* More Information */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-foreground1">Details & Special Information</h3>
                      <button
                        type="button"
                        onClick={addDynamicField}
                        className="flex items-center gap-2 px-4 py-2 bg-main/10 text-main rounded-xl font-bold hover:bg-main hover:text-white transition-all text-sm cursor-pointer"
                      >
                        <HiOutlinePlus /> Add Label
                      </button>
                    </div>

                    <div className="space-y-4">
                      {formData.moreInformation.map((item, index) => (
                        <motion.div 
                          layout
                          key={item.id} 
                          className="p-5 border border-border1 rounded-2xl bg-background2/50 relative group"
                        >
                          <button
                            type="button"
                            onClick={() => removeDynamicField(item.id)}
                            className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                          >
                            <HiOutlineTrash />
                          </button>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            {/* Icon Picker */}
                            <div className="md:col-span-1 flex flex-col items-center">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-2">Icon</label>
                              <div className="relative group/icon w-full">
                                <div className="w-12 h-12 flex items-center justify-center bg-background2 border border-border1 rounded-xl text-main text-2xl cursor-pointer hover:border-main transition-colors mx-auto">
                                  {resolveIcon(item.icon)}
                                </div>
                                <select
                                  value={item.icon}
                                  onChange={(e) => handleDynamicFieldChange(item.id, "icon", e.target.value)}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                >
                                  {hiIconNames.map(name => (
                                    <option key={name} value={name}>{name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Label */}
                            <div className="md:col-span-4">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Label Name</label>
                              <textarea
                                value={item.label}
                                onChange={(e) => handleDynamicFieldChange(item.id, "label", e.target.value)}
                                className={`${INPUT_STYLES} !py-2 resize-none`}
                                rows="1"
                                placeholder="e.g. Duration"
                              />
                            </div>

                            {/* Value */}
                            <div className="md:col-span-7">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Value / Description</label>
                              <textarea
                                value={item.value}
                                onChange={(e) => handleDynamicFieldChange(item.id, "value", e.target.value)}
                                className={`${INPUT_STYLES} !py-2 resize-none`}
                                rows="2"
                                placeholder="e.g. 3 Hours"
                              />
                            </div>
                          </div>
                        </motion.div>
                      ))}

                      {formData.moreInformation.length === 0 && (
                        <div className="py-10 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2">
                          <HiOutlineInformationCircle className="text-4xl mb-2 opacity-20" />
                          <p className="text-sm">No special details added yet.</p>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2 mt-8 py-6 border-t border-border1">
                      <label className={LABEL_STYLES}>Cancellation Policy</label>
                      <textarea
                        name="cancellation"
                        value={formData.cancellation}
                        onChange={handleChange}
                        rows="3"
                        className={`${INPUT_STYLES} resize-none`}
                        placeholder="e.g., Free up to 24h before your scheduled trip..."
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="mt-6 text-red-500 text-sm font-bold text-center bg-red-500/10 py-3 rounded-xl border border-red-500/20">
                    {error}
                  </p>
                )}

                <div className="mt-10 pt-6 border-t border-border1 flex gap-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-4 border border-border1 rounded-2xl text-foreground1 font-bold hover:bg-background2 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <HiOutlineSave className="text-xl" />
                    )}
                    {mode === "add" ? "Save Offer" : "Update Offer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default OfferModal;
