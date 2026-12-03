import { useCurrentUser } from "@/hooks/useCurrentUser";

import { useGetEmployerProfileQuery } from "@/features/employer/employerApi";

import { EMPLOYER_VERIFICATION_STATUS } from "@/features/employer/employerConstants";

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
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const status = isEmployer ? profile?.verification?.status : undefined;

  return {
    profile: isEmployer ? profile : undefined,
    status,
    isEmployer,
    isApproved: status === EMPLOYER_VERIFICATION_STATUS.APPROVED,
    isPending: status === EMPLOYER_VERIFICATION_STATUS.PENDING,
    isRejected: status === EMPLOYER_VERIFICATION_STATUS.REJECTED,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}
