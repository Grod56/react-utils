import {
	InputModelInteraction,
	InteractiveModel,
	ModelInteraction,
} from "@mvc-react/mvc";
import type { Notification } from "../utilities/types.js";

export type NotifierModelView<N extends Notification<T>, T = unknown> = {
	notification: N | null;
};

export type NotifierModelInteraction<N extends Notification<T>, T = unknown> =
	| InputModelInteraction<"NOTIFY", N>
	| ModelInteraction<"CLEAR_NOTIFICATION">;

export type NotifierModel<
	N extends Notification<T>,
	T = unknown,
> = InteractiveModel<NotifierModelView<N>, NotifierModelInteraction<N>>;
