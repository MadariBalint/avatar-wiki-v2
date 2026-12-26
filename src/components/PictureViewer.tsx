"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import useLockBodyScroll from "@/lib/useLockBodyScroll";

const ZOOMS = [1, 1.75, 2.5, 4];

const control =
  "flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl bg-white px-3 text-sm text-ink disabled:opacity-40";

/**
 * Wraps a picture so a tap opens the original full screen. The viewer takes its
 * own history entry, so the Back button closes it and stays on the page.
 */
export default function PictureViewer({
  src,
  alt,
  className,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean }>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const zoom = ZOOMS[step];

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const onBack = () => setOpen(false);
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [open]);

  // Keep the middle of the picture in the middle while zooming.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [step, open]);

  function show() {
    window.history.pushState(null, "", window.location.href);
    setStep(0);
    setOpen(true);
  }

  /** Closing is going back; the popstate listener does the rest. */
  const close = () => window.history.back();

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={`Open picture full screen: ${alt}`}
        aria-haspopup="dialog"
        className={`cursor-zoom-in ${className ?? ""}`}
      >
        {children}
      </button>
      {open && (
        <dialog
          ref={dialog}
          aria-label={alt}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col bg-slate-950 text-white"
        >
          <div className="flex justify-end gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))]">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
              className={control}
            >
              <Minus size={18} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={step === ZOOMS.length - 1}
              onClick={() => setStep(step + 1)}
              className={control}
            >
              <Plus size={18} aria-hidden />
            </button>
            <button type="button" onClick={close} className={control}>
              <X size={18} aria-hidden /> Close
            </button>
          </div>
          {/* Scrolls when zoomed: swipe on a phone, drag with a mouse. */}
          <div
            ref={area}
            tabIndex={0}
            aria-label="Picture"
            className={`min-h-0 grow overflow-auto overscroll-contain ${zoom > 1 ? "cursor-grab" : "cursor-zoom-in"}`}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
              const from = drag.current;
              if (!from || e.pointerType !== "mouse" || e.buttons !== 1) return;
              const dx = e.clientX - from.x;
              const dy = e.clientY - from.y;
              if (!from.moved && Math.hypot(dx, dy) < 4) return;
              e.currentTarget.scrollBy(-dx, -dy);
              drag.current = { x: e.clientX, y: e.clientY, moved: true };
            }}
            onClick={() => {
              if (!drag.current?.moved) setStep(step === 0 ? 2 : 0);
            }}
          >
            {/* The original file, not a resized copy. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              draggable={false}
              className="max-w-none object-contain"
              style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
            />
          </div>
        </dialog>
      )}
    </>
  );
}
