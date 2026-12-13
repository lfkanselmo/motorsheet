import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import type { RegisterVehicleError } from "@/application/register-vehicle";
import type { VehicleType } from "@/domain/vehicle";

import { useServices } from "../services-context";
import {
  EMPTY_VEHICLE_FORM,
  REGISTER_VEHICLE_ERROR_MESSAGES,
  toVehicleInput,
  VEHICLE_TYPE_LABELS,
  type VehicleFormValues,
} from "../vehicle-form";
import { VEHICLES_QUERY_KEY } from "../vehicle-queries";

const VEHICLE_TYPES: VehicleType[] = ["car", "motorcycle"];

type TextField = Exclude<keyof VehicleFormValues, "type">;

const TEXT_FIELDS: {
  field: TextField;
  label: string;
  inputProps: TextInputProps;
}[] = [
  {
    field: "plate",
    label: "Placa",
    inputProps: { autoCapitalize: "characters" },
  },
  { field: "make", label: "Marca", inputProps: { autoCapitalize: "words" } },
  { field: "model", label: "Línea", inputProps: {} },
  {
    field: "modelYear",
    label: "Modelo (año)",
    inputProps: { keyboardType: "number-pad" },
  },
  {
    field: "registrationDate",
    label: "Fecha de matrícula",
    inputProps: {
      placeholder: "AAAA-MM-DD",
      keyboardType: "numbers-and-punctuation",
    },
  },
  {
    field: "odometerKm",
    label: "Kilometraje",
    inputProps: { keyboardType: "number-pad" },
  },
];

export function NewVehicleScreen() {
  const { registerVehicle } = useServices();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_VEHICLE_FORM);
  const [errors, setErrors] = useState<RegisterVehicleError[]>([]);
  // isPending only disables the button after a re-render, so a second press
  // in the same frame would still start another registration.
  const isSaving = useRef(false);

  const registration = useMutation({
    mutationFn: registerVehicle,
    onMutate: () => setErrors([]),
    onSuccess: async (result) => {
      if (!result.ok) {
        setErrors(result.error);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: VEHICLES_QUERY_KEY });
      router.dismissTo("/");
    },
    onSettled: () => {
      isSaving.current = false;
    },
  });

  const save = () => {
    if (isSaving.current) return;
    isSaving.current = true;
    registration.mutate(toVehicleInput(form));
  };

  const update = (changes: Partial<VehicleFormValues>) =>
    setForm((current) => ({ ...current, ...changes }));

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: "Nuevo vehículo" }} />
      <View
        role="radiogroup"
        aria-label="Tipo de vehículo"
        style={styles.typeSelector}
      >
        {VEHICLE_TYPES.map((type) => (
          <Pressable
            key={type}
            role="radio"
            aria-checked={form.type === type}
            onPress={() => update({ type })}
            style={[
              styles.typeOption,
              form.type === type && styles.typeOptionSelected,
            ]}
          >
            <Text>{VEHICLE_TYPE_LABELS[type]}</Text>
          </Pressable>
        ))}
      </View>
      {TEXT_FIELDS.map(({ field, label, inputProps }) => (
        <View key={field} style={styles.field}>
          <Text>{label}</Text>
          <TextInput
            {...inputProps}
            aria-label={label}
            value={form[field]}
            onChangeText={(text) => update({ [field]: text })}
            style={styles.input}
          />
        </View>
      ))}
      {errors.map((error) => (
        <Text key={error} role="alert" style={styles.error}>
          {REGISTER_VEHICLE_ERROR_MESSAGES[error]}
        </Text>
      ))}
      {registration.isError && (
        <Text role="alert" style={styles.error}>
          No pudimos guardar el vehículo. Intenta de nuevo.
        </Text>
      )}
      <Pressable
        role="button"
        aria-disabled={registration.isPending}
        disabled={registration.isPending}
        onPress={save}
        style={styles.saveButton}
      >
        <Text style={styles.saveButtonText}>Guardar</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  typeSelector: { flexDirection: "row", gap: 8 },
  typeOption: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
  },
  typeOptionSelected: { backgroundColor: "#D6EAFD", borderColor: "#208AEF" },
  field: { gap: 4 },
  input: { borderWidth: 1, borderRadius: 8, padding: 10 },
  error: { color: "#B3261E" },
  saveButton: {
    backgroundColor: "#208AEF",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontWeight: "bold" },
});
