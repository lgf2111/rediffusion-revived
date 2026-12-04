# Making the old phone minimal and usable: LineageOS 14.1 on the Samsung Galaxy J1 Ace (SM-J111F)

> **Do this AFTER the Kiroween submission (deadline 06:00 SGT Dec 5).** It is not time-critical and carries a small brick risk. The phone is not needed for the demo (we'll demo on the Mac).

## What you get / don't get
- **Get:** clean, minimal Android 7.1 (no Samsung skin, no bloat), a bit faster, browser + sideloaded apps work once the cert is installed.
- **Don't get (hardware limit, 1 GB RAM):** modern WhatsApp, banking apps, current Play Store. The OS can't fix the RAM.

## Honest risk
The only ROM for this exact model is a **community/hobbyist** LineageOS 14.1 build (not an official LineageOS device at wiki.lineageos.org). Flashing wipes the phone (fine — nothing important) and, if a step fails, can bootloop/brick it. Proceed only if that's acceptable.

## Facts verified for this device (via adb, 2026-12-04)
- Model `SM-J111F`, codename `j1acevelte`, Android 5.1.1, 32-bit `armeabi-v7a`, bootloader `J111FXXU0AQI2`, CSC `XSP` (Singapore).
- Clock is correct; the "can't open URLs" issue is the missing **ISRG Root X1** root cert, not the OS.

## Tooling note (macOS)
Odin is **Windows-only**. On Mac, use **Heimdall** (`brew install heimdall`) to flash recovery, OR do the flash from a Windows PC with Odin. Heimdall on modern macOS can be fiddly; a Windows machine + Odin is the most reliable path for Samsung.

## Outline (fill in exact files before doing it)
1. **Back up** anything wanted (nothing, per you). Charge to >60%.
2. On the phone: enable **Developer options** (tap Build number 7×) → turn on **OEM unlock** and **USB debugging**.
3. Download, matched to `SM-J111F` / `j1acevelte`:
   - A **TWRP** recovery image for this model.
   - The **LineageOS 14.1** ROM zip (hobbyist build — verify checksum/source).
   - Optionally a matching **GApps (ARM, 7.1, pico)** — but on 1 GB RAM, consider skipping GApps and going Google-free to stay light.
4. Boot to **Download mode** (Power + Home + Volume Down), connect USB.
5. Flash TWRP (Heimdall `flash --RECOVERY`, or Odin AP slot on Windows). Immediately reboot straight to **recovery** so stock doesn't overwrite TWRP.
6. In TWRP: **Wipe** (system, data, cache, dalvik), then **Install** the LineageOS zip (+ GApps if chosen), then reboot.
7. First boot takes several minutes. Then set up, and **install the ISRG Root X1 cert** + a light browser so the web works.

## Safer alternative (no flashing)
Factory reset on 5.1.1 + install ISRG Root X1 cert + sideload an older Firefox and light APKs. ~95% of the usable result, zero brick risk. Recommended unless you specifically want the clean LineageOS feel.

*Exact TWRP/ROM download links to be confirmed against the live sources right before flashing, since hobbyist mirrors move.*
