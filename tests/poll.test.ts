import { expect, it } from "vitest";
import {
  encodePoll,
  decodePoll,
  pollCounts,
  validPoll,
} from "../src/domain/poll";
it("validates anonymous local votes and readonly snapshots without private fields", () => {
  const poll = {
    version: 1 as const,
    question: "Hội mình đi đâu?",
    options: ["Cà phê", "Bida", "Music box"],
    votes: [0, 1, 0],
  };
  expect(pollCounts(poll)).toEqual([2, 1, 0]);
  expect(decodePoll(encodePoll(poll))).toEqual(poll);
  expect(validPoll({ ...poll, votes: [9] })).toBe(false);
  expect(validPoll({ ...poll, location: [21, 105] })).toBe(false);
  expect(decodePoll("broken")).toBeNull();
});
