import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "./employerConstants";

export const getEmployerProfileFormValues = (profile) => {
  const {
    user,
    designation,
    phone,
    company,
    companyInformation,
    verification,
  } = profile ?? {};

  const companyDetails =
    verification?.status === STATUS.APPROVED ? company : companyInformation;

  return {
    name: user?.name ?? "",
    designation: designation ?? "",
    phone: phone ?? "",

    company: {
      name: companyDetails?.name ?? "",
      website: companyDetails?.website ?? "",
      industry: companyDetails?.industry ?? "",
      companySize: companyDetails?.companySize ?? "",
      headquarters: companyDetails?.headquarters ?? "",
      foundedYear: companyDetails?.foundedYear ?? "",
      description: companyDetails?.description ?? "",
    },
  };
};
