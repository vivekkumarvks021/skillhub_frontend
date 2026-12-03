import { useCurrentUser } from "@/hooks/useCurrentUser";

import { useGetEmployerProfileQuery } from "@/features/employer/employerApi";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";

export function useEmployerVerification() {
  const { data: user } = useCurrentUser();

  const isEmployer = user?.role === "employer";

  const {
    data: profile,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEmployerProfileQuery(undefined, {
    skip: !isEmployer,
  });

  const status = isEmployer ? profile?.verification?.status : undefined;

  return {
    profile: isEmployer ? profile : undefined,

    status,
    isEmployer,

    isApproved: status === STATUS.APPROVED,
    isPending: status === STATUS.PENDING,
    isRejected: status === STATUS.REJECTED,

    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}
