import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { resolveIcon, hiIconNames, luIconNames, faIconNames } from "../../utils/iconResolver";

const allIcons = [...luIconNames, ...faIconNames, ...hiIconNames];

const IconPickerModal = ({ isOpen, onClose, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredIcons = allIcons.filter(name => 
    name.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 100); // Limit to top 100 for performance

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative bg-background1 border border-border1 rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
          >
            <div className="p-8 border-b border-border1">
              <h3 className="text-2xl font-black text-foreground1 mb-4 text-center">Select Icon</h3>
              <input
                type="text"
                placeholder="Search icons (e.g. car, seat, bag)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-background2 text-foreground1 px-6 py-4 rounded-2xl outline-none focus:ring-2 ring-main transition-all"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
              {filteredIcons.map((name) => (
                <button
                  key={name}
                  onClick={() => onSelect(name)}
                  className="flex flex-col items-center justify-center p-3 hover:bg-main hover:text-white rounded-2xl transition-all gap-2 group cursor-pointer border border-transparent hover:border-main/20"
                  title={name}
                >
                  <div className="text-2xl">
                    {resolveIcon(name)}
                  </div>
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-border1 text-center bg-background2">
              <button onClick={onClose} className="px-8 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default IconPickerModal;
