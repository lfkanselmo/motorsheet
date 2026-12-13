import { createContext, useContext, type ReactNode } from "react";

import type { AppServices } from "@/application/app-services";

const ServicesContext = createContext<AppServices | null>(null);

export function ServicesProvider({
  services,
  children,
}: {
  services: AppServices;
  children: ReactNode;
}) {
  return <ServicesContext value={services}>{children}</ServicesContext>;
}

export function useServices(): AppServices {
  const services = useContext(ServicesContext);
  if (!services)
    throw new Error("useServices must be used within ServicesProvider");
  return services;
}
