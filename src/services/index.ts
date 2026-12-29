
import { appConfig } from "@/config/app";
import type { DataProvider } from "./data-provider";
import { mockProvider } from "./mock-provider";
import { apiProvider } from "./api-provider";

export const dataProvider: DataProvider = appConfig.demoMode
  ? mockProvider
  : apiProvider;
