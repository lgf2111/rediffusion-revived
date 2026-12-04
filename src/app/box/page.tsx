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
      <svg className="rb-rotate-icon" viewBox="0 0 48 48" aria-hidden="true" fill="none">
        {/* phone, tilted to suggest the turn to landscape */}
        <g transform="rotate(-28 24 26)">
          <rect x="17" y="12" width="14" height="28" rx="3" stroke="currentColor" strokeWidth="2" />
          <circle cx="24" cy="35.5" r="1.3" fill="currentColor" />
        </g>
        {/* curved rotation arrow arcing over the top */}
        <path
          d="M14 11 A16 16 0 0 1 36 9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M33 4.5 L36.5 9 L31.5 10.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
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
