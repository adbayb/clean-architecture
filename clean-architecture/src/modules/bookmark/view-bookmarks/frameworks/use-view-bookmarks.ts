import { useMemo, useSyncExternalStore } from "react";
import { useBookmarkGateway } from "../../bookmark";
import { createViewBookmarksSnapshot } from "./view-bookmarks-snapshot";

export const useViewBookmarks = () => {
	const gateway = useBookmarkGateway();

	const getSnapshot = useMemo(() => {
		return createViewBookmarksSnapshot(gateway);
	}, [gateway]);

	const bookmarks = useSyncExternalStore(gateway.subscribe, getSnapshot, getSnapshot);

	return { bookmarks, getSnapshot };
};
