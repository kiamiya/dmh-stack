import { describe, expect, it } from "vitest";
import type { Location } from "react-router-dom";
import { openProspectLinkState, prospectRecordLink } from "./navigation";

const here = { pathname: "/prospects", search: "", hash: "", state: null, key: "k" } as Location;

describe("prospectRecordLink", () => {
  it("prospect rattaché à un contact : fiche contact, sans panneau", () => {
    expect(prospectRecordLink({ id: "p1", contact_id: "c1" }, here)).toEqual({ to: "/contacts/c1" });
  });

  it("sans contact : repli sur l'ancien panneau prospect", () => {
    expect(prospectRecordLink({ id: "p1", contact_id: null }, here)).toEqual({
      to: "/prospects/p1",
      state: openProspectLinkState(here),
    });
  });
});
