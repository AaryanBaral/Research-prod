import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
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
  const { clearSelection, activeExplorerSection, setActiveExplorerSection } = useResearch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHomeClick = () => {
    clearSelection();
  };

  const isHomePage = location.pathname === "/";

  const openExplorer = (section: "researchers" | "topics") => {
    clearSelection();
    setActiveExplorerSection(section);
    if (isHomePage) {
      return;
    }
    navigate("/");
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/50"
    >
      <nav className="container mx-auto px-6 h-16 flex items-center gap-6">
        <div className="flex items-center gap-3">
          <Link 
            to="/" 
            onClick={handleHomeClick}
            className="group"
          >
            <span className="font-display text-xl tracking-wider text-foreground group-hover:text-primary transition-colors">
              Home
            </span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button
            type="button"
            onClick={() => openExplorer("topics")}
            className={cn(
              "relative text-sm font-medium tracking-wide transition-colors",
              isHomePage && activeExplorerSection === "topics"
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Topics
            {isHomePage && activeExplorerSection === "topics" && (
              <motion.div
                layoutId="navbar-indicator"
                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => openExplorer("researchers")}
            className={cn(
              "relative text-sm font-medium tracking-wide transition-colors",
              isHomePage && activeExplorerSection === "researchers"
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Researchers
            {isHomePage && activeExplorerSection === "researchers" && (
              <motion.div
                layoutId="navbar-indicator"
                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </button>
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

        <div className="flex items-center gap-3 ml-auto">
          <GlobalAudioControl />

          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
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
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openExplorer("topics");
                }}
                className={cn(
                  "block w-full py-3 px-4 rounded-lg text-left text-sm font-medium transition-colors",
                  isHomePage && activeExplorerSection === "topics"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Topics
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openExplorer("researchers");
                }}
                className={cn(
                  "block w-full py-3 px-4 rounded-lg text-left text-sm font-medium transition-colors",
                  isHomePage && activeExplorerSection === "researchers"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Researchers
              </button>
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
