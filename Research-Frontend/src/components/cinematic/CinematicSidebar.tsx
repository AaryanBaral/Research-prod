import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookUser, ListTree, X } from "lucide-react";
import { useMenu } from "@/contexts/MenuContext";
import { cn } from "@/lib/utils";

type SidebarSection = "none" | "researchers" | "topics";

interface CinematicSidebarProps {
  activeSection: SidebarSection;
  onSelectSection: (section: Exclude<SidebarSection, "none">) => void;
}

const CinematicSidebar = ({ activeSection, onSelectSection }: CinematicSidebarProps) => {
  const { isSidebarOpen, closeSidebar } = useMenu();
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSidebarOpen && window.innerWidth < 768) {
        closeSidebar();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen, closeSidebar]);

  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 768 && sidebarRef.current) {
      const focusableElements = sidebarRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      const handleTabKey = (e: KeyboardEvent) => {
        if (e.key === "Tab") {
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };

      document.addEventListener("keydown", handleTabKey);
      firstElement?.focus();
      return () => document.removeEventListener("keydown", handleTabKey);
    }
  }, [isSidebarOpen]);

  const handleSelect = (section: Exclude<SidebarSection, "none">) => {
    onSelectSection(section);
    if (window.innerWidth < 768) {
      closeSidebar();
    }
  };

  const sidebarContent = (
    <>
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            Browse
          </span>
          <h2 className="font-display text-lg tracking-wider text-foreground">
            Research Menu
          </h2>
        </div>
        <button
          onClick={closeSidebar}
          className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3 space-y-2">
        <button
          onClick={() => handleSelect("researchers")}
          className={cn(
            "w-full flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors",
            activeSection === "researchers"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card/30 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <BookUser className="w-4 h-4" />
          <span className="text-sm font-medium">Researchers</span>
        </button>

        <button
          onClick={() => handleSelect("topics")}
          className={cn(
            "w-full flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors",
            activeSection === "topics"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card/30 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          )}
        >
          <ListTree className="w-4 h-4" />
          <span className="text-sm font-medium">Topics</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <motion.div
        id="topics-sidebar"
        ref={sidebarRef}
        initial={false}
        animate={{
          width: isSidebarOpen ? 256 : 0,
          opacity: isSidebarOpen ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:flex bg-card/50 border-r border-border flex-shrink-0 flex-col h-full overflow-hidden"
      >
        {isSidebarOpen && sidebarContent}
      </motion.div>

      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeSidebar}
              className="md:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            />

            <motion.div
              ref={sidebarRef}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden fixed left-0 top-16 bottom-0 w-72 bg-card border-r border-border flex flex-col z-50"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default CinematicSidebar;
