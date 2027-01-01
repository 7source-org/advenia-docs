"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface DialogProps {
    open: boolean;
    onClose: () => void;
    label: string;
    closeLabel: string;
    className: string;
    children: ReactNode;
}

/** A native modal dialog. The browser keeps the focus inside and gives it back on close. */
export function Dialog({ open, onClose, label, closeLabel, className, children }: DialogProps) {
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (open && !dialog.current?.open) dialog.current?.showModal();
        if (!open) dialog.current?.close();
    }, [open]);

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a click outside closes; Escape does the same
        <dialog
            ref={dialog}
            className={`docs-dialog ${className}`}
            aria-label={label}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === dialog.current) onClose();
            }}>
            {open && (
                <>
                    {children}
                    <button type="button" className="docs-dialog__close" onClick={onClose}>
                        <X className="icon" aria-hidden />
                        <span className="sr-only">{closeLabel}</span>
                    </button>
                </>
            )}
        </dialog>
    );
}
