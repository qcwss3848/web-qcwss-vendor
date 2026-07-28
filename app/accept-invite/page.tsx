import OnboardingFrame from "@/components/onboarding/OnboardingFrame";
import Link from "next/link";
import { FiClock, FiMail } from "react-icons/fi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback: string) {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const invitation = {
    invitedBy: value(params.invitedBy, "Wilson Corp"),
    invitee: value(params.invitee, "Benjamin Wilson"),
    organization: value(params.organization, "Adelanaofficial Enterprises"),
    email: value(params.email, "adelanaofficial@gmail.com"),
    expiresIn: value(params.expiresIn, "24 hours"),
    token: value(params.token, ""),
  };

  const createAccountParams = new URLSearchParams();
  if (invitation.token) createAccountParams.set("token", invitation.token);
  createAccountParams.set("email", invitation.email);
  createAccountParams.set("organization", invitation.organization);
  createAccountParams.set("invitedBy", invitation.invitedBy);
  const createAccountHref = `/create-account?${createAccountParams.toString()}`;

  return (
    <OnboardingFrame activeStep={1}>
      <section className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10 sm:py-10">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-full border border-[#d9e0e8] text-[#344054]">
              <FiMail size={27} aria-hidden="true" />
            </span>
            <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.025em]">
              You have been invited!
            </h2>
            <p className="mx-auto max-w-[450px] text-[16px] leading-6">
              <strong>{invitation.invitedBy}</strong> has invited you to join their supplier
              <br className="hidden sm:block" /> assurance programme via the QCSS ecosystem.
            </p>
          </div>

          <div className="mb-8 overflow-hidden rounded-xl border border-[#eaecf0]">
            <div className="bg-[#f5f6f7] px-3 py-2 text-[14px] font-medium text-[#344054]">
              Invitation Info
            </div>
            <dl className="px-3">
              {[
                ["Invited by", invitation.invitedBy],
                ["Invitee", invitation.invitee],
                ["Vendor Organization", invitation.organization],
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
            environment. QCSS gives you the tooling to assess it; Acme Corporation only sees the
            resulting assurance summary — never your credentials, hostnames, or internal findings
            detail.
          </div>

          <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[14px] italic text-[#667085]">
              <FiClock size={17} aria-hidden="true" />
              <span>
                Invite expires in <strong className="text-[#344054]">{invitation.expiresIn}</strong>.
              </span>
            </p>
            <Link
              href={createAccountHref}
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#087cbd] px-7 text-[16px] font-semibold text-white transition hover:bg-[#066da7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087cbd]"
            >
              Activate Account
            </Link>
          </div>
      </section>
    </OnboardingFrame>
  );
}
