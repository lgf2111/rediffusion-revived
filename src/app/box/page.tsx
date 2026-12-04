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

// Browsers can't force orientation outside an installed PWA, so when the phone
// is held portrait we hide the cabinet (box.css) and show this on-brand hint.
function RotateHint() {
  return (
    <div className="rb-rotate" role="status" aria-live="polite">
      <svg className="rb-rotate-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
        <rect x="7" y="2.5" width="10" height="19" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="18.5" r="0.9" fill="currentColor" />
        <path
          d="M3.4 9.4A9 9 0 0 1 9 3.9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M2.2 6.2 3.4 9.6 6.8 8.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="rb-rotate-zh">请打横睇</span>
      <span className="rb-rotate-en">Rotate to landscape</span>
    </div>
  );
}

export default function BoxPage() {
  return (
    <DemoProvider role="box">
      <main className="rb-page">
        <RediffusionBox />
        <RotateHint />
      </main>
    </DemoProvider>
  );
}
