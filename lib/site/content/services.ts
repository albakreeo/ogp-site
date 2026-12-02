// Long-form content for the eight service pages (deliverables in depth, platforms and sectors, five questions).
import type { ServiceDepth, ServiceSlug } from "../content-types";
import { SERVICE_DEPTH_A } from "./services-a";
import { SERVICE_DEPTH_B } from "./services-b";

export const SERVICE_DEPTH: Partial<Record<ServiceSlug, ServiceDepth>> = { ...SERVICE_DEPTH_A, ...SERVICE_DEPTH_B };
