// Following and completed are mutually exclusive; priority and dates are unchanged.
export const followUpUpdate = (followUp: boolean) =>
  followUp ? { followUp: true, completed: false } : { followUp: false };

export const completionFollowUpUpdate = (data: { completed?: boolean; followUp?: boolean }) =>
  data.completed === true ? false : data.followUp;