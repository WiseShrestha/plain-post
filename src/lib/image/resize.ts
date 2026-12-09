export type Resized = { base64: string; mediaType: "image/jpeg" } | { error: "undecodable" };

export function targetSize(w: number, h: number, maxSide: number): { w: number; h: number } {
  const scale = Math.min(1, maxSide / Math.max(w, h));
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** Decode any browser-readable photo, shrink it, and re-encode as JPEG. */
export async function resizeToJpeg(file: Blob, maxSide = 1600, quality = 0.8): Promise<Resized> {
  try {
    const bitmap = await createImageBitmap(file);
    const { w, h } = targetSize(bitmap.width, bitmap.height, maxSide);
    let blob: Blob | null;
    if (typeof OffscreenCanvas !== "undefined") {
      const canvas = new OffscreenCanvas(w, h);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
      blob = await canvas.convertToBlob({ type: "image/jpeg", quality });
    } else {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
      blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    }
    bitmap.close?.();
    if (!blob) return { error: "undecodable" };
    return { base64: await blobToBase64(blob), mediaType: "image/jpeg" };
  } catch {
    return { error: "undecodable" };
  }
}
