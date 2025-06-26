import { fetchTimelineData } from "./server-data";
import TimelinePage from "./timeline-client";

export default async function TimelinePageServer() {
	const { locations, avatars } = await fetchTimelineData();
	return <TimelinePage initialLocations={locations} initialAvatars={avatars} />;
}
