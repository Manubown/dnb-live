// Placeholder data used by the dashboard in step 1.
// Replaced by real DB queries in step 2.

import type { Event } from "@/lib/db/schema";

const today = new Date();
function inDays(days: number, hours = 23, mins = 0): Date {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  d.setHours(hours, mins, 0, 0);
  return d;
}

export const sampleEvents: Event[] = [
  {
    id: "sample-026",
    catalogYear: 2025,
    catalogNumber: 26,
    status: "published",
    headliner: "Goldie b2b Ultra Naté",
    subtitle: null,
    venueName: "Fabric",
    venueAddress: "77a Charterhouse St · London EC1",
    startsAt: inDays(9, 23, 0),
    endsAt: inDays(10, 6, 0),
    ticketUrl: "https://ra.co",
    notes: null,
    currentRevisionId: null,
    createdBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  },
  {
    id: "sample-027",
    catalogYear: 2025,
    catalogNumber: 27,
    status: "published",
    headliner: "Chase & Status",
    subtitle: "RTRN II Jungle",
    venueName: "Drumsheds",
    venueAddress: "Meridian Water · London N18",
    startsAt: inDays(16, 22, 0),
    endsAt: inDays(17, 6, 0),
    ticketUrl: "https://dice.fm",
    notes: null,
    currentRevisionId: null,
    createdBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  },
  {
    id: "sample-028",
    catalogYear: 2025,
    catalogNumber: 28,
    status: "published",
    headliner: "Hyroglifics",
    subtitle: "all night long",
    venueName: "Phonox",
    venueAddress: "418 Brixton Rd · London SW9",
    startsAt: inDays(21, 23, 0),
    endsAt: inDays(22, 4, 0),
    ticketUrl: "https://ra.co",
    notes: null,
    currentRevisionId: null,
    createdBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  },
  {
    id: "sample-029",
    catalogYear: 2025,
    catalogNumber: 29,
    status: "draft",
    headliner: "Andy C × Charlie Tee",
    subtitle: null,
    venueName: null,
    venueAddress: null,
    startsAt: inDays(30, 21, 0),
    endsAt: null,
    ticketUrl: null,
    notes: null,
    currentRevisionId: null,
    createdBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  },
];
