const MAX_EDGE = 960;
const MAX_CHARS = 180_000;

/** Shrink a phone photo to a JPEG data URL small enough to store with the todo. */
export async function fileToPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Chỉ nhận file ảnh.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Không xử lý được ảnh.");
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  let quality = 0.72;
  let url = canvas.toDataURL("image/jpeg", quality);
  while (url.length > MAX_CHARS && quality > 0.42) {
    quality -= 0.08;
    url = canvas.toDataURL("image/jpeg", quality);
  }
  if (url.length > MAX_CHARS) throw new Error("Ảnh vẫn quá lớn. Chọn ảnh khác.");
  return url;
}
