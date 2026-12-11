import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
