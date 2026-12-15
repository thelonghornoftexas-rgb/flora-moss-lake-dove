import type { RoleId } from "@/lib/shiproom/types";

export type OfficerMeta = {
  id: RoleId;
  seat: string;
  title: string;
  mandate: string;
};

export const OFFICERS: readonly OfficerMeta[] = [
  {
    id: "ceo",
    seat: "01",
    title: "Chief executive",
    mandate: "Would a stranger understand what this is, who it is for, and why it should ship?",
  },
  {
    id: "cto",
    seat: "02",
    title: "Chief technology",
    mandate: "Will this Bolt codebase still make sense after the demo, or is it one prompt away from breaking?",
  },
  {
    id: "cfo",
    seat: "03",
    title: "Chief financial",
    mandate: "What burns money once real people use it, and does the pricing story cover that?",
  },
  {
    id: "security",
    seat: "04",
    title: "Security",
    mandate: "What can an outsider already take from the code and the database?",
  },
  {
    id: "legal",
    seat: "05",
    title: "US legal",
    mandate: "Do you have the policies required before people in the United States use this?",
  },
];
