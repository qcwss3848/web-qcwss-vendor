"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { FiCheckCircle, FiEye, FiEyeOff, FiInfo } from "react-icons/fi";

type Props = {
  email: string;
  token: string;
  organization: string;
  invitedBy: string;
  backHref: string;
};

const requirements = [
  { label: "8 characters or more", test: (password: string) => password.length >= 8 },
  { label: "1 uppercase letter", test: (password: string) => /[A-Z]/.test(password) },
  { label: "1 lowercase letter", test: (password: string) => /[a-z]/.test(password) },
  { label: "1 number", test: (password: string) => /\d/.test(password) },
  {
    label: "1 special character",
    test: (password: string) => /[^A-Za-z0-9]/.test(password),
  },
];

function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  showInfo = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  showInfo?: boolean;
}) {
  const [visible, setVisible] = React.useState(false);

  return (
    <div>
      <label className="mb-2 flex items-center text-[14px] font-medium" htmlFor={id}>
        {label}<span className="text-[#087cbd]">*</span>
        {showInfo ? (
          <span title="Use at least eight characters, including uppercase, lowercase, a number, and a special character.">
            <FiInfo className="ml-1 text-[#c4ccd7]" size={14} aria-hidden="true" />
          </span>
        ) : null}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          className="h-11 w-full rounded-xl border border-[#e4e7ec] bg-white px-3 pr-11 text-[14px] outline-none transition placeholder:text-[#98a2b3] focus:border-[#087cbd] focus:ring-2 focus:ring-[#087cbd]/10"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#98a2b3] transition hover:text-[#667085]"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {visible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function CreateAccountForm({
  email,
  token,
  organization,
  invitedBy,
  backHref,
}: Props) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [confirmation, setConfirmation] = React.useState("");

  const requirementStates = requirements.map((requirement) => ({
    ...requirement,
    met: requirement.test(password),
  }));
  const passwordIsValid = requirementStates.every((requirement) => requirement.met);
  const passwordsMatch = confirmation.length > 0 && confirmation === password;
  const canSubmit = passwordIsValid && passwordsMatch;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const nextParams = new URLSearchParams();
    if (token) nextParams.set("token", token);
    nextParams.set("email", email);
    nextParams.set("organization", organization);
    nextParams.set("invitedBy", invitedBy);
    router.push(`/configure-mfa?${nextParams.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10 sm:py-10"
    >
      <div className="mb-8">
        <h2 className="mb-1 text-[20px] font-semibold tracking-[-0.025em]">Create your account</h2>
        <p className="text-[16px] text-[#344054]">
          Set up your credentials to access the QCSS Vendor Portal.
        </p>
      </div>

      <div className="space-y-8">
        <div>
          <label className="mb-2 block text-[14px] font-medium" htmlFor="contact-email">
            Contact Email<span className="text-[#087cbd]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            readOnly
            aria-readonly="true"
            className="h-11 w-full cursor-not-allowed rounded-xl border border-transparent bg-[#f7f8fa] px-4 text-[14px] text-[#667085] outline-none"
          />
        </div>

        <div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Enter password"
            showInfo
          />

          <div className="mt-5">
            <p className="mb-3 text-[13px] text-[#667085]">Password must have atleast:</p>
            <ul className="grid gap-x-8 gap-y-2 text-[12px] text-[#667085] sm:grid-cols-3">
              {requirementStates.map((requirement) => (
                <li
                  className={`flex items-center gap-1.5 ${
                    requirement.met ? "text-[#087cbd]" : ""
                  }`}
                  key={requirement.label}
                >
                  <FiCheckCircle size={13} aria-hidden="true" />
                  {requirement.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <PasswordField
            id="confirm-password"
            label="Confirm Password"
            value={confirmation}
            onChange={setConfirmation}
            placeholder="Confirm password"
          />
          {confirmation && !passwordsMatch ? (
            <p className="mt-2 text-[12px] text-[#d92d20]" role="alert">
              Passwords do not match.
            </p>
          ) : null}
        </div>
      </div>

      <p className="mt-8 text-[14px] leading-5">
        By signing up, you agree to{" "}
        <Link className="text-[#087cbd] underline" href="/vendor-terms">
          QCSS Vendor Terms
        </Link>{" "}
        and acknowledge our{" "}
        <Link className="text-[#087cbd] underline" href="/assurance-data-sharing-policy">
          Assurance Data Sharing Policy.
        </Link>
      </p>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={backHref}
          className="inline-flex h-11 items-center justify-center rounded-full border border-[#cbd3df] px-5 text-[14px] font-semibold text-[#344054] transition hover:bg-[#f8fafc]"
        >
          Go Back
        </Link>
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center rounded-full bg-[#087cbd] px-5 text-[14px] font-semibold text-white transition hover:bg-[#066da7] disabled:cursor-not-allowed disabled:bg-[#eef0f3] disabled:text-[#98a2b3]"
        >
          Create Account
        </button>
      </div>
    </form>
  );
}
