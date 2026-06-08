"use client";

export function CreateSessionPanel({
    sessionName,
    setSessionName,
    sessionDesc,
    setSessionDesc,
    sessionStartLocal,
    setSessionStartLocal,
    sessionEndLocal,
    setSessionEndLocal,
    loading,
    onCreateSession,
}: {
    sessionName: string;
    setSessionName: (v: string) => void;
    sessionDesc: string;
    setSessionDesc: (v: string) => void;
    sessionStartLocal: string;
    setSessionStartLocal: (v: string) => void;
    sessionEndLocal: string;
    setSessionEndLocal: (v: string) => void;
    loading: boolean;
    onCreateSession: () => void;
}) {
    return (
        <div className="glass-panel p-4 sm:p-6 rounded-xl">
            <h2 className="text-lg sm:text-xl font-bold mb-4 text-white">Buat Sesi Baru</h2>
            <div className="space-y-3">
                <input
                    type="text"
                    placeholder="Nama Sesi (cth. Pemira BEM 2026)"
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    className="w-full bg-dark-800 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-white text-sm"
                />
                <textarea
                    placeholder="Deskripsi sesi..."
                    rows={3}
                    value={sessionDesc}
                    onChange={(e) => setSessionDesc(e.target.value)}
                    className="w-full bg-dark-800 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-white text-sm resize-none"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="space-y-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Mulai
                        <input
                            type="datetime-local"
                            value={sessionStartLocal}
                            onChange={(e) => setSessionStartLocal(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-gray-700 bg-dark-800 px-3 py-2 text-sm normal-case tracking-normal text-white focus:outline-none focus:border-blue-500"
                        />
                    </label>
                    <label className="space-y-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Selesai
                        <input
                            type="datetime-local"
                            value={sessionEndLocal}
                            onChange={(e) => setSessionEndLocal(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-gray-700 bg-dark-800 px-3 py-2 text-sm normal-case tracking-normal text-white focus:outline-none focus:border-blue-500"
                        />
                    </label>
                </div>
                <p className="text-xs text-gray-500">
                    Sesi akan terbuka otomatis saat waktu mulai tercapai. Tombol STOP tetap bisa dipakai untuk menutup sesi.
                </p>
                <button
                    type="button"
                    onClick={onCreateSession}
                    disabled={loading}
                    className="w-full py-3 rounded-lg font-bold transition bg-green-600 hover:bg-green-500 text-white text-sm disabled:opacity-50"
                >
                    {loading ? "Membuat..." : "✓ Buat Sesi"}
                </button>
            </div>
        </div>
    );
}
