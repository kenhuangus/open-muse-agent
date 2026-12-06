export type ItineraryDay = {
  day: number;
  location: string;
  activities: string[];
};

export function buildTripItinerary(input: {
  destination: string;
  days: number;
  interests?: string[];
}) {
  const days = Math.max(1, Math.min(input.days, 14));
  const interests = input.interests?.length ? input.interests : ["sightseeing", "food"];
  const plan: ItineraryDay[] = [];
  for (let d = 1; d <= days; d++) {
    plan.push({
      day: d,
      location: input.destination,
      activities: [
        `${interests[(d - 1) % interests.length]} in ${input.destination}`,
        d === 1 ? "Arrive and check in" : `Day ${d} exploration`,
      ],
    });
  }
  return {
    title: `${input.destination} itinerary (${days} days)`,
    destination: input.destination,
    days: plan,
    markdown: [
      `# ${input.destination} itinerary`,
      "",
      ...plan.flatMap((day) => [
        `## Day ${day.day}`,
        ...day.activities.map((a) => `- ${a}`),
        "",
      ]),
    ].join("\n"),
  };
}
