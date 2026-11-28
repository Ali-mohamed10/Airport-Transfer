import { useState, useEffect, useRef } from "react";
import { 
  HiOutlineX, HiOutlineSave, HiOutlineCloudUpload, HiOutlineTrash,
  HiChevronLeft, HiChevronRight
} from "react-icons/hi";
import * as offersService from "../../services/offersService";
import * as meetAndGreetService from "../../services/meetAndGreetService";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import { resolveIcon } from "../../utils/iconResolver";
import { HiOutlinePlus, HiOutlineInformationCircle } from "react-icons/hi2";
import StarRatingSelector from "../StarRatingSelector";
import IconPickerModal from "./IconPickerModal";

const INPUT_STYLES = "w-full px-4 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors";
const LABEL_STYLES = "block text-sm font-bold text-foreground2 mb-2";

const EGYPTIAN_GOVERNORATES = [
  "Cairo", "Alexandria", "Giza", "Dakahlia", "Red Sea", "Beheira", "Fayoum", "Gharbiya", 
  "Ismailia", "Menofia", "Minya", "Qalyubia", "New Valley", "Sharqia", "Suez", "Aswan", 
  "Assiut", "Beni Suef", "Port Said", "Damietta", "South Sinai", "Kafr El Sheikh", 
  "Matrouh", "Luxor", "Qena", "North Sinai", "Sohag"
];

