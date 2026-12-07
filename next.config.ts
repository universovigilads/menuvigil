import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Permite subir planillas de Excel de hasta 8 MB
    serverActions: { bodySizeLimit: '8mb' },
    // Guarda en el navegador las pantallas ya visitadas: volver a ellas es instantáneo.
    staleTimes: { dynamic: 60, static: 300 },
  },
};

export default nextConfig;
