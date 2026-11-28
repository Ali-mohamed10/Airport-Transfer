import { useNavigate } from "react-router-dom";
import { HiOutlinePencilAlt, HiOutlineTrash } from "react-icons/hi";
import StarRatingSelector from "./StarRatingSelector";

const OfferCard = ({
  id,
  title,
  description,
  price,
  oldPrice,
  image,
  rating,
  hoverTitle,
  hoverDescription,
  activitiesCount,
  reviewsCount,
  travelersCount,
  numericRating,
  activitiesLabel = "activities",
  reviewsLabel = "reviews",
  travelersLabel = "travelers",
  ratingLabel = "rating",
  isAdmin,
  onEdit,
  onDelete,
  linkPrefix = "offer",
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/${linkPrefix}/${id}`);
  };

  return (
    <div className="px-3 shrink-0">
      <div 
        onClick={handleCardClick}
        className="w-[300px] md:w-[350px] bg-background1 border border-border1 rounded-4xl overflow-hidden shadow-md hover:shadow-lg shadow-shadow transition-all duration-500 group/card relative cursor-pointer"
      >
        {/* Image Wrapper */}
        <div className="h-55 relative overflow-hidden bg-background2">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full group-hover/card:scale-110 transition-transform duration-700"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground2">
              No Image
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
          
          {/* Statistics Hover Overlay */}
          <div className="absolute inset-0 bg-main/80 text-white p-6 py-4 flex flex-col justify-between opacity-0 group-hover/card:opacity-100 transition-all duration-500 transform translate-y-4 group-hover/card:translate-y-0 z-20">
            <div>
              <h3 className="text-xl font-bold tracking-tight">{hoverTitle || title}</h3>
              {hoverDescription && (
                <p className="opacity-90 line-clamp-2 mt-1 leading-tight font-medium">
                  {hoverDescription}
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-y-6">
              <div className="flex flex-col">
                <span className="text-2xl font-bold">{activitiesCount || "0"}</span>
                <span className="text-[10px] uppercase font-bold opacity-80">{activitiesLabel}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold">{reviewsCount || "0"}</span>
                <span className="text-[10px] uppercase font-bold opacity-80">{reviewsLabel}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold">{travelersCount || "0"}</span>
                <span className="text-[10px] uppercase font-bold opacity-80">{travelersLabel}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold">{numericRating || "0.0"}</span>
                <span className="text-[10px] uppercase font-bold opacity-80">{ratingLabel}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex justify-between items-start gap-2 mb-1">
            <h3 className="text-lg font-semibold text-foreground1 line-clamp-1 group-hover/card:text-main transition-colors">
              {title}
            </h3>
          </div>

          {rating > 0 && (
            <div className="mb-2">
              <StarRatingSelector value={rating} readOnly size="text-sm" />
            </div>
          )}

          <p className="text-foreground2 text-sm line-clamp-2 mb-2 leading-relaxed">
            {description}
          </p>
          <div className="flex items-center justify-between gap-3">
            {price && (
              <span className="text-2xl font-semibold text-green-600">
                <span className="text-[15px]">US$ </span>
                {price}
              </span>
            )}
            {oldPrice && (
              <span className="text-2xl text-black/50 dark:text-white/70 line-through decoration-red-500 decoration-2">
                ${oldPrice}
              </span>
            )}
          </div>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="absolute z-1000 top-4 right-4 flex flex-col gap-2 -translate-y-2 group-hover/card:translate-y-0 duration-300 z-10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-2 bg-white/90 dark:bg-black/80 rounded-xl text-blue-500 hover:bg-blue-500 hover:text-white transition-all shadow-lg backdrop-blur-sm cursor-pointer"
              title="Edit Offer"
            >
              <HiOutlinePencilAlt className="text-xl" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-2 bg-white/90 dark:bg-black/80 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg backdrop-blur-sm cursor-pointer"
              title="Delete Offer"
            >
              <HiOutlineTrash className="text-xl" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OfferCard;