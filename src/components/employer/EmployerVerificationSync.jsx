import { useCurrentUser } from "@/hooks/useCurrentUser";

import { useGetEmployerProfileQuery } from "@/features/employer/employerApi";

import {
  EMPLOYER_VERIFICATION_STATUS as STATUS,
  EMPLOYER_VERIFICATION_POLLING_INTERVAL,
} from "@/features/employer/employerConstants";

function EmployerProfileSync() {
  const { data: profile } = useGetEmployerProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const isPending = profile?.verification?.status === STATUS.PENDING;

  useGetEmployerProfileQuery(undefined, {
    pollingInterval: isPending ? EMPLOYER_VERIFICATION_POLLING_INTERVAL : 0,

    skipPollingIfUnfocused: true,
  });

  return null;
}

export default function EmployerVerificationSync() {
  const { data: user } = useCurrentUser();

  if (user?.role !== "employer") {
    return null;
  }

  return <EmployerProfileSync />;
}
