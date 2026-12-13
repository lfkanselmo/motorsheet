import { createInMemoryVehicleRepository } from "./in-memory-vehicle-repository";
import { describeVehicleRepositoryContract } from "./vehicle-repository-contract";

describeVehicleRepositoryContract(
  "in-memory vehicle repository",
  createInMemoryVehicleRepository,
);
