import type { NextConfig } from "next";

// Images uploaded from the admin are stored by the API. The browser only talks to the website,
// so /uploads/* is proxied to the API (which can stay private).
const apiOrigin = new URL(process.env.API_URL ?? "http://localhost:4000/api").origin;

const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: `${apiOrigin}/uploads/:path*` }];
  },
};

export default config;
