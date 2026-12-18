import assert from "node:assert/strict";
import test from "node:test";
import { classifyMemberRole, groupCurrentMembers } from "../src/lib/member-groups.ts";

test("classifies Korean degree variants without changing the display role", () => {
  for (const role of ["박사 과정", "박사과정", "석박 통합 과정", "석·박사 통합 과정"]) {
    assert.equal(classifyMemberRole(role), "doctoral");
  }
  for (const role of ["석사 과정", "석사과정 (파트)"]) {
    assert.equal(classifyMemberRole(role), "master");
  }
  assert.equal(classifyMemberRole("학부 연구생"), "undergraduate");
  assert.equal(classifyMemberRole("연구원"), "other");
});

test("sorts degree groups, preserves sheet order within each group and puts lab head first", () => {
  const members = [
  {
    "name": "주세윤",
    "role": "학부연구생"
  },
  {
    "name": "표아진",
    "role": "박사 과정"
  },
  {
    "name": "김혜선",
    "role": "석사과정 (파트)"
  },
  {
    "name": "김민균",
    "role": "박사 과정"
  },
  {
    "name": "이순형",
    "role": "석박 통합 과정",
    "isLabHead": true
  },
  {
    "name": "김경빈",
    "role": "석사 과정"
  },
  {
    "name": "이승우",
    "role": "석사 과정"
  },
  {
    "name": "안태영",
    "role": "석사 과정"
  },
  {
    "name": "위동현",
    "role": "석사 과정"
  },
  {
    "name": "조용원",
    "role": "박사 과정"
  },
  {
    "name": "기타",
    "role": "연구원"
  }
];
  const original = structuredClone(members);
  const groups = groupCurrentMembers(members);
  assert.deepEqual(groups.map(group => [group.key, group.members.map(member => member.name)]), [
  [
    "doctoral",
    [
      "이순형",
      "표아진",
      "김민균",
      "조용원"
    ]
  ],
  [
    "master",
    [
      "김혜선",
      "김경빈",
      "이승우",
      "안태영",
      "위동현"
    ]
  ],
  [
    "undergraduate",
    [
      "주세윤"
    ]
  ],
  [
    "other",
    [
      "기타"
    ]
  ]
]);
  assert.deepEqual(members, original);
  assert.equal(groups.flatMap(group => group.members).length, members.length);
});

test("empty groups are omitted and future members join the correct degree group", () => {
  assert.deepEqual(groupCurrentMembers([]), []);
  const groups = groupCurrentMembers([{ name: "new", role: "박사 과정", period: "2027.03" }]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].key, "doctoral");
  assert.equal(groups[0].members[0].name, "new");
});
