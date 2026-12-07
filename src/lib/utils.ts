export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
export const priceLabel = (price: number, from: boolean) => (from ? `From ${ksh(price)}` : ksh(price));
export const durationLabel = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}`);
export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Resize an uploaded photo before upload so it stays small. */
export function fileToDataUrl(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That image could not be read.")); };
    img.src = url;
  });
}

/** "0791 735 003" -> "tel:+254791735003" (empty if there are no digits). */
export function telHref(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.length < 7 ? "" : `tel:+${d.startsWith("254") ? d : d.replace(/^0/, "254")}`;
}
