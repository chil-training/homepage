const decline = "Prefer not to say";

export const ediFields = [
  ["gender", "Gender", ["Male", "Female", decline]],
  ["sexualOrientation", "Sexual Orientation", [
    "Bisexual", "Gay Man", "Gay Woman/Lesbian", "Heterosexual/Straight", "Other", decline,
  ]],
  ["ethnicOrigin", "Ethnic Origin", [
    "Arab", "Asian", "Black", "Mixed", "Not known", "White British", "White - Other", decline,
  ]],
  ["disability", "Do you consider yourself as someone living with a disability?", ["Yes", "No", decline]],
];

export function completeEdi(data) {
  return ediFields.every(([key, , options]) => options.includes(data?.[key]));
}
