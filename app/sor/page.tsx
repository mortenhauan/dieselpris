import type { Metadata } from "next";

import { regionPageMetadata } from "@/lib/region-page-metadata";

import { RegionDieselShell } from "../region-diesel-shell";

export const ensureStatic = "navigation";
export const metadata: Metadata = regionPageMetadata("sor");

const Page = () => <RegionDieselShell regionId="sor" />;
export default Page;
