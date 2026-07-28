import OnboardingFrame from "@/components/onboarding/OnboardingFrame";
import Link from "next/link";
import { FiArrowRight, FiCheck, FiCheckCircle } from "react-icons/fi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback: string) {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function CompletePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const email = value(params.email, "adelanaofficial@gmail.com");
  const organization = value(params.organization, "Adelanaofficial Enterprises");
  const contactName = value(params.contactName, "Ayomide Ogunlade");
  const invitedBy = value(params.invitedBy, "Wilson Corp");

  const completedItems = [
    { title: "Account Created", detail: email },
    { title: "MFA Enabled", detail: "Authenticator App Configured" },
    { title: "Profile Complete", detail: `${organization} • ${contactName}` },
    { title: "Linked to Customer", detail: `${invitedBy} • Data Processor` },
  ];

  return (
    <OnboardingFrame activeStep={5}>
      <section className="rounded-[23px] border border-[#eaecf0] bg-white px-5 py-10 sm:px-10">
        <div className="mb-8">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#20bf6b] text-white">
            <FiCheck size={29} strokeWidth={3} aria-hidden="true" />
          </span>
          <h2 className="mb-1 text-[20px] font-semibold tracking-[-0.025em]">Account activated!</h2>
          <p className="max-w-[520px] text-[16px] leading-6 text-[#344054]">
            You&apos;re now part of the QCSS assurance ecosystem. You can begin registering assets
            and executing assessments.
          </p>
        </div>

        <ul className="space-y-2">
          {completedItems.map((item) => (
            <li
              className="flex min-h-[66px] items-center gap-4 rounded-xl border border-[#e4e7ec] px-4 py-3"
              key={item.title}
            >
              <FiCheckCircle className="shrink-0 text-[#0787d1]" size={22} aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold">{item.title}</h3>
                <p className="truncate text-[12px] text-[#667085]">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-8 rounded-xl border border-[#f0f1f2] bg-[#f7f7f8] p-3">
          <h3 className="mb-2 text-[14px] font-medium">Next Steps.</h3>
          <ul className="list-disc pl-5 text-[14px] leading-5 text-[#667085]">
            <li>Register your assets in the Vendor Dashboard</li>
            <li>Execute a ShieldWise™ Exposure Analysis</li>
            <li>Review findings and begin remediation</li>
          </ul>
        </section>

        <Link
          href="/dashboard"
          className="mt-8 inline-flex h-11 w-full items-center justify-center gap-3 rounded-full bg-[#087cbd] text-[14px] font-semibold text-white transition hover:bg-[#066da7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087cbd]"
        >
          Go To Vendor Dashboard
          <FiArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </OnboardingFrame>
  );
}
