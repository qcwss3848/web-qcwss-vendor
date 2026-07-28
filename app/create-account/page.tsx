import CreateAccountForm from "@/components/onboarding/CreateAccountForm";
import OnboardingFrame from "@/components/onboarding/OnboardingFrame";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback = "") {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function CreateAccountPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const email = value(params.email, "adelanaofficial@gmail.com");
  const token = value(params.token);
  const organization = value(params.organization, "Adelanaofficial Enterprises");
  const invitedBy = value(params.invitedBy, "Wilson Corp");
  const backParams = new URLSearchParams();

  if (token) backParams.set("token", token);
  backParams.set("email", email);
  backParams.set("organization", organization);
  backParams.set("invitedBy", invitedBy);

  return (
    <OnboardingFrame activeStep={2}>
      <CreateAccountForm
        email={email}
        token={token}
        organization={organization}
        invitedBy={invitedBy}
        backHref={`/accept-invite?${backParams.toString()}`}
      />
    </OnboardingFrame>
  );
}
