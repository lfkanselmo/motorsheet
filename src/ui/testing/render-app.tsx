import { QueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import type { ReactNode } from "react";

import type { AppServices } from "@/application/app-services";
import { listVehicles } from "@/application/list-vehicles";
import type { VehicleRepository } from "@/application/ports";
import { registerVehicle } from "@/application/register-vehicle";
import { createInMemoryVehicleRepository } from "@/application/testing/in-memory-vehicle-repository";

import { AppProviders } from "../app-providers";
import { NewVehicleScreen } from "../screens/new-vehicle-screen";
import { VehiclesScreen } from "../screens/vehicles-screen";

const TEST_TODAY = "2026-12-13";

export function createTestServices(
  vehicles: VehicleRepository = createInMemoryVehicleRepository(),
): AppServices {
  let createdCount = 0;
  return {
    registerVehicle: registerVehicle({
      vehicles,
      clock: { today: () => TEST_TODAY },
      newId: () => `vehicle-${++createdCount}`,
    }),
    listVehicles: listVehicles({ vehicles }),
  };
}

function RootStack() {
  return <Stack />;
}

export async function renderApp({
  services = createTestServices(),
  initialUrl = "/",
}: { services?: AppServices; initialUrl?: string } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });

  function TestProviders({ children }: { children: ReactNode }) {
    return (
      <AppProviders services={services} queryClient={queryClient}>
        {children}
      </AppProviders>
    );
  }

  return renderRouter(
    {
      _layout: RootStack,
      index: VehiclesScreen,
      "vehicles/new": NewVehicleScreen,
    },
    { initialUrl, wrapper: TestProviders },
  );
}
