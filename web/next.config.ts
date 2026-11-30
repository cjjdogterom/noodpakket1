import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Er is één noodpakket (opzet 30-11-2026). Oude adressen van de niveaus en de configurator
  // verwijzen door naar /pakket; een eventuele ?personen= gaat mee.
  async redirects() {
    return [
      { source: "/pakketten", destination: "/pakket", permanent: true },
      { source: "/pakketten/:slug*", destination: "/pakket", permanent: true },
      { source: "/samenstellen", destination: "/pakket", permanent: true },
      { source: "/spullen", destination: "/pakket", permanent: true },
      { source: "/abonnement", destination: "/pakket", permanent: true },
    ];
  },
};

export default nextConfig;
