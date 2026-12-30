import type { Metadata } from "next";

import { regionPageMetadata } from "@/lib/region-page-metadata";

import { RegionDieselShell } from "./region-diesel-shell";

export const ensureStatic = "navigation";
export const metadata: Metadata = regionPageMetadata("national");

const Page = () => <RegionDieselShell regionId="national" />;
export default Page;
