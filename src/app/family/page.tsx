import type { Metadata, Viewport } from "next";
import { DemoProvider } from "@/components/demo/DemoStore";
import { FamilyApp } from "@/components/family/FamilyApp";

export const metadata: Metadata = {
  title: "Ah Ma's radio · Rediffusion Revived",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2a1406",
};

export default function FamilyPage() {
  return (
    <DemoProvider initialCheckedInAt="9:14am">
      <main className="mx-auto min-h-screen max-w-md bg-stone-50">
        <FamilyApp />
      </main>
    </DemoProvider>
  );
}
