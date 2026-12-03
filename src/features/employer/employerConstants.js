export const EMPLOYER_REGISTER_DEFAULT_VALUES = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  designation: "",
  phone: "",

  company: {
    name: "",
    website: "",
    industry: "",
    companySize: "",
    headquarters: "",
    foundedYear: "",
    description: "",
  },
};

export const EMPLOYER_VERIFICATION_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const EMPLOYER_VERIFICATION_POLLING_INTERVAL = 10000;
