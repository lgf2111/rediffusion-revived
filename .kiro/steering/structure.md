---
inclusion: always
---

# Structure

```
src/
  app/
    page.tsx            # landing + demo mode (box and family side by side)
    box/                # listener device (kiosk PWA screen)
    family/             # grandchild / caregiver screens
    api/                # route handlers (pairing, messages, check-ins, broadcasts)
  components/
    box/                # Rediffusion box UI (senior-ux.md applies)
    family/             # family UI
  lib/
    broadcast/          # LLM + TTS pipeline (dialect-voice.md applies)
    schedule/           # pure scheduling logic (property-tested)
    checkin/            # pure check-in deadline logic (property-tested)
    pairing/            # pairing codes (property-tested)
public/audio/           # pre-generated Hokkien clips
scripts/hooks/          # scripts run by Kiro hooks
mcp/rediffusion/        # custom MCP server for Kiro
docs/KIRO_USAGE.md      # running log of how Kiro was used (source for the write-up)
```

Pure logic goes in `src/lib/**` with tests beside it (`*.test.ts`, `*.property.test.ts`). UI components stay thin.
