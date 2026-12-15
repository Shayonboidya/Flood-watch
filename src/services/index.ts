import { appConfig } from "@/config/app";
import type { DataProvider } from "./data-provider";
import { mockProvider } from "./mock-provider";
// TODO: replace with an apiProvider (fetch to appConfig.apiBaseUrl) when the backend exists.
export const dataProvider: DataProvider = appConfig.demoMode ? mockProvider : mockProvider;
