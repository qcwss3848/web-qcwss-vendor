import AcceptInviteContent from "@/components/onboarding/AcceptInviteContent";
import OnboardingFrame from "@/components/onboarding/OnboardingFrame";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(param: string | string[] | undefined, fallback = "") {
  return typeof param === "string" && param.trim() ? param : fallback;
}

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  return (
    <OnboardingFrame activeStep={1}>
      <AcceptInviteContent
        token={value(params.token)}
        invitedBy={value(params.invitedBy, "Your customer")}
        invitee={value(params.invitee)}
      />
    </OnboardingFrame>
  );
}
