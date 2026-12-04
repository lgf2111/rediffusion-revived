import type { Metadata, Viewport } from "next";
import { DemoProvider } from "@/components/demo/DemoStore";
import { LangProvider } from "@/components/i18n/LangProvider";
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
    <LangProvider>
      <DemoProvider initialCheckedInAt="9:14am" role="family">
        <main className="mx-auto min-h-screen max-w-md bg-paper">
          <FamilyApp />
        </main>
      </DemoProvider>
    </LangProvider>
  );
}
