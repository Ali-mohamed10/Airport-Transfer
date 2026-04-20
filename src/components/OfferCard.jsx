import { useNavigate } from "react-router-dom";
import { HiOutlinePencilAlt, HiOutlineTrash } from "react-icons/hi";

const OfferCard = ({
  id,
  title,
  description,
  price,
  image,
  rating,
  isAdmin,
  onEdit,
  onDelete,
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/offer/${id}`);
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
              className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground2">
              No Image
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex justify-between items-start gap-2 mb-1">
            <h3 className="text-lg font-semibold text-foreground1 line-clamp-1 group-hover/card:text-main transition-colors">
              {title}
            </h3>
          </div>

          {rating > 0 && (
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-sm ${i < rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                >
                  ★
                </span>
              ))}
            </div>
          )}

          <p className="text-foreground2 text-sm line-clamp-2 mb-2 leading-relaxed">
            {description}
          </p>
          {price && (
            <span className="text-xl font-semibold text-green-600">
              <span className="text-sm">$ </span>
              {price}
            </span>
          )}
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="absolute top-4 right-4 flex flex-col gap-2 -translate-y-2 group-hover/card:translate-y-0 duration-300 z-10">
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
