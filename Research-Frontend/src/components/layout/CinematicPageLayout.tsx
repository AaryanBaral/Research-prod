import React, { useState } from "react";
import Layout from "./Layout";

interface CinematicPageLayoutProps {
  title: string;
  heroImage: string;
  children: React.ReactNode;
}

export default function CinematicPageLayout({
  title,
  heroImage,
  children,
}: CinematicPageLayoutProps) {
  const [heroSrc, setHeroSrc] = useState(heroImage);

  return (
    <Layout>
      <div className="min-h-screen bg-[#0a0a0a] text-gray-300 pb-20">
        <div className="relative w-full h-[40vh] md:h-[50vh]">
          <img
            src={heroSrc}
            alt={title}
            className="w-full h-full object-cover"
            onError={() => setHeroSrc("/placeholder.svg")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/50 to-transparent" />
          <div className="absolute bottom-10 left-10 md:left-20">
            <h1 className="text-4xl md:text-6xl font-bold text-white uppercase tracking-wider">
              {title}
            </h1>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-6 mt-12 space-y-8 text-lg leading-relaxed">
          {children}
        </div>
      </div>
    </Layout>
  );
}
