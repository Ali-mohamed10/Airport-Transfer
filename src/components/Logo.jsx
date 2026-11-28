import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import logoFallback from "../assets/imgs/hero/logo.webp";
import logoDarkFallback from "../assets/imgs/hero/logo-darkMode.webp";
import { HashLink as Link } from "react-router-hash-link";
import { useAuth } from "../context/AuthContext";
import { useFirestore } from "../context/FirestoreContext";
import AdminControls from "./admin/AdminControls";
import LogoEditModal from "./admin/LogoEditModal";
import { scrollWithOffset } from "../utils/scrollUtils";

export default function Logo({ 
  textColor = "text-foreground1", 
  variant, 
  showAdminControls = false 
}) {
  const { resolvedTheme } = useTheme();
  const { isAdmin, isEditor } = useAuth();
  const { logoData } = useFirestore();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isDarkMode = variant === "dark" || (mounted && resolvedTheme === "dark");
  const currentLogo = isDarkMode 
    ? (logoData.imageDark || logoData.image || logoDarkFallback) 
    : (logoData.image || logoFallback);

  return (
    <div className="relative group/logo">
      {(isAdmin || isEditor) && showAdminControls && (
        <div className="absolute top-4 left-20">
          <AdminControls 
            onEdit={() => setIsEditModalOpen(true)} 
          />
        </div>
      )}

      <Link to="/#home" scroll={scrollWithOffset} className="flex items-center gap-2">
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

      {(isAdmin || isEditor) && (
        <LogoEditModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={logoData}
          onUpdate={() => {}} // Snapshot handles updates
        />
      )}
    </div>
  );
}
