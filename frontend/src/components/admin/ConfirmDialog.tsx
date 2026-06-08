"use client";

export type ConfirmDialogState = {
    title: string;
    description: string;
    confirmLabel: string;
    tone?: "default" | "danger" | "warning";
    onConfirm: () => void;
};

export function ConfirmDialog({
    dialog,
    busy,
    onClose,
}: {
    dialog: ConfirmDialogState | null;
    busy: boolean;
    onClose: () => void;
}) {
    if (!dialog) return null;

    const confirmClassName =
        dialog.tone === "danger"
            ? "bg-red-600 hover:bg-red-500"
            : dialog.tone === "warning"
              ? "bg-amber-600 hover:bg-amber-500"
              : "bg-blue-600 hover:bg-blue-500";

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-6 text-white shadow-2xl">
                <h2 className="text-xl font-bold">{dialog.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-300">{dialog.description}</p>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:bg-white/10 disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={dialog.onConfirm}
                        disabled={busy}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50 ${confirmClassName}`}
                    >
                        {busy ? "Memproses..." : dialog.confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
