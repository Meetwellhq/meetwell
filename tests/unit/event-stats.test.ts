import { describe, expect, it } from "vitest";
import { hasActivity, readEventStats, speakerLine, statTiles } from "@/lib/event-stats";

describe("event stats", () => {
  const stats = readEventStats({
    page_views: "40", page_scans: 12, card_views: 30, card_scans: 1, saves: 9, signups: 5, signups_published: 2,
    speakers: 20, speakers_with_photo: 14, member_speakers: 3, conversations: 1, payments: 0,
    top: [{ name: "Ada Obi", kind: "card", opens: 7, scans: 0, saves: 3 }],
  })!;

  it("reads the database's answer, counts as numbers", () => {
    expect(stats.page_views).toBe(40);
    expect(readEventStats(null)).toBeNull();
    expect(readEventStats({})?.top).toEqual([]);
  });

  it("words the tiles plainly", () => {
    const tiles = statTiles(stats);
    expect(tiles.map((t) => [t.label, t.value, t.detail])).toEqual([
      ["Event page visits", 52, "12 from the QR code"],
      ["Speaker cards opened", 31, "1 badge scan"],
      ["Contacts saved", 9, "Save contact taps on speaker cards"],
      ["Joined Meetwell", 5, "2 made their own card"],
      ["Speakers ready", 14, "of 20 speakers have a photo"],
      ["Mentoring started", 1, "Conversations started from this page"],
    ]);
    expect(speakerLine(stats.top[0])).toBe("7 opens · 3 saves");
    expect(hasActivity(stats)).toBe(true);
    expect(hasActivity(readEventStats({})!)).toBe(false);
  });
});
