import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AudioProvider } from "@/contexts/AudioContext";
import { MenuProvider } from "@/contexts/MenuContext";
import { ResearchProvider } from "@/contexts/ResearchContext";
import Index from "./pages/Index";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Context from "./pages/Context";
import ParticipatoryStorytelling from "./pages/ParticipatoryStorytelling";
import ActionResearch from "./pages/ActionResearch";
import ArtisticTools from "./pages/ArtisticTools";
import NotFound from "./pages/NotFound";
import AdminApp from "./admin/AdminApp";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AudioProvider>
        <MenuProvider>
          <ResearchProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/context" element={<Context />} />
                  <Route
                    path="/participatory-storytelling"
                    element={<ParticipatoryStorytelling />}
                  />
                  <Route path="/action-research" element={<ActionResearch />} />
                  <Route path="/artistic-tools" element={<ArtisticTools />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/admin/*" element={<AdminApp />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </ResearchProvider>
        </MenuProvider>
      </AudioProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
