import { Button } from "../../../../shared/design-system";
import { useRemoveBookmark } from "./use-remove-bookmark";

export const RemoveBookmarkButton = ({
	onRemoved,
	productId,
}: {
	readonly onRemoved: (message: string) => void;
	readonly productId: string;
}) => {
	const controller = useRemoveBookmark(onRemoved);

	return (
		<Button
			onClick={() => {
				controller.execute(productId);
			}}
		>
			Remove
		</Button>
	);
};
