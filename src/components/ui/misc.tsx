"use client";
import { useEffect, useRef } from "react";
import { LoaderCircle, Star, X } from "lucide-react";
import { cx } from "@/lib/utils";

export const Loading = ({ text = "Loading…" }: { text?: string }) => (<div role="status" className="flex items-center justify-center gap-2 py-14 text-sm text-fog"><LoaderCircle className="size-5 animate-spin text-brand-light" />{text}</div>);
export const Empty = ({ title, children }: { title: string; children?: React.ReactNode }) => (<div className="rounded-[4px] border border-dashed border-line px-5 py-12 text-center"><p className="display text-xl">{title}</p><div className="mt-2 text-sm text-fog">{children}</div></div>);
export const Stars = ({ n }: { n: number }) => (<span className="flex gap-0.5" role="img" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cx("size-4", i <= n ? "fill-brand text-brand-light" : "text-steel")} />)}</span>);

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (<label className="block"><span className="label">{label}</span>{children}{error && <span role="alert" className="mt-1 block text-xs text-red-300">{error}</span>}</label>);
}

/** Native <dialog>: focus trapping and Escape come free. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} className={cx("m-auto max-h-[90vh] w-[calc(100%-1.5rem)] rounded-[4px] border border-line bg-coal p-0 text-paper backdrop:bg-black/75", wide ? "max-w-3xl" : "max-w-lg")}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-coal px-5 py-3">
        <h2 className="text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="btn btn-ghost btn-sm"><X className="size-4" /></button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
export function Confirm({ title, message, action = "Delete", onConfirm, onClose }: { title: string; message: string; action?: string; onConfirm: () => void; onClose: () => void }) {
  return (<Modal title={title} onClose={onClose}><p className="text-sm text-fog">{message}</p><div className="mt-5 flex justify-end gap-2"><button className="btn btn-ghost" onClick={onClose}>Go back</button><button className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>{action}</button></div></Modal>);
}
