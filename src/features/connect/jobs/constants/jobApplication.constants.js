export const JOB_APPLICATION_STATUS = {
  APPLIED: "applied",
  UNDER_REVIEW: "under_review",
  SHORTLISTED: "shortlisted",
  INTERVIEW_SCHEDULED: "interview_scheduled",
  REJECTED: "rejected",
  HIRED: "hired",
  WITHDRAWN: "withdrawn",
};

export const WITHDRAWABLE_STATUSES = [
  "applied",
  "under_review",
  "shortlisted",
  "interview_scheduled",
];

export const APPLICATION_STATUS_TRANSITIONS = {
  applied: ["under_review", "shortlisted", "rejected"],
  under_review: ["shortlisted", "rejected"],
  shortlisted: ["hired", "rejected"],
  interview_scheduled: ["hired", "rejected"],
  hired: [],
  rejected: [],
  withdrawn: [],
};
