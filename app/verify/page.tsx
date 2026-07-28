import OnboardingFrame from "@/components/onboarding/OnboardingFrame";
import VerifyProfileForm from "@/components/onboarding/VerifyProfileForm";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback = "") {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function VerifyProfilePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const email = value(params.email, "adelanaofficial@gmail.com");
  const token = value(params.token);
  const organization = value(params.organization, "Adelanaofficial Enterprises");
  const invitedBy = value(params.invitedBy, "Wilson Corp");

  return (
    <OnboardingFrame activeStep={4}>
      <VerifyProfileForm
        email={email}
        token={token}
        initialOrganization={organization}
        invitedBy={invitedBy}
      />
    </OnboardingFrame>
  );
}
