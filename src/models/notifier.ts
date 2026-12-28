import { InputModelInteraction, InteractiveModel } from "@mvc-react/mvc";
import type { Notification } from "../utilities/types.js";

export type NotifierModelView<N extends Notification<T>, T = unknown> = {
	notification: N;
};

export type NotifierModelInteraction<
	N extends Notification<T>,
	T = unknown,
> = InputModelInteraction<"NOTIFY", N>;

export type NotifierModel<
	N extends Notification<T>,
	T = unknown,
> = InteractiveModel<NotifierModelView<N>, NotifierModelInteraction<N>>;
