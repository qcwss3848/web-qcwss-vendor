import ConfigureMfaForm from "@/components/onboarding/ConfigureMfaForm";
import OnboardingFrame from "@/components/onboarding/OnboardingFrame";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback = "") {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function ConfigureMfaPage({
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
    <OnboardingFrame activeStep={3}>
      <ConfigureMfaForm
        email={email}
        token={token}
        organization={organization}
        invitedBy={invitedBy}
      />
    </OnboardingFrame>
  );
}
