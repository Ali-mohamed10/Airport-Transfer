import React from "react";
import { VscAccount } from "react-icons/vsc";

const PeopleSelector = ({
  label,
  value,
  onChange,
  min = 1,
  max = 50,
  required = false,
}) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-foreground1 font-semibold text-sm px-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl">
          <VscAccount />
        </div>
        <select
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full bg-background2 border border-border1 text-foreground1 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M5%207.5L10%2012.5L15%207.5%22%20stroke%3D%22%2399a1af%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] bg-size-[20px] bg-position-[right_1rem_center] bg-no-repeat"
          required={required}
        >
          {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(
            (num) => (
              <option key={num} value={num}>
                {num} {num === 1 ? "Person" : "People"}
              </option>
            ),
          )}
        </select>
      </div>
    </div>
  );
};

export default React.memo(PeopleSelector);