const OfferModal = ({ isOpen, onClose, initialData, onUpdate, mode = "view", collectionType = "offers" }) => {
  const activeService = collectionType === "meet-&-greet" ? meetAndGreetService : offersService;
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    oldPrice: "",
    governorate: "",
    moreInformation: [],
    cancellation: "",
    rating: 0,
    hoverTitle: "",
    hoverDescription: "",
    activitiesCount: "",
    reviewsCount: "",
    travelersCount: "",
    numericRating: "",
    activitiesLabel: "activities",
    reviewsLabel: "reviews",
    travelersLabel: "travelers",
    ratingLabel: "rating",
    customSections: [],
    descriptionTitle: "Description",
    moreInfoTitle: "More Information",
    cancellationTitle: "Free cancellation",
    hideDescription: false,
    hideMoreInfo: false,
    hideCancellation: false,
    showPricingTable: false,
    pricingTiers: [],
    blockedDates: [],
    extras: [],
    upgrades: [],
    keywords: "",
    showOnHome: false,
    allowWaitTime: false,
    pricePerHour: "",
    availableTimeFrom: "",
    availableTimeTo: "",
    allowedPickupGovernorates: [],
    hasDropoff: false,
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [error, setError] = useState("");
  const sliderRef = useRef(null);
  const fileInputRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [replaceImageIndex, setReplaceImageIndex] = useState(null);
  const [iconPickerTarget, setIconPickerTarget] = useState(null); // { id, type: 'moreInfo' | 'extra' }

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
          oldPrice: initialData.oldPrice || "",
          moreInformation: infos,
          cancellation: initialData.cancellation || initialData.moreInformation?.cancellation || "",
          governorate: initialData.governorate || "",
          rating: initialData.rating || 0,
          hoverTitle: initialData.hoverTitle || "",
          hoverDescription: initialData.hoverDescription || "",
          activitiesCount: initialData.activitiesCount || "",
          reviewsCount: initialData.reviewsCount || "",
          travelersCount: initialData.travelersCount || "",
          numericRating: initialData.numericRating || "",
          activitiesLabel: initialData.activitiesLabel || "activities",
          reviewsLabel: initialData.reviewsLabel || "reviews",
          travelersLabel: initialData.travelersLabel || "travelers",
          ratingLabel: initialData.ratingLabel || "rating",
          customSections: initialData.customSections || [],
          descriptionTitle: initialData.descriptionTitle || "Description",
          moreInfoTitle: initialData.moreInfoTitle || "More Information",
          cancellationTitle: initialData.cancellationTitle || "Free cancellation",
          hideDescription: !!initialData.hideDescription,
          hideMoreInfo: !!initialData.hideMoreInfo,
          hideCancellation: !!initialData.hideCancellation,
          showPricingTable: !!initialData.showPricingTable,
          pricingTiers: initialData.pricingTiers || [],
          blockedDates: initialData.blockedDates || [],
          availableDates: initialData.availableDates || [],
          extras: initialData.extras || [],
          upgrades: initialData.upgrades || [],
          keywords: initialData.keywords || "",
          showOnHome: !!initialData.showOnHome,
          allowWaitTime: !!initialData.allowWaitTime,
          pricePerHour: initialData.pricePerHour || "",
          availableTimeFrom: initialData.availableTimeFrom || "",
          availableTimeTo: initialData.availableTimeTo || "",
          allowedPickupGovernorates: initialData.allowedPickupGovernorates || [],
          hasDropoff: !!initialData.hasDropoff,
        });
        
        // Fetch images
        const fetchImages = async () => {
          setImagesLoading(true);
          try {
            const fetched = await activeService.getOfferImages(initialData.id);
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
          oldPrice: "",
          moreInformation: [],
          cancellation: "",
          governorate: "",
          rating: 0,
          hoverTitle: "",
          hoverDescription: "",
          activitiesCount: "",
          reviewsCount: "",
          travelersCount: "",
          numericRating: "",
          activitiesLabel: "activities",
          reviewsLabel: "reviews",
          travelersLabel: "travelers",
          ratingLabel: "rating",
          customSections: [],
          descriptionTitle: "Description",
          moreInfoTitle: "More Information",
          cancellationTitle: "Free cancellation",
          hideDescription: false,
          hideMoreInfo: false,
          hideCancellation: false,
          showPricingTable: false,
          pricingTiers: [],
          blockedDates: [],
          availableDates: [],
          extras: [],
          upgrades: [],
          keywords: "",
          showOnHome: false,
          allowWaitTime: false,
          pricePerHour: "",
          availableTimeFrom: "",
          availableTimeTo: "",
          allowedPickupGovernorates: [],
          hasDropoff: false,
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

  const addCustomSection = () => {
    const newSection = {
      id: "section_" + Date.now(),
      title: "",
      content: ""
    };
    setFormData((prev) => ({
      ...prev,
      customSections: [...(prev.customSections || []), newSection]
    }));
  };

  const removeCustomSection = (id) => {
    setFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections || []).filter((item) => item.id !== id)
    }));
  };

  const handleCustomSectionChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addPricingTier = () => {
    const newTier = {
      id: "tier_" + Date.now(),
      label: "",
      price: ""
    };
    setFormData((prev) => ({
      ...prev,
      pricingTiers: [...(prev.pricingTiers || []), newTier]
    }));
  };

  const removePricingTier = (id) => {
    setFormData((prev) => ({
      ...prev,
      pricingTiers: (prev.pricingTiers || []).filter((item) => item.id !== id)
    }));
  };

  const handlePricingTierChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      pricingTiers: (prev.pricingTiers || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addBlockedDate = () => {
    const newRange = {
      id: "blocked_" + Date.now(),
      from: "",
      to: ""
    };
    setFormData((prev) => ({
      ...prev,
      blockedDates: [...(prev.blockedDates || []), newRange]
    }));
  };

  const removeBlockedDate = (id) => {
    setFormData((prev) => ({
      ...prev,
      blockedDates: (prev.blockedDates || []).filter((item) => item.id !== id)
    }));
  };

  const handleBlockedDateChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      blockedDates: (prev.blockedDates || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addAvailableDate = () => {
    const newRange = {
      id: Date.now().toString(),
      from: "",
      to: "",
    };
    setFormData((prev) => ({
      ...prev,
      availableDates: [...(prev.availableDates || []), newRange]
    }));
  };

  const removeAvailableDate = (id) => {
    setFormData((prev) => ({
      ...prev,
      availableDates: (prev.availableDates || []).filter((item) => item.id !== id)
    }));
  };

  const handleAvailableDateChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      availableDates: (prev.availableDates || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };
  
  const addExtra = () => {
    const newExtra = {
      id: "extra_" + Date.now(),
      label: "",
      price: "",
      icon: "HiOutlinePlus"
    };
    setFormData((prev) => ({
      ...prev,
      extras: [...(prev.extras || []), newExtra]
    }));
  };

  const removeExtra = (id) => {
    setFormData((prev) => ({
      ...prev,
      extras: (prev.extras || []).filter((item) => item.id !== id)
    }));
  };

  const handleExtraChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      extras: (prev.extras || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addUpgrade = () => {
    const newUpgrade = {
      id: "upgrade_" + Date.now(),
      label: "",
      price: "",
      icon: "HiOutlinePlus"
    };
    setFormData((prev) => ({
      ...prev,
      upgrades: [...(prev.upgrades || []), newUpgrade]
    }));
  };

  const removeUpgrade = (id) => {
    setFormData((prev) => ({
      ...prev,
      upgrades: (prev.upgrades || []).filter((item) => item.id !== id)
    }));
  };

  const handleUpgradeChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      upgrades: (prev.upgrades || []).map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      )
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
        await activeService.updateOffer(initialData.id, dataToSave, images);
      } else {
        await activeService.addOffer(dataToSave, images);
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
    <>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div
            className="bg-background1 border border-border1 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-bottom-10 duration-500"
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

          {/* Icon Picker State */}
          <IconPickerModal 
            isOpen={!!iconPickerTarget}
            onClose={() => setIconPickerTarget(null)}
            onSelect={(iconName) => {
              if (iconPickerTarget.type === 'moreInfo') {
                handleDynamicFieldChange(iconPickerTarget.id, "icon", iconName);
              } else if (iconPickerTarget.type === 'extra') {
                handleExtraChange(iconPickerTarget.id, "icon", iconName);
              } else if (iconPickerTarget.type === 'upgrade') {
                handleUpgradeChange(iconPickerTarget.id, "icon", iconName);
              }
              setIconPickerTarget(null);
            }}
          />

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
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={LABEL_STYLES}>SEO Keywords (Optional)</label>
                      <input
                        type="text"
                        name="keywords"
                        value={formData.keywords}
                        onChange={handleChange}
                        className={INPUT_STYLES}
                        placeholder="e.g., airport transfer, Cairo taxi, luxury ride (comma separated)"
                      />
                      <p className="text-[10px] text-foreground2 mt-1 px-1 italic">
                        These keywords help search engines find this specific offer.
                      </p>
                    </div>

                    <div className="md:col-span-1">
                      <label className={LABEL_STYLES}>Original Price ($) (Optional)</label>
                      <input
                        type="number"
                        name="oldPrice"
                        value={formData.oldPrice || ""}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        className={INPUT_STYLES}
                        placeholder="Price before discount"
                      />
                    </div>

                    <div className="md:col-span-1">
                      <label className={LABEL_STYLES}>Discounted Price ($) *</label>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        className={INPUT_STYLES}
                        placeholder="Current price"
                        required
                      />
                    </div>

                    <div className="md:col-span-1">
                      <label className="flex items-center gap-4 cursor-pointer group bg-background2/50 p-4 rounded-2xl border border-border1 hover:border-main transition-all h-full">
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={formData.allowWaitTime}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                allowWaitTime: e.target.checked,
                              }))
                            }
                          />
                          <div
                            className={`block w-14 h-8 rounded-full transition-colors ${
                              formData.allowWaitTime ? "bg-main" : "bg-foreground2/20"
                            }`}
                          ></div>
                          <div
                            className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                              formData.allowWaitTime ? "translate-x-6" : ""
                            }`}
                          ></div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-foreground1 font-bold select-none">
                            Allow Wait (by hour)?
                          </span>
                          <span className="text-xs text-foreground2 select-none">
                            Enable waiting hours for this offer.
                          </span>
                        </div>
                      </label>
                    </div>

                    <div className="md:col-span-1">
                      <label className="flex items-center gap-4 cursor-pointer group bg-background2/50 p-4 rounded-2xl border border-border1 hover:border-main transition-all h-full">
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={formData.hasDropoff}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                hasDropoff: e.target.checked,
                              }))
                            }
                          />
                          <div
                            className={`block w-14 h-8 rounded-full transition-colors ${
                              formData.hasDropoff ? "bg-main" : "bg-foreground2/20"
                            }`}
                          ></div>
                          <div
                            className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                              formData.hasDropoff ? "translate-x-6" : ""
                            }`}
                          ></div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-foreground1 font-bold select-none">
                            Require Drop-off?
                          </span>
                          <span className="text-xs text-foreground2 select-none">
                            Enable drop-off location input for this offer.
                          </span>
                        </div>
                      </label>
                    </div>

                    {formData.allowWaitTime && (
                      <div className="md:col-span-1">
                        <label className={LABEL_STYLES}>Price Per Hour ($) *</label>
                        <input
                          type="number"
                          name="pricePerHour"
                          value={formData.pricePerHour}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          className={INPUT_STYLES}
                          placeholder="e.g., 20"
                          required={formData.allowWaitTime}
                        />
                      </div>
                    )}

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
                        <StarRatingSelector
                          value={formData.rating}
                          onChange={(val) => setFormData(prev => ({ ...prev, rating: val }))}
                          size="text-3xl"
                        />
                        {formData.rating > 0 && (
                          <button 
                            type="button" 
                            onClick={() => setFormData(prev => ({ ...prev, rating: 0 }))}
                            className="ml-4 text-xs text-foreground2 hover:text-red-500 underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-2 pt-2">
                      <label className={LABEL_STYLES}>
                        Allowed Pickup Governorates <span className="text-xs text-foreground2 font-normal">(Leave empty to allow all)</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-background2/50 p-4 rounded-xl border border-border1 max-h-48 overflow-y-auto">
                        {EGYPTIAN_GOVERNORATES.sort().map((gov) => {
                          const isSelected = (formData.allowedPickupGovernorates || []).includes(gov);
                          return (
                            <label key={gov} className="flex items-center gap-2 cursor-pointer group">
                              <div className="relative flex items-center justify-center w-5 h-5 border border-border1 rounded bg-background1 group-hover:border-main transition-colors">
                                <input
                                  type="checkbox"
                                  className="opacity-0 absolute inset-0 cursor-pointer"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    setFormData(prev => {
                                      const current = prev.allowedPickupGovernorates;
                                      if (e.target.checked) {
                                        return { ...prev, allowedPickupGovernorates: [...current, gov] };
                                      } else {
                                        return { ...prev, allowedPickupGovernorates: current.filter(g => g !== gov) };
                                      }
                                    });
                                  }}
                                />
                                {isSelected && <div className="w-3 h-3 bg-main rounded-sm"></div>}
                              </div>
                              <span className="text-sm text-foreground1 select-none">{gov}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="md:col-span-1">
                      <label className={LABEL_STYLES}>Available Time From (Optional)</label>
                      <input
                        type="time"
                        name="availableTimeFrom"
                        value={formData.availableTimeFrom || ""}
                        onChange={handleChange}
                        className={INPUT_STYLES}
                      />
                    </div>

                    <div className="md:col-span-1">
                      <label className={LABEL_STYLES}>Available Time To (Optional)</label>
                      <input
                        type="time"
                        name="availableTimeTo"
                        value={formData.availableTimeTo || ""}
                        onChange={handleChange}
                        className={INPUT_STYLES}
                      />
                    </div>

                    <div className="md:col-span-2 pt-4">
                      <label className="flex items-center gap-4 cursor-pointer group bg-background2/50 p-4 rounded-2xl border border-border1 hover:border-main transition-all">
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={formData.showOnHome}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                showOnHome: e.target.checked,
                              }))
                            }
                          />
                          <div
                            className={`block w-14 h-8 rounded-full transition-colors ${
                              formData.showOnHome ? "bg-main" : "bg-foreground2/20"
                            }`}
                          ></div>
                          <div
                            className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                              formData.showOnHome ? "translate-x-6" : ""
                            }`}
                          ></div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-foreground1 font-bold select-none">
                            Show on Home Page
                          </span>
                          <span className="text-xs text-foreground2 select-none">
                            Display this offer in the main carousel on the landing page (Recommended: 5 offers)
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <hr className="border-border1" />
                  
                  {/* Hover Statistics (New) */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-foreground1 flex items-center gap-2">
                      <HiOutlineInformationCircle className="text-main" />
                      Hover Overlay Statistics (Optional)
                    </h3>
                    <p className="text-xs text-foreground2 mb-4">
                      These values will appear on top of the image when users hover over the card.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="sm:col-span-2 md:col-span-4">
                        <label className={LABEL_STYLES}>Hover Overlay Title (e.g. Governorate Name)</label>
                        <input
                          type="text"
                          name="hoverTitle"
                          value={formData.hoverTitle}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="e.g. Cairo"
                        />
                      </div>
                      <div className="sm:col-span-2 md:col-span-4">
                        <label className={LABEL_STYLES}>Hover Overlay Description (Optional)</label>
                        <textarea
                          name="hoverDescription"
                          value={formData.hoverDescription}
                          onChange={handleChange}
                          className={`${INPUT_STYLES} resize-none`}
                          rows="2"
                          placeholder="Short tagline or summary for the hover overlay"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Activities Count</label>
                        <input
                          type="text"
                          name="activitiesCount"
                          value={formData.activitiesCount}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="e.g. 36"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Reviews Count</label>
                        <input
                          type="text"
                          name="reviewsCount"
                          value={formData.reviewsCount}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="e.g. 9,130"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Travelers Count</label>
                        <input
                          type="text"
                          name="travelersCount"
                          value={formData.travelersCount}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="e.g. 111,447"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Numeric Rating</label>
                        <input
                          type="text"
                          name="numericRating"
                          value={formData.numericRating}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="e.g. 8.30 / 10"
                        />
                      </div>
                      
                      {/* Label Customization */}
                      <div>
                        <label className={LABEL_STYLES}>Activities Label</label>
                        <input
                          type="text"
                          name="activitiesLabel"
                          value={formData.activitiesLabel}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="activities"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Reviews Label</label>
                        <input
                          type="text"
                          name="reviewsLabel"
                          value={formData.reviewsLabel}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="reviews"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Travelers Label</label>
                        <input
                          type="text"
                          name="travelersLabel"
                          value={formData.travelersLabel}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="travelers"
                        />
                      </div>
                      <div>
                        <label className={LABEL_STYLES}>Rating Label</label>
                        <input
                          type="text"
                          name="ratingLabel"
                          value={formData.ratingLabel}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="rating"
                        />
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
                      {formData.moreInformation.map((item) => (
                        <div 
                          key={item.id} 
                          className="p-5 border border-border1 rounded-2xl bg-background2/50 relative group animate-in fade-in slide-in-from-top-2 duration-300"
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
                                <div 
                                  onClick={() => setIconPickerTarget({ id: item.id, type: 'moreInfo' })}
                                  className="w-12 h-12 flex items-center justify-center bg-background2 border border-border1 rounded-xl text-main text-2xl cursor-pointer hover:border-main transition-colors mx-auto"
                                >
                                  {resolveIcon(item.icon)}
                                </div>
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
                        </div>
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

                  <hr className="border-border1" />

                  {/* Section Settings */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-foreground1">Section Customization</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Description Section Settings */}
                      <div className="p-4 border border-border1 rounded-2xl bg-background2/30 space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase text-foreground2">Description Section</label>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={!formData.hideDescription} 
                              onChange={(e) => setFormData(prev => ({ ...prev, hideDescription: !e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
                            <span className="ms-3 text-xs font-bold text-foreground1">{formData.hideDescription ? 'Hidden' : 'Visible'}</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          name="descriptionTitle"
                          value={formData.descriptionTitle}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="Section Title"
                        />
                      </div>

                      {/* More Info Section Settings */}
                      <div className="p-4 border border-border1 rounded-2xl bg-background2/30 space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase text-foreground2">More Info Section</label>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={!formData.hideMoreInfo} 
                              onChange={(e) => setFormData(prev => ({ ...prev, hideMoreInfo: !e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
                            <span className="ms-3 text-xs font-bold text-foreground1">{formData.hideMoreInfo ? 'Hidden' : 'Visible'}</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          name="moreInfoTitle"
                          value={formData.moreInfoTitle}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="Section Title"
                        />
                      </div>

                      {/* Cancellation Section Settings */}
                      <div className="p-4 border border-border1 rounded-2xl bg-background2/30 space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase text-foreground2">Cancellation Section</label>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={!formData.hideCancellation} 
                              onChange={(e) => setFormData(prev => ({ ...prev, hideCancellation: !e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
                            <span className="ms-3 text-xs font-bold text-foreground1">{formData.hideCancellation ? 'Hidden' : 'Visible'}</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          name="cancellationTitle"
                          value={formData.cancellationTitle}
                          onChange={handleChange}
                          className={INPUT_STYLES}
                          placeholder="Section Title"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />

                  {/* Pricing Table Settings */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground1">Dynamic Pricing Table</h3>
                        <p className="text-xs text-foreground2">Display a table of prices based on number of persons.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={formData.showPricingTable} 
                          onChange={(e) => setFormData(prev => ({ ...prev, showPricingTable: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
                        <span className="ms-3 text-xs font-bold text-foreground1">{formData.showPricingTable ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </div>

                    {formData.showPricingTable && (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={addPricingTier}
                            className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all text-sm cursor-pointer shadow-lg shadow-main/20"
                          >
                            <HiOutlinePlus /> Add Price Tier
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {(formData.pricingTiers || []).map((tier) => (
                            <div 
                              key={tier.id} 
                              className="p-4 border border-border1 rounded-2xl bg-background2/50 relative group flex gap-4 items-end"
                            >
                              <button
                                type="button"
                                onClick={() => removePricingTier(tier.id)}
                                className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                              >
                                <HiOutlineTrash className="text-xs" />
                              </button>

                              <div className="flex-1">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">Label (e.g. 2-4 Persons)</label>
                                <input
                                  type="text"
                                  value={tier.label}
                                  onChange={(e) => handlePricingTierChange(tier.id, "label", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="2-4 Persons"
                                />
                              </div>
                              <div className="w-32">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">Price ($)</label>
                                <input
                                  type="text"
                                  value={tier.price}
                                  onChange={(e) => handlePricingTierChange(tier.id, "price", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="450"
                                />
                              </div>
                            </div>
                          ))}

                          {(formData.pricingTiers || []).length === 0 && (
                            <div className="md:col-span-2 py-8 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2 bg-background2/30">
                              <p className="text-sm font-medium">Add at least one tier to show the table.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <hr className="border-border1" />

                  {/* Extras / Add-ons Settings */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground1">Offer Extras (Add-ons)</h3>
                        <p className="text-xs text-foreground2">Add optional items users can book with this offer.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addExtra}
                        className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all text-sm cursor-pointer shadow-lg shadow-main/20"
                      >
                        <HiOutlinePlus /> Add Extra
                      </button>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 gap-4">
                        {(formData.extras || []).map((extra) => (
                          <div 
                            key={extra.id} 
                            className="p-5 border border-border1 rounded-2xl bg-background2/50 relative group animate-in fade-in slide-in-from-top-2 duration-300"
                          >
                            <button
                              type="button"
                              onClick={() => removeExtra(extra.id)}
                              className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                            >
                              <HiOutlineTrash />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                              {/* Icon Picker */}
                              <div className="md:col-span-1 flex flex-col items-center">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2">Icon</label>
                                <div 
                                  onClick={() => setIconPickerTarget({ id: extra.id, type: 'extra' })}
                                  className="w-12 h-12 flex items-center justify-center bg-background2 border border-border1 rounded-xl text-main text-2xl cursor-pointer hover:border-main transition-colors mx-auto"
                                >
                                  {resolveIcon(extra.icon)}
                                </div>
                              </div>

                              {/* Label */}
                              <div className="md:col-span-8">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Item Name</label>
                                <input
                                  type="text"
                                  value={extra.label}
                                  onChange={(e) => handleExtraChange(extra.id, "label", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="e.g. Lunch Package"
                                />
                              </div>

                              {/* Price */}
                              <div className="md:col-span-3">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Price ($)</label>
                                <input
                                  type="text"
                                  value={extra.price}
                                  onChange={(e) => handleExtraChange(extra.id, "price", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="e.g. 15"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        {(formData.extras || []).length === 0 && (
                          <div className="py-8 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2 bg-background2/30">
                            <p className="text-sm font-medium">No extras added yet.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />

                  {/* Upgrades Settings */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground1">Meals & Shows Upgrades</h3>
                        <p className="text-xs text-foreground2">Add special upgrades like lunches, dinners, or shows.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addUpgrade}
                        className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all text-sm cursor-pointer shadow-lg shadow-main/20"
                      >
                        <HiOutlinePlus /> Add Upgrade
                      </button>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 gap-4">
                        {(formData.upgrades || []).map((upgrade) => (
                          <div 
                            key={upgrade.id} 
                            className="p-5 border border-border1 rounded-2xl bg-background2/50 relative group animate-in fade-in slide-in-from-top-2 duration-300"
                          >
                            <button
                              type="button"
                              onClick={() => removeUpgrade(upgrade.id)}
                              className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                            >
                              <HiOutlineTrash />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                              {/* Icon Picker */}
                              <div className="md:col-span-1 flex flex-col items-center">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2">Icon</label>
                                <div 
                                  onClick={() => setIconPickerTarget({ id: upgrade.id, type: 'upgrade' })}
                                  className="w-12 h-12 flex items-center justify-center bg-background2 border border-border1 rounded-xl text-main text-2xl cursor-pointer hover:border-main transition-colors mx-auto"
                                >
                                  {resolveIcon(upgrade.icon)}
                                </div>
                              </div>

                              {/* Label */}
                              <div className="md:col-span-8">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Upgrade Name</label>
                                <input
                                  type="text"
                                  value={upgrade.label}
                                  onChange={(e) => handleUpgradeChange(upgrade.id, "label", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="e.g. Standard Lunch"
                                />
                              </div>

                              {/* Price */}
                              <div className="md:col-span-3">
                                <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Price ($)</label>
                                <input
                                  type="text"
                                  value={upgrade.price}
                                  onChange={(e) => handleUpgradeChange(upgrade.id, "price", e.target.value)}
                                  className={`${INPUT_STYLES} !py-2`}
                                  placeholder="e.g. 20"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        {(formData.upgrades || []).length === 0 && (
                          <div className="py-8 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2 bg-background2/30">
                            <p className="text-sm font-medium">No upgrades added yet.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />

                  {/* Blocked Dates Settings */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground1">Blocked Dates</h3>
                        <p className="text-xs text-foreground2">Disable booking for specific date ranges.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addBlockedDate}
                        className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all text-sm cursor-pointer shadow-lg shadow-main/20"
                      >
                        <HiOutlinePlus /> Add Date Range
                      </button>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 gap-4">
                        {(formData.blockedDates || []).map((range) => (
                          <div 
                            key={range.id} 
                            className="p-4 border border-border1 rounded-2xl bg-background2/50 relative group flex gap-4 items-end"
                          >
                            <button
                              type="button"
                              onClick={() => removeBlockedDate(range.id)}
                              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                            >
                              <HiOutlineTrash className="text-xs" />
                            </button>

                            <div className="flex-1">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">From</label>
                              <input
                                type="date"
                                value={range.from}
                                onChange={(e) => handleBlockedDateChange(range.id, "from", e.target.value)}
                                className={`${INPUT_STYLES} !py-2`}
                              />
                            </div>
                            <div className="flex-1">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">To</label>
                              <input
                                type="date"
                                value={range.to}
                                min={range.from}
                                onChange={(e) => handleBlockedDateChange(range.id, "to", e.target.value)}
                                className={`${INPUT_STYLES} !py-2`}
                              />
                            </div>
                          </div>
                        ))}

                        {(formData.blockedDates || []).length === 0 && (
                          <div className="py-8 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2 bg-background2/30">
                            <p className="text-sm font-medium">No dates are blocked. Offer is available every day.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />

                  {/* Available Dates Settings */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground1">Available Dates</h3>
                        <p className="text-xs text-foreground2">Restrict booking to specific date ranges only.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addAvailableDate}
                        className="flex items-center gap-2 px-4 py-2 border-main border text-main rounded-xl font-bold hover:bg-main/10 transition-all text-sm cursor-pointer"
                      >
                        <HiOutlinePlus /> Add Date Range
                      </button>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 gap-4">
                        {(formData.availableDates || []).map((range) => (
                          <div 
                            key={range.id} 
                            className="p-4 border border-main/30 rounded-2xl bg-main/5 relative group flex gap-4 items-end"
                          >
                            <button
                              type="button"
                              onClick={() => removeAvailableDate(range.id)}
                              className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                            >
                              <HiOutlineTrash className="text-xs" />
                            </button>

                            <div className="flex-1">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">From</label>
                              <input
                                type="date"
                                value={range.from}
                                onChange={(e) => handleAvailableDateChange(range.id, "from", e.target.value)}
                                className={`${INPUT_STYLES} !py-2 !border-main/20`}
                              />
                            </div>
                            <div className="flex-1">
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-1 block">To</label>
                              <input
                                type="date"
                                value={range.to}
                                min={range.from}
                                onChange={(e) => handleAvailableDateChange(range.id, "to", e.target.value)}
                                className={`${INPUT_STYLES} !py-2 !border-main/20`}
                              />
                            </div>
                          </div>
                        ))}

                        {(formData.availableDates || []).length === 0 && (
                          <div className="py-8 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2 bg-background2/30">
                            <p className="text-sm font-medium">All dates are available by default. Add specific dates to restrict availability.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border1" />

                  {/* Custom Sections */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-foreground1">Custom Content Sections</h3>
                      <button
                        type="button"
                        onClick={addCustomSection}
                        className="flex items-center gap-2 px-4 py-2 bg-main/10 text-main rounded-xl font-bold hover:bg-main hover:text-white transition-all text-sm cursor-pointer"
                      >
                        <HiOutlinePlus /> Add Section
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(formData.customSections || []).map((section) => (
                        <div 
                          key={section.id} 
                          className="p-5 border border-border1 rounded-2xl bg-background2/50 relative group animate-in fade-in slide-in-from-top-2 duration-300"
                        >
                          <button
                            type="button"
                            onClick={() => removeCustomSection(section.id)}
                            className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-red-500 text-white rounded-full shadow-lg transition-opacity cursor-pointer z-10"
                          >
                            <HiOutlineTrash />
                          </button>

                          <div className="space-y-4">
                            <div>
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Section Title</label>
                              <input
                                type="text"
                                value={section.title}
                                onChange={(e) => handleCustomSectionChange(section.id, "title", e.target.value)}
                                className={INPUT_STYLES}
                                placeholder="e.g. Activity Details"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase font-bold text-foreground2 mb-2 block">Section Content</label>
                              <textarea
                                value={section.content}
                                onChange={(e) => handleCustomSectionChange(section.id, "content", e.target.value)}
                                className={`${INPUT_STYLES} resize-none`}
                                rows="4"
                                placeholder="Detailed information for this section..."
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      {(formData.customSections || []).length === 0 && (
                        <div className="py-10 border-2 border-dashed border-border1 rounded-2xl flex flex-col items-center justify-center text-foreground2">
                          <HiOutlineInformationCircle className="text-4xl mb-2 opacity-20" />
                          <p className="text-sm">No custom sections added yet.</p>
                        </div>
                      )}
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
          </div>
        </div>
      )}
    </>
  );
};

export default OfferModal;
