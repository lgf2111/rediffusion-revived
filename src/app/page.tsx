import { LangProvider } from "@/components/i18n/LangProvider";
import { LandingContent } from "@/components/landing/LandingContent";

export default function Home() {
  return (
    <LangProvider>
      <LandingContent />
    </LangProvider>
  );
}
