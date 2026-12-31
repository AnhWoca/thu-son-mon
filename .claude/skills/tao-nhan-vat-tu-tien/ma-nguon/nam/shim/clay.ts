/** Thay cho hai thứ nhỏ mà phần dựng hình của anime-pilot mượn từ Clay Engine, để chạy bằng three.js thuần. */
import { DataTexture, RGBAFormat } from "three";
export const task = { wait: async (): Promise<void> => {} };
export const assets = { texture: (_: string) => { const t = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat); t.needsUpdate = true; return t; } };
export function setAnimationMarkers(): void {}
