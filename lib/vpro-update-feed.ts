// The update feed Nano FaceStudio V Pro checks ("Check now" and the check at start).
// The app's updater (electron-updater, generic provider) reads
// https://nanopocket.ai/updates/nano-facestudio-v-pro/latest.yml, then downloads the
// installer and its .blockmap named in it from the same folder
// (app/updates/nano-facestudio-v-pro/[file]/route.ts).
//
// LATEST_YML is the release switch: the moment it names a new version, every
// installed copy is offered that version. Upload the installer and its .blockmap
// to R2 (downloads/<file name>) FIRST, check both, and only then change this text.
// sha512 and size come from the build's own latest.yml (dist/), never typed by hand.

export const VPRO_LATEST_YML = `version: 1.0.3
files:
  - url: NanoFaceStudio-V-Pro-Setup-1.0.3.exe
    sha512: UPsbW61k0bDjuNlGCJZUTVpMB/hmtWnk78VkvBXICwY02I7fcavJI7o/fp4tO6ME23hH7itRIwJnAbyykyYC7Q==
    size: 198138688
path: NanoFaceStudio-V-Pro-Setup-1.0.3.exe
sha512: UPsbW61k0bDjuNlGCJZUTVpMB/hmtWnk78VkvBXICwY02I7fcavJI7o/fp4tO6ME23hH7itRIwJnAbyykyYC7Q==
releaseDate: '2026-11-30T08:26:00.000Z'
`;

/** Installer and blockmap names the feed may hand out, e.g. NanoFaceStudio-V-Pro-Setup-1.0.3.exe(.blockmap). */
export const VPRO_INSTALLER_FILE = /^NanoFaceStudio-V-Pro-Setup-\d{1,3}\.\d{1,3}\.\d{1,3}\.exe(\.blockmap)?$/;
