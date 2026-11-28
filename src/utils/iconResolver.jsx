import * as LuIcons from "react-icons/lu";
import * as FaIcons from "react-icons/fa6";
import * as HiIcons from "react-icons/hi2";

export const resolveIcon = (iconName) => {
  // Try Lucide first, then Font Awesome 6, then Heroicons 2
  const IconComponent = LuIcons[iconName] || FaIcons[iconName] || HiIcons[iconName];
  
  if (!IconComponent) {
    // Fallback if icon not found
    return <HiIcons.HiQuestionMarkCircle />;
  }
  return <IconComponent />;
};

export const luIconNames = Object.keys(LuIcons).filter(name => name.startsWith("Lu"));
export const faIconNames = Object.keys(FaIcons).filter(name => name.startsWith("Fa"));
export const hiIconNames = Object.keys(HiIcons).filter(name => name.startsWith("Hi"));
