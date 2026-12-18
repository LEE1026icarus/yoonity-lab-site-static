import type { Member } from "./types";

const degreeGroups = [
  {
    "key": "doctoral",
    "label": "박사 및 석박사 통합 과정",
    "labelEn": "Doctoral Students"
  },
  {
    "key": "master",
    "label": "석사 과정",
    "labelEn": "Master’s Students"
  },
  {
    "key": "undergraduate",
    "label": "학부연구생",
    "labelEn": "Undergraduate Researchers"
  },
  {
    "key": "other",
    "label": "기타 연구원",
    "labelEn": "Other Researchers"
  }
] as const;

type DegreeGroup = (typeof degreeGroups)[number]["key"];

// Keep the Sheet's order within each degree, with the lab head first.
export function classifyMemberRole(role: string): DegreeGroup {
  const normalized = role.replace(/[\s·ㆍ./_-]/g, "").toLowerCase();
  if (normalized.includes("박사") || normalized.includes("석박") || normalized.includes("phd") || normalized.includes("doctoral")) return "doctoral";
  if (normalized.includes("석사") || normalized.includes("master")) return "master";
  if (normalized.includes("학부") || normalized.includes("undergraduate")) return "undergraduate";
  return "other";
}

export function groupCurrentMembers<T extends Pick<Member, "role" | "isLabHead">>(members: readonly T[]) {
  return degreeGroups.map(group => {
    const matching = members.filter(member => classifyMemberRole(member.role) === group.key);
    return {
      ...group,
      members: [...matching.filter(member => member.isLabHead), ...matching.filter(member => !member.isLabHead)],
    };
  }).filter(group => group.members.length > 0);
}
