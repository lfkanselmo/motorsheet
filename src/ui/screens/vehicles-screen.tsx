import { useQuery } from "@tanstack/react-query";
import { Link, Stack } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import type { Vehicle } from "@/domain/vehicle";

import { useServices } from "../services-context";
import { VEHICLE_TYPE_LABELS } from "../vehicle-form";
import { VEHICLES_QUERY_KEY } from "../vehicle-queries";

export function VehiclesScreen() {
  const { listVehicles } = useServices();
  const vehicles = useQuery({
    queryKey: VEHICLES_QUERY_KEY,
    queryFn: listVehicles,
  });

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Mis vehículos" }} />
      {vehicles.isError ? (
        <Text style={styles.message}>
          No pudimos cargar tus vehículos. Intenta de nuevo.
        </Text>
      ) : (
        <FlatList
          data={vehicles.data ?? []}
          keyExtractor={(vehicle) => vehicle.id}
          renderItem={({ item }) => <VehicleRow vehicle={item} />}
          ListEmptyComponent={
            vehicles.isSuccess ? (
              <Text style={styles.message}>
                Aún no tienes vehículos registrados.
              </Text>
            ) : undefined
          }
        />
      )}
      <Link href="/vehicles/new" asChild>
        <Pressable role="button" style={styles.addButton}>
          <Text style={styles.addButtonText}>Agregar vehículo</Text>
        </Pressable>
      </Link>
    </View>
  );
}

function VehicleRow({ vehicle }: { vehicle: Vehicle }) {
  return (
    <View style={styles.row}>
      <Text style={styles.plate}>{vehicle.plate}</Text>
      <Text>{`${vehicle.make} ${vehicle.model} · Modelo ${vehicle.modelYear}`}</Text>
      <Text style={styles.type}>{VEHICLE_TYPE_LABELS[vehicle.type]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  message: { textAlign: "center", marginTop: 32 },
  row: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  plate: { fontSize: 18, fontWeight: "bold" },
  type: { color: "#555" },
  addButton: {
    backgroundColor: "#208AEF",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  addButtonText: { color: "#fff", fontWeight: "bold" },
});
