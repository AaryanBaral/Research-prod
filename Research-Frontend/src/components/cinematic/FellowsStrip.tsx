import { motion } from "framer-motion";
import { useFellows } from "@/hooks/useFellows";
import { User } from "lucide-react";

const FellowsStrip = () => {
  const { fellows, loading, error } = useFellows();

  if (loading || error || fellows.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-border/40 bg-background/80 backdrop-blur-sm px-4 py-3 md:px-8">
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-none">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground whitespace-nowrap">
          Fellow researchers
        </span>
        <div className="h-5 w-px bg-border/60" />
        <div className="flex items-center gap-3">
          {fellows.map((fellow) => (
            <motion.div
              key={fellow.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-background/80">
                {fellow.avatar_url ? (
                  // eslint-disable-next-line jsx-a11y/alt-text
                  <img
                    src={fellow.avatar_url}
                    alt={fellow.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground leading-tight">
                  {fellow.name}
                </span>
                <span className="text-[0.65rem] text-muted-foreground leading-tight">
                  {[fellow.role, fellow.affiliation].filter(Boolean).join(" • ")}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FellowsStrip;

