"use client";

import { useRef, type ReactNode } from "react";
import { withViewTransition } from "@/lib/viewTransition";

/** Wraps a thumbnail; clicking it grows `src` into a dialog. The open image's transition name is set in globals.css. */
export default function ZoomableImage({ src, alt, caption, children }: Readonly<{
  src: string;
  alt: string;
  caption?: string;
  children: ReactNode;
}>) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // The thumbnail itself, not the button: the button can be wider than a small image.
  const getThumb = () => buttonRef.current!.firstElementChild as HTMLElement;

  // Set on demand so a page view never downloads the full-size files.
  const load = () => {
    imageRef.current!.src = src;
  };

  const showThumb = () => {
    getThumb().style.opacity = "";
  };

  const forgetClose = () => {
    delete buttonRef.current?.dataset.closed;
  };

  const open = async () => {
    const thumb = getThumb();
    load();
    try {
      await imageRef.current!.decode();
    } catch {
      return; // The file didn't load: leave the page as it is.
    }
    thumb.style.viewTransitionName = "lightbox";
    dialogRef.current!.dataset.opening = ""; // Turns the comet cursor away instead of back, see cursors.css.
    await withViewTransition(() => {
      thumb.style.viewTransitionName = "";
      thumb.style.opacity = "0";
      if (!dialogRef.current!.open) dialogRef.current!.showModal();
    });
    delete dialogRef.current!.dataset.opening;
  };

  const close = async () => {
    const thumb = getThumb();
    buttonRef.current!.dataset.closed = ""; // The comet is back already: no second approach until the pointer leaves.
    await withViewTransition(() => {
      dialogRef.current!.close();
      showThumb();
      thumb.style.viewTransitionName = "lightbox";
    });
    thumb.style.viewTransitionName = "";
    // The browser needs a moment to notice what is under the pointer again.
    setTimeout(() => {
      if (!buttonRef.current?.matches(":hover")) forgetClose();
    }, 100);
  };

  return (
    <>
      <button type="button" aria-haspopup="dialog" ref={buttonRef} onClick={open} onPointerEnter={load} onPointerLeave={forgetClose} className="block w-full cursor-zoom-in">
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-label={alt}
        onCancel={(event) => {
          event.preventDefault();
          void close();
        }}
        onClose={showThumb}
        className="lightbox fixed inset-0 h-full max-h-none w-full max-w-none flex-col items-center justify-center gap-3 bg-transparent p-4 outline-none backdrop:bg-[#0a0a0a]/90 open:flex sm:p-8"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the original file at its own size; next/image would need its dimensions */}
        <img ref={imageRef} alt={alt} className="max-h-[calc(100dvh-7rem)] max-w-full rounded-xl" />
        {caption && <p className="text-center text-sm text-neutral-400">{caption}</p>}
        <button type="button" aria-label="Close" onClick={close} className="absolute inset-0 h-full w-full cursor-zoom-out" />
      </dialog>
    </>
  );
}
