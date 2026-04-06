import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMenu } from "@/contexts/MenuContext";
import { useResearch } from "@/contexts/ResearchContext";
import GlobalAudioControl from "./GlobalAudioControl";

const navLinks = [
  { href: "/context", label: "Context" },
  { href: "/participatory-storytelling", label: "Participatory Storytelling" },
  { href: "/action-research", label: "Action Research" },
  { href: "/about", label: "Lead Researcher" },
  { href: "/artistic-tools", label: "Artistic Tools" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, toggleSidebar, toggleMenu, openSidebar } = useMenu();
  const { clearSelection } = useResearch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHomeClick = () => {
    clearSelection();
  };

  const isHomePage = location.pathname === "/";

  const openResearchMenu = () => {
    clearSelection();
    if (isHomePage) {
      toggleSidebar();
      return;
    }
    navigate("/");
    setTimeout(() => openSidebar(), 60);
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/50"
    >
      <nav className="container mx-auto px-6 h-16 flex items-center gap-6">
        {/* Left cluster: Menu + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={openResearchMenu}
            className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Toggle topics menu"
            aria-expanded={isSidebarOpen}
            aria-controls="topics-sidebar"
          >
            <PanelLeft className={cn(
              "w-5 h-5 transition-transform duration-200",
              !isSidebarOpen && isHomePage && "rotate-180"
            )} />
            <span className="text-sm font-medium">Menu</span>
          </button>

          {/* Logo */}
          <Link 
            to="/" 
            onClick={handleHomeClick}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <span className="text-primary font-display text-xl">DR</span>
            </div>
            <span className="font-display text-xl tracking-wider text-foreground group-hover:text-primary transition-colors hidden sm:block">
              DOC RESEARCH
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            onClick={handleHomeClick}
            className={cn(
              "relative text-sm font-medium tracking-wide transition-colors",
              location.pathname === "/"
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Home
            {location.pathname === "/" && (
              <motion.div
                layoutId="navbar-indicator"
                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                "relative text-sm font-medium tracking-wide transition-colors",
                location.pathname === link.href
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              {location.pathname === link.href && (
                <motion.div
                  layoutId="navbar-indicator"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3 ml-auto">
          <GlobalAudioControl />
          
          {/* Mobile menu button */}
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              if (!mobileMenuOpen && isHomePage) toggleMenu();
            }}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border/50 overflow-hidden"
          >
            <div className="container mx-auto px-6 py-4 space-y-2">
              <Link
                to="/"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleHomeClick();
                }}
                className={cn(
                  "block py-3 px-4 rounded-lg text-sm font-medium transition-colors",
                  location.pathname === "/"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block py-3 px-4 rounded-lg text-sm font-medium transition-colors",
                    location.pathname === link.href
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {/* Explore Research Button - Only on home page */}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openResearchMenu();
                }}
                className="w-full mt-2 py-3 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-lg flex items-center justify-center gap-2"
              >
                <Menu className="w-4 h-4" />
                Explore Research
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
