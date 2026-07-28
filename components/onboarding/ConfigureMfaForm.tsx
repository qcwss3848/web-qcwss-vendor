"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

const SETUP_KEY = "JBSWY3DPEHPK3PXP";
const BACKUP_CODES = ["7A4K-2M9P", "3R8N-5L6Q", "9C2T-4X7W", "1F6D-8H3J"];
const QR_SIZE = 29;

function isFinderCell(row: number, column: number, top: number, left: number) {
  if (row < top || row > top + 6 || column < left || column > left + 6) return false;
  const localRow = row - top;
  const localColumn = column - left;
  const edge = localRow === 0 || localRow === 6 || localColumn === 0 || localColumn === 6;
  const center = localRow >= 2 && localRow <= 4 && localColumn >= 2 && localColumn <= 4;
  return edge || center;
}

function isFinderArea(row: number, column: number) {
  return (
    (row <= 7 && column <= 7) ||
    (row <= 7 && column >= QR_SIZE - 8) ||
    (row >= QR_SIZE - 8 && column <= 7)
  );
}

function SimulatedQrCode() {
  const cells: React.ReactNode[] = [];

  for (let row = 0; row < QR_SIZE; row += 1) {
    for (let column = 0; column < QR_SIZE; column += 1) {
      const finder =
        isFinderCell(row, column, 0, 0) ||
        isFinderCell(row, column, 0, QR_SIZE - 7) ||
        isFinderCell(row, column, QR_SIZE - 7, 0);
      const dataCell =
        !isFinderArea(row, column) &&
        ((row * 17 + column * 31 + row * column * 7 + SETUP_KEY.charCodeAt((row + column) % SETUP_KEY.length)) %
          11 <
          5);

      if (finder || dataCell) {
        cells.push(<rect key={`${row}-${column}`} x={column} y={row} width="1" height="1" />);
      }
    }
  }

  return (
    <svg
      viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`}
      role="img"
      aria-label="Simulated authenticator setup QR code"
      className="h-[124px] w-[124px] bg-white"
      shapeRendering="crispEdges"
    >
      <rect x="-2" y="-2" width={QR_SIZE + 4} height={QR_SIZE + 4} fill="white" />
      <g fill="black">{cells}</g>
    </svg>
  );
}

export default function ConfigureMfaForm({
  email,
  token,
  organization,
  invitedBy,
}: {
  email: string;
  token: string;
  organization: string;
  invitedBy: string;
}) {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const canVerify = code.length === 6;

  async function copySetupKey() {
    await navigator.clipboard.writeText(SETUP_KEY);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canVerify) return;

    const params = new URLSearchParams();
    if (token) params.set("token", token);
    params.set("email", email);
    params.set("organization", organization);
    params.set("invitedBy", invitedBy);
    router.push(`/verify?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10"
    >
      <div className="mb-8">
        <h2 className="mb-1 text-[20px] font-semibold tracking-[-0.025em]">
          Configure multi-factor authentication
        </h2>
        <p className="text-[16px] text-[#344054]">
          Secure your account with MFA to protect vendor data and assessments.
        </p>
      </div>

      <div className="mb-8 flex justify-center">
        <SimulatedQrCode />
      </div>

      <div>
        <p className="mb-1 text-[14px]">Can&apos;t scan the code? Use the manual setup key.</p>
        <div className="flex h-11 items-center rounded-xl bg-[#eef0f3] px-3">
          <code className="min-w-0 flex-1 truncate font-sans text-[14px]">{SETUP_KEY}</code>
          <button
            type="button"
            onClick={copySetupKey}
            className="ml-3 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#344054] transition hover:bg-white"
            aria-label="Copy manual setup key"
          >
            {copied ? <FiCheck className="text-[#087cbd]" size={18} /> : <FiCopy size={17} />}
          </button>
        </div>
        <p className="mt-2 h-4 text-right text-[12px] text-[#087cbd]" aria-live="polite">
          {copied ? "Setup key copied" : ""}
        </p>
      </div>

      <div className="my-4 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[#e4e7ec]" />
        <span className="text-[11px] text-[#98a2b3]">THEN</span>
        <span className="h-px flex-1 bg-[#e4e7ec]" />
      </div>

      <div>
        <label className="mb-2 block text-[14px] font-semibold" htmlFor="authenticator-code">
          Enter the 6-digit code
        </label>
        <input
          id="authenticator-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="Enter authenticator code"
          className="h-11 w-full rounded-xl border border-[#e4e7ec] px-3 text-[14px] tracking-[0.18em] outline-none transition placeholder:tracking-normal placeholder:text-[#98a2b3] focus:border-[#087cbd] focus:ring-2 focus:ring-[#087cbd]/10"
        />
      </div>

      <button
        type="submit"
        disabled={!canVerify}
        className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#087cbd] text-[14px] font-semibold text-white transition hover:bg-[#066da7] disabled:cursor-not-allowed disabled:bg-[#eef0f3] disabled:text-[#98a2b3]"
      >
        Verify Code
      </button>

      <section className="mt-8 rounded-xl border border-[#f0f1f2] bg-[#f7f7f8] p-3">
        <h3 className="text-[14px] font-medium">Save your backup codes.</h3>
        <p className="mb-3 text-[14px] text-[#667085]">
          If you lose access to your authenticator, you&apos;ll need these to sign in.
        </p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BACKUP_CODES.map((backupCode) => (
            <li
              className="rounded-lg border border-[#e4e7ec] bg-white px-2 py-2 text-center font-mono text-[13px]"
              key={backupCode}
            >
              {backupCode}
            </li>
          ))}
        </ul>
      </section>
    </form>
  );
}
