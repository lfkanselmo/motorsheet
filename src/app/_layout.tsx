import { QueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";

import { createAppServices } from "@/infrastructure/create-app-services";
import { AppProviders } from "@/ui/app-providers";

const services = createAppServices();
const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <AppProviders services={services} queryClient={queryClient}>
      <Stack />
    </AppProviders>
  );
}
