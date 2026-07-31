"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import React from "react";
import { FiAlertCircle, FiClock, FiLoader, FiMail } from "react-icons/fi";
import { acceptVendorInvite, ApiError } from "@/lib/api";

type Props = {
  token: string;
  invitedBy: string;
  invitee: string;
};

function invitationErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "This invitation link is invalid or has expired.";
    if (error.status === 409) return error.message || "This invitation has already been used.";
    return error.message || "We could not validate this invitation.";
  }

  if (error instanceof Error && error.name === "AbortError") {
    return "Invitation validation timed out. Please try again.";
  }

  return "We could not validate this invitation. Please check your connection and try again.";
}

function InvitationState({
  icon,
  title,
  message,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
}) {
  return (
    <section className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-16 text-center sm:px-10">
      <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#d9e0e8] text-[#344054]">
        {icon}
      </span>
      <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.025em]">{title}</h2>
      <p className="mx-auto max-w-[430px] text-[15px] leading-6 text-[#667085]">{message}</p>
    </section>
  );
}

export default function AcceptInviteContent({ token, invitedBy, invitee }: Props) {
  const invitationQuery = useQuery({
    queryKey: ["vendor-onboarding", "accept-invite", token],
    queryFn: () => acceptVendorInvite(token),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
  });

  React.useEffect(() => {
    const registrationToken = invitationQuery.data?.vendor_registration_token;
    if (!registrationToken) return;

    sessionStorage.setItem("vendor_registration_token", registrationToken);
  }, [invitationQuery.data?.vendor_registration_token]);

  if (!token) {
    return (
      <InvitationState
        icon={<FiAlertCircle size={27} aria-hidden="true" />}
        title="Invitation link is incomplete"
        message="No invitation token was found in this link. Please open the latest invitation email sent to you."
      />
    );
  }

  if (invitationQuery.isPending) {
    return (
      <InvitationState
        icon={<FiLoader className="animate-spin" size={27} aria-hidden="true" />}
        title="Validating your invitation"
        message="Please wait while we securely verify your vendor invitation."
      />
    );
  }

  if (invitationQuery.isError) {
    return (
      <section className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-16 text-center sm:px-10">
        <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#f4c7c3] bg-[#fff7f6] text-[#d92d20]">
          <FiAlertCircle size={27} aria-hidden="true" />
        </span>
        <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.025em]">
          Invitation could not be accepted
        </h2>
        <p className="mx-auto mb-6 max-w-[430px] text-[15px] leading-6 text-[#667085]">
          {invitationErrorMessage(invitationQuery.error)}
        </p>
        <button
          type="button"
          onClick={() => invitationQuery.refetch()}
          className="inline-flex h-11 items-center justify-center rounded-full bg-[#087cbd] px-6 text-[14px] font-semibold text-white transition hover:bg-[#066da7]"
        >
          Try Again
        </button>
      </section>
    );
  }

  const invitation = invitationQuery.data;
  const resolvedInvitee = invitee || invitation.email;
  const createAccountParams = new URLSearchParams({
    email: invitation.email,
    organization: invitation.vendor_name,
    invitedBy,
  });

  return (
    <section className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-full border border-[#d9e0e8] text-[#344054]">
          <FiMail size={27} aria-hidden="true" />
        </span>
        <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.025em]">
          You have been invited!
        </h2>
        <p className="mx-auto max-w-[450px] text-[16px] leading-6">
          <strong>{invitedBy}</strong> has invited you to join their supplier
          <br className="hidden sm:block" /> assurance programme via the QCSS ecosystem.
        </p>
      </div>

      <div className="mb-8 overflow-hidden rounded-xl border border-[#eaecf0]">
        <div className="bg-[#f5f6f7] px-3 py-2 text-[14px] font-medium text-[#344054]">
          Invitation Info
        </div>
        <dl className="px-3">
          {[
            ["Invited by", invitedBy],
            ["Invitee", resolvedInvitee],
            ["Vendor Organization", invitation.vendor_name],
            ["Your Email", invitation.email],
          ].map(([label, detail], index) => (
            <div
              className={`flex flex-col gap-1 py-3.5 text-[14px] sm:flex-row sm:items-center sm:justify-between ${
                index < 3 ? "border-b border-[#d9e0e8]" : ""
              }`}
              key={label}
            >
              <dt className="text-[#667085]">{label}</dt>
              <dd className="font-medium text-[#101828] sm:text-right">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mb-8 rounded-xl border border-[#f0f1f2] bg-[#f7f7f8] px-4 py-4 text-center text-[14px] leading-5 text-[#667085]">
        <strong className="text-[#101828]">What this means.</strong> You own and operate your own
        environment. QCSS gives you the tooling to assess it; the inviting customer only sees the
        resulting assurance summary—not your credentials, hostnames, or internal findings detail.
      </div>

      <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-[14px] italic text-[#667085]">
          <FiClock size={17} aria-hidden="true" />
          <span>
            Registration session expires in <strong className="text-[#344054]">24 hours</strong>.
          </span>
        </p>
        <Link
          href={`/create-account?${createAccountParams.toString()}`}
          className="inline-flex h-12 items-center justify-center rounded-full bg-[#087cbd] px-7 text-[16px] font-semibold text-white transition hover:bg-[#066da7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087cbd]"
        >
          Activate Account
        </Link>
      </div>
    </section>
  );
}
