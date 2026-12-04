import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Permitimos imágenes externas (Unsplash, Pexels, etc.) para el MVP de portafolios y avatares
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
