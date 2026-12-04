import type { Metadata, Viewport } from "next";
import { DemoProvider } from "@/components/demo/DemoStore";
import { RediffusionBox } from "@/components/box/RediffusionBox";

export const metadata: Metadata = {
  title: "丽的呼声 Rediffusion",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#4a250f",
};

export default function BoxPage() {
  return (
    <DemoProvider>
      <main className="rb-page">
        <RediffusionBox />
      </main>
    </DemoProvider>
  );
}
