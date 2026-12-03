# DIGICAM

A responsive browser-based 2000s point-and-shoot camera experience.

## Run locally

1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

Camera access requires HTTPS or `localhost`. Allow camera permissions when prompted.

## Features
- Phone and laptop camera access with front/rear camera switching.
- Four visual profiles: Cyber-shot 2005, Y2K Warm, Party Mode, Everyday 2003.
- Flash-style capture treatment, orange date stamp, compact-resolution mode.
- 3-second self timer, synthesized shutter sound.
- Local gallery stored in IndexedDB with individual download and delete.
- Responsive layout for mobile and desktop.

## Notes and limitations
- The flash option is a visual capture effect, not a physical flash. A website cannot fire your device's hardware flash consistently across browsers.
- The camera profiles are stylized approximations, not exact emulations of a particular CCD sensor or camera model.
- Photos stay in this browser's IndexedDB. Clearing browser site data can remove them. Download important photos to back them up.
- Camera permissions generally require `localhost` or HTTPS. Browser support varies, especially for camera selection and high-resolution capture.
- The "compact resolution" option reduces output dimensions to half of the camera's captured dimensions; it is a low-resolution look, not a precise megapixel emulation.
