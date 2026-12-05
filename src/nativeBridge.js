import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

/**
 * Installs a window.storage polyfill backed by Capacitor Preferences (SharedPreferences on Android,
 * localStorage on web) so the roadmap's persistence layer works identically on Android and web.
 */
export function initStoragePolyfill() {
  if (typeof window === "undefined") return;
  if (!window.storage) {
    window.storage = {
      async get(key) {
        const { value } = await Preferences.get({ key });
        return value !== null ? { value } : null;
      },
      async set(key, value) {
        await Preferences.set({ key, value: String(value) });
      },
    };
  }
}

/**
 * Exports text/JSON content natively on Android via the system share sheet (backed by cache file),
 * or triggers a standard browser download when running on web.
 */
export async function exportFile(filename, content, mimeType = "text/plain") {
  if (Capacitor.isNativePlatform()) {
    const result = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({
      title: filename,
      url: result.uri,
      dialogTitle: `Save or share ${filename}`,
    });
    return;
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
