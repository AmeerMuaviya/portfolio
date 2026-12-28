import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the same Wi-Fi load the dev server by its LAN IP. Without it,
  // Next blocks its own scripts for that address, the page never starts and no animation runs.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  images: {
    qualities: [75, 95],
  },
  async redirects() {
    return [
      {
        source: "/AmeerMuaviya.pdf",
        destination: "/ameer-muaviya-cv.pdf",
        permanent: true,
      },
      {
        source: "/CV.pdf",
        destination: "/ameer-muaviya-cv.pdf",
        permanent: true,
      },
      {
        source: "/projects/pagewright",
        destination: "/projects/pagestencil",
        permanent: true,
      },
      {
        source: "/project1",
        destination: "/",
        permanent: true,
      },
      {
        source: "/project2",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
