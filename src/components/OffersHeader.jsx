import { motion } from "framer-motion";
import {
  HiTag,
  HiOutlineArrowLeft,
  HiOutlinePlus,
  HiOutlineChevronRight,
} from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import AdminControls from "./admin/AdminControls";

const OffersHeader = ({
  title = "Special Offers",
  badgeText = "Exclusive Deals",
  description = "",
  showBackButton = false,
  showViewAll = false,
  onAddClick = null,
  onEditSection = null,
  onDeleteSection = null,
  isAdmin = false,
  className = "mb-12",
}) => {
  const navigate = useNavigate();

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-6 relative ${className}`}
    >
      {isAdmin && onEditSection && onDeleteSection && (
        <AdminControls
          onEdit={onEditSection}
          onDelete={onDeleteSection}
        />
      )}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="flex flex-col items-start"
      >
        {showBackButton && (
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-main font-bold mb-4 hover:gap-3 transition-all cursor-pointer group"
          >
            <HiOutlineArrowLeft /> Back to Home
          </button>
        )}

        {badgeText && (
          <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-main/10 rounded-full">
            {badgeText}
          </span>
        )}

        <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-4 flex items-center gap-3">
          <HiTag className="text-main shrink-0" />
          {title}
        </h2>

        <div className="w-24 h-1.5 bg-main rounded-full"></div>

        {description && (
          <p className="text-foreground2 text-lg mt-6 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </motion.div>

      <div className="flex items-center flex-wrap gap-4">
        {showViewAll && (
          <Link
            to="/offers"
            className="px-6 py-3 text-main font-bold whitespace-nowrap flex items-center gap-2 hover:gap-3 transition-all group"
          >
            View All
            <HiOutlineChevronRight className="text-xl transition-transform group-hover:translate-x-1" />
          </Link>
        )}

        {isAdmin && onAddClick && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onClick={onAddClick}
            className="px-8 py-4 bg-foreground1 text-background1 rounded-2xl font-black flex items-center gap-2 shadow-xl hover:bg-main hover:text-white transition-all group shrink-0"
          >
            <HiOutlinePlus className="text-xl group-hover:rotate-90 transition-transform" />
            Add Offer
          </motion.button>
        )}
      </div>
    </div>
  );
};

export default OffersHeader;
