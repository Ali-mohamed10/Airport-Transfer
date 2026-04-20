import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import {
  HiSun,
  HiMoon,
  HiBars3,
  HiXMark,
  HiHome,
  HiLightBulb,
  HiShieldCheck,
  HiChatBubbleLeftRight,
  HiInformationCircle,
  HiSquares2X2,
} from "react-icons/hi2";
import { VscAccount, VscSignOut, VscSignIn } from "react-icons/vsc";
import Logo from "../components/Logo";
import { HashLink as Link } from "react-router-hash-link";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getNavLinks } from "../services/navService";
import { resolveIcon } from "../utils/iconResolver";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  
  const { currentUser, userProfile, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Ref for mobile menu to handle click outside
  const mobileMenuRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Navigation links data
  const [navLinks, setNavLinks] = useState([
    { id: "home", name: "Home", href: "/", icon: "HiHome" },
    { id: "why-choose-us", name: "Why choose us", href: "/#why-choose-us", icon: "HiShieldCheck" },
    { id: "about", name: "About Us", href: "/#about", icon: "HiInformationCircle" },
    { id: "contact", name: "Contact Us", href: "/#contact", icon: "HiChatBubbleLeftRight" },
  ]);

  useEffect(() => {
    getNavLinks()
      .then(links => setNavLinks(links))
      .catch(err => console.error("Nav Links Fetch Error:", err));
  }, []);

  // Filter links for display (merging with Dashboard if admin)
  const displayLinks = [
    ...navLinks.map(link => ({
      ...link,
      resolvedIcon: resolveIcon(link.icon)
    })),
    ...(isAdmin ? [{ name: "Dashboard", href: "/admin/dashboard", resolvedIcon: <HiSquares2X2 /> }] : []),
  ];

  /**
   * Toggle mobile menu
   */
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  /**
   * Close mobile menu
   */
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  /**
   * Handle click outside to close mobile menu
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isMobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(event.target)
      ) {
        closeMobileMenu();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  /**
   * Close mobile menu when resizing from mobile to desktop
   */
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileMenuOpen) {
        closeMobileMenu();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileMenuOpen]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    try {
      await logout();
      closeMobileMenu();
      navigate("/");
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-background1 shadow-md shadow-shadow transition-colors duration-300">
      <div className="px-4 md:px-10">
        <div className="flex items-center justify-between h-16">
          {/* Left Side: Logo/Site Name */}
          <Logo showAdminControls={true} />

          {/* Right Side: Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:space-x-3 text-sm">
            {/* Navigation Links */}
            {displayLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                smooth
                className="flex items-center gap-1.5 text-text1 hover:text-main font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 focus:ring-offset-background1 rounded px-2 py-1"
                aria-label={`Navigate to ${link.name}`}
              >
                <span className="text-lg opacity-70 group-hover:opacity-100 transition-opacity">
                  {link.resolvedIcon}
                </span>
                {link.name}
              </Link>
            ))}

            <div className="h-6 w-px bg-border1 mx-2"></div>

            {/* Auth Buttons */}
            {currentUser ? (
              <div className="flex items-center gap-3 ml-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 group focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-border1 group-hover:border-main transition-colors flex items-center justify-center bg-background2">
                    {userProfile?.profileImageBase64 ? (
                      <img src={userProfile.profileImageBase64} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <VscAccount className="text-xl text-foreground2 group-hover:text-main" />
                    )}
                  </div>
                  <span className="text-text1 font-bold group-hover:text-main transition-colors truncate max-w-[100px]">
                    {userProfile?.firstName || "Profile"}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-text1 hover:bg-red-500/10 hover:text-red-500 font-bold transition-colors duration-200 focus:outline-none"
                >
                  <VscSignOut className="text-lg" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 ml-2">
                <Link
                  to="/signin"
                  className="flex items-center gap-1.5 text-text1 hover:text-main font-bold transition-colors duration-200"
                >
                  <VscSignIn className="text-lg" />
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 bg-main text-white font-bold rounded-lg hover:bg-main/90 transition-colors duration-200 shadow-sm shadow-main/20"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 ml-2 rounded-lg bg-main/20 text-text1 hover:bg-box transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 focus:ring-offset-background1"
              aria-label={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
            >
              {theme === "dark" ? (
                <HiSun className="h-5 w-5" />
              ) : (
                <HiMoon className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Mobile: Hamburger Menu Button */}
          <div className="lg:hidden flex items-center space-x-4">
            {/* Theme Toggle Button (Mobile) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-background2 text-text1 hover:bg-box transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 focus:ring-offset-background1"
              aria-label={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
            >
              {theme === "dark" ? (
                <HiSun className="h-5 w-5" />
              ) : (
                <HiMoon className="h-5 w-5" />
              )}
            </button>

            {/* Hamburger Button */}
            <button
              ref={hamburgerRef}
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg bg-background2 text-text1 hover:bg-main/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 focus:ring-offset-background1"
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <HiXMark className="h-6 w-6" />
              ) : (
                <HiBars3 className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden overflow-y-auto transition-all duration-300 ease-in-out scrollbar-hide ${
          isMobileMenuOpen ? "max-h-[70vh] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pt-2 pb-4 space-y-2 bg-background2 shadow-inner">
          {displayLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              smooth
              onClick={closeMobileMenu}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-text1 hover:bg-box hover:text-main font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 focus:ring-offset-background2"
              aria-label={`Navigate to ${link.name}`}
            >
              <span className="text-xl text-main/70">{link.resolvedIcon}</span>
              {link.name}
            </Link>
          ))}
          
          <div className="h-px w-full bg-border1 my-2"></div>
          
          {/* Mobile Auth Buttons */}
          {currentUser ? (
            <div className="flex justify-between gap-2">
              <Link
                to="/profile"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-text1 hover:bg-box hover:text-main font-medium transition-all duration-200"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden border flex justify-center items-center">
                   {userProfile?.profileImageBase64 ? (
                      <img src={userProfile.profileImageBase64} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <VscAccount className="text-lg text-foreground2" />
                    )}
                </div>
                {userProfile?.fullName || "My Profile"}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-500/10 font-medium transition-all duration-200"
              >
                <span className="text-xl"><VscSignOut /></span>
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex justify-between gap-2">
              <Link
                to="/signin"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-text1 hover:bg-box hover:text-main font-medium transition-all duration-200"
              >
                <span className="text-xl"><VscSignIn /></span>
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={closeMobileMenu}
                className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-main text-white font-bold transition-all duration-200"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
