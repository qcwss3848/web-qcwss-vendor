import Image from "next/image";
import { FiChevronRight } from "react-icons/fi";

const steps = ["Invitation", "Create Account", "Configure MFA", "Verify", "Complete"];

export default function OnboardingFrame({
  activeStep,
  children,
}: {
  activeStep: number;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#fafafa] px-5 py-12 text-[#101828] sm:px-8 lg:py-[100px]">
      <div className="mx-auto w-full max-w-[640px]">
        <header className="mb-9 flex min-w-0 items-center gap-4">
          <Image
            src="/logo.png"
            alt="QCSS"
            width={100}
            height={33}
            className="h-auto w-[100px] shrink-0"
            priority
          />
          <h1 className="min-w-0 whitespace-nowrap text-[clamp(9px,2.5vw,16px)] font-semibold leading-tight tracking-[-0.025em]">
            Vendor Assurance &amp; Exposure Intelligence Platform (VAEIP)
          </h1>
        </header>

        <ol
          aria-label="Vendor onboarding progress"
          className="mb-8 flex items-center overflow-x-auto pb-2 text-[13px] text-[#667085] sm:text-[14px]"
        >
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isComplete = stepNumber < activeStep || (activeStep === 1 && stepNumber === 1);
            const isActive = stepNumber === activeStep && activeStep !== 1;

            return (
              <li className="flex shrink-0 items-center" key={step}>
                <span className="flex items-center gap-2">
                  <span
                    aria-current={isActive ? "step" : undefined}
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                      isComplete
                        ? "bg-[#087cbd] text-white"
                        : isActive
                          ? "bg-[#071d35] font-semibold text-white"
                          : "border border-[#d0d5dd] bg-white text-[#667085]"
                    }`}
                  >
                    {isComplete ? "✓" : stepNumber}
                  </span>
                  <span className={isActive || isComplete ? "text-[#344054]" : undefined}>
                    {step}
                  </span>
                </span>
                {index < steps.length - 1 ? (
                  <FiChevronRight className="mx-3 text-[#98a2b3]" size={15} aria-hidden="true" />
                ) : null}
              </li>
            );
          })}
        </ol>

        {children}
      </div>
    </main>
  );
}
