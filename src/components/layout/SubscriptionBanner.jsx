import { Banner } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { day } from "@/utils/format";

/** Trial / expired / suspended notice. Only the owner is told to open Billing. */
export default function SubscriptionBanner() {
  const { me, can } = useAuth();
  const state = me.org?.state;
  const owner = can("billing.manage");
  if (state === "trial") {
    return <Banner>Free trial ends {day(me.org.ends)}.{owner && " Choose a plan under Billing to keep going."}</Banner>;
  }
  if (state === "expired" || state === "suspended") {
    return (
      <Banner tone="bad">
        {state === "suspended" ? "This dairy is suspended." : "Subscription expired."} You can view records but not add or change anything.
        {owner && " Renew under Billing."}
      </Banner>
    );
  }
  return null;
}
