"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";
import { useRouter } from "next/navigation";
import { useWallet } from "../../context/WalletContext";
import VotingArtifact from "../../contracts/VotingSystem.json";
import { authApiFetch } from "../../utils/api";
import { getMustChangePassword, getStoredRole, getStoredUsername } from "../../utils/auth";

type DidStatusResponse = {
  claimed?: boolean;
  nftClaimed?: boolean;
  mintStatus?: "none" | "pending" | "confirmed" | "failed";
};

type StepState = "done" | "active" | "locked";

const getStepClassName = (state: StepState) => {
  if (state === "done") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-100";
  if (state === "active") return "border-blue-500/40 bg-blue-500/10 text-blue-100";
  return "border-white/10 bg-white/5 text-gray-400";
};

const StepBadge = ({ state }: { state: StepState }) => (
  <span
    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
      state === "done" ? "bg-emerald-500 text-white" : state === "active" ? "bg-blue-600 text-white" : "bg-white/10"
    }`}
  >
    {state === "done" ? "✓" : state === "active" ? "!" : "•"}
  </span>
);

export default function OnboardingPage() {
  const router = useRouter();
  const { account, isConnected, connectWallet, isConnecting, provider } = useWallet();
  const [walletBound, setWalletBound] = useState(false);
  const [nftReady, setNftReady] = useState(false);
  const [mintPending, setMintPending] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const username = getStoredUsername();
  const role = getStoredRole();
  const mustChangePassword = getMustChangePassword();

  const refreshStatus = useCallback(async () => {
    if (!account || !provider) {
      setWalletBound(false);
      setNftReady(false);
      setMintPending(false);
      return;
    }

    setStatusLoading(true);
    try {
      const statusRes = await authApiFetch(`/api/did/status/${account}`);
      const status = (await statusRes.json().catch(() => ({}))) as DidStatusResponse;
      setWalletBound(Boolean(status.claimed));
      setMintPending(status.mintStatus === "pending");

      const contract = new ethers.Contract(
        process.env.NEXT_PUBLIC_VOTING_SYSTEM_ADDRESS!,
        VotingArtifact.abi,
        provider,
      );
      const balance = await contract.balanceOf(account);
      setNftReady(Number(balance) > 0 || Boolean(status.nftClaimed));
    } catch {
      setWalletBound(false);
      setNftReady(false);
      setMintPending(false);
    } finally {
      setStatusLoading(false);
    }
  }, [account, provider]);

  useEffect(() => {
    if (!username) {
      router.push("/login");
      return;
    }
    if (role === "admin") {
      router.push("/admin");
    }
  }, [role, router, username]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const steps = [
    {
      title: "Masuk akun mahasiswa",
      desc: username ? `Login sebagai ${username}` : "Masuk dengan NIM dan password dari admin.",
      state: username ? "done" : "active",
      action: <LinkButton href="/login">Login</LinkButton>,
    },
    {
      title: "Ganti password awal",
      desc: mustChangePassword
        ? "Akun ini masih memakai password awal. Ganti password sebelum lanjut."
        : "Password akun sudah siap digunakan.",
      state: !username ? "locked" : mustChangePassword ? "active" : "done",
      action: <LinkButton href="/profile?forcePassword=1">Ubah Password</LinkButton>,
    },
    {
      title: "Hubungkan wallet",
      desc: isConnected && account ? account : "Sambungkan MetaMask pada jaringan yang benar.",
      state: !username || mustChangePassword ? "locked" : isConnected ? "done" : "active",
      action: (
        <button
          type="button"
          onClick={connectWallet}
          disabled={isConnecting || mustChangePassword}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isConnecting ? "Menghubungkan..." : "Hubungkan Wallet"}
        </button>
      ),
    },
    {
      title: "Tautkan wallet dan klaim Kartu Pemilih Digital",
      desc: mintPending
        ? "Mint NFT sedang menunggu konfirmasi blockchain."
        : nftReady
          ? "Student NFT aktif. Akun siap mengikuti voting."
          : walletBound
            ? "Wallet sudah tertaut, lanjutkan klaim Student NFT."
            : "Tautkan wallet ke NIM, lalu klaim Student NFT.",
      state: !isConnected || mustChangePassword ? "locked" : nftReady ? "done" : "active",
      action: <LinkButton href="/bind-wallet">Buka Tautkan Wallet</LinkButton>,
    },
    {
      title: "Mulai voting",
      desc: nftReady ? "Pilih sesi aktif dan kirim suara Anda." : "Voting terbuka setelah wallet dan Student NFT siap.",
      state: nftReady ? "active" : "locked",
      action: <LinkButton href="/vote">Ke Halaman Voting</LinkButton>,
    },
  ] as const;

  return (
    <div className="min-h-screen bg-dark-900 px-4 pb-12 pt-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Persiapan Voting</h1>
          <p className="mt-2 text-sm text-gray-400">
            Ikuti langkah berikut sampai akun siap mengirim suara ke blockchain.
          </p>
        </div>

        <div className="space-y-3">
          {steps.map((step) => (
            <div key={step.title} className={`rounded-2xl border p-4 ${getStepClassName(step.state as StepState)}`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 gap-3">
                  <StepBadge state={step.state as StepState} />
                  <div className="min-w-0">
                    <h2 className="font-bold text-white">{step.title}</h2>
                    <p className="mt-1 break-words text-sm opacity-80">{step.desc}</p>
                  </div>
                </div>
                <div className="shrink-0">{step.action}</div>
              </div>
            </div>
          ))}
        </div>

        {statusLoading && (
          <p className="mt-4 text-center text-xs text-gray-500">Memeriksa status wallet dan NFT...</p>
        )}
      </div>
    </div>
  );
}

function LinkButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
    >
      {children}
    </Link>
  );
}
