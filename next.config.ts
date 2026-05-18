import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/qualify": ["./prompts/**/*"],
  },
};

export default nextConfig;
