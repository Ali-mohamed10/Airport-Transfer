import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import logoFallback from "../assets/imgs/hero/logo.webp";
import logoDarkFallback from "../assets/imgs/hero/logo-darkMode.webp";
import { HashLink as Link } from "react-router-hash-link";
import { getLogoData } from "../services/logoService";
import { useAuth } from "../context/AuthContext";
import AdminControls from "./admin/AdminControls";
import LogoEditModal from "./admin/LogoEditModal";

export default function Logo({ 
  textColor = "text-foreground1", 
  variant, 
  showAdminControls = false 
}) {
  const { resolvedTheme } = useTheme();
  const { isAdmin } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [logoData, setLogoData] = useState({ 
    text: "V E G Y P T", 
    image: null, 
    imageDark: null 
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchLogoData = async () => {
    const data = await getLogoData();
    setLogoData(data);
  };

  useEffect(() => {
    setMounted(true);
    fetchLogoData();
  }, []);

  const isDarkMode = variant === "dark" || (mounted && resolvedTheme === "dark");
  const currentLogo = isDarkMode 
    ? (logoData.imageDark || logoData.image || logoDarkFallback) 
    : (logoData.image || logoFallback);

  return (
    <div className="relative group/logo">
      {isAdmin && showAdminControls && (
        <div className="absolute top-4 left-20">
          <AdminControls 
            onEdit={() => setIsEditModalOpen(true)} 
          />
        </div>
      )}

      <Link to="/#home" smooth className="flex items-center gap-2">
        <img 
          src={currentLogo} 
          alt="Logo" 
          className="w-8 h-8" 
        />
        <h1
          className={`logo text-2xl font-bold ${textColor} tracking-tight uppercase`}
        >
          {logoData.text}
        </h1>
      </Link>

      {isAdmin && (
        <LogoEditModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={logoData}
          onUpdate={fetchLogoData}
        />
      )}
    </div>
  );
}
