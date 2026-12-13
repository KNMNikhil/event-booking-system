import type { EventDto } from '@ebs/shared';
import { Rail } from './Rail';

/** The soonest bookable event of each kind: a little of everything, in date order. */
function curated(events: EventDto[]) {
  const seen = new Set<string>();
  return events.filter((event) => {
    if (event.seatsAvailable === 0 || seen.has(event.category)) return false;
    seen.add(event.category);
    return true;
  });
}

/** The rows on the "For you" page. `sectionLink` keeps the chosen city. */
export function Showcase({
  events,
  sectionLink,
}: {
  events: EventDto[];
  sectionLink: (category: string) => string;
}) {
  const of = (category: string) => events.filter((event) => event.category === category);

  return (
    <>
      <Rail title="Curated for you" events={curated(events)} auto />
      <Rail title="Now showing" events={of('movies')} to={sectionLink('movies')} tall />
      <Rail title="On stage" events={of('theatre')} to={sectionLink('theatre')} />
      <Rail title="At the table" events={of('dining')} to={sectionLink('dining')} />
    </>
  );
}
