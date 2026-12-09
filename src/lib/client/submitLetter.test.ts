import { messageForStatus } from "./submitLetter";

it.each([
  [413, "Please try a different photo."],
  [429, "Too many letters right now. Try again in an hour."],
  [422, "I can't read this letter. Please show someone you trust."],
  [502, "I can't read this letter. Please show someone you trust."],
  [400, "Please try a different photo."],
])("status %i → %s", (status, msg) => expect(messageForStatus(status)).toBe(msg));
