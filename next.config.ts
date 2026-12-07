import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Guarda en el navegador las pantallas ya visitadas: volver a ellas es instantáneo.
    staleTimes: { dynamic: 60, static: 300 },
  },
};

export default nextConfig;
