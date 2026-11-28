import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";

const AdminControls = ({ onEdit, onDelete }) => {
  return (
    <div className="absolute top-4 right-4 z-50 flex gap-2">
      <button
        onClick={onEdit}
        className="p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all cursor-pointer group flex items-center gap-2"
        title="Edit this section"
      >
        <HiOutlinePencil className="text-xl" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-sm font-bold">
          Edit
        </span>
      </button>
      {onDelete && (
        <button
          onClick={onDelete}
          className="p-3 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-all cursor-pointer group flex items-center gap-2"
          title="Delete this section"
        >
          <HiOutlineTrash className="text-xl" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-sm font-bold">
            Delete
          </span>
        </button>
      )}
    </div>
  );
};

export default AdminControls;
