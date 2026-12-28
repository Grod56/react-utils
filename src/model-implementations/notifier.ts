import {
	useNewStatefulInteractiveModel,
	ViewInteractionInterface,
} from "@mvc-react/stateful";
import {
	NotifierModelInteraction,
	NotifierModelView,
} from "../models/notifier.js";
import { Notification } from "../utilities/types.js";

export function notifierVIInterface<
	N extends Notification<T>,
	T = unknown,
>(): ViewInteractionInterface<
	NotifierModelView<N>,
	NotifierModelInteraction<N>
> {
	return {
		produceModelView: async function (
			interaction: NotifierModelInteraction<N>,
		): Promise<NotifierModelView<N>> {
			switch (interaction.type) {
				case "NOTIFY": {
					return { notification: interaction.input };
				}
			}
		},
	};
}

export function useNotifier() {
	return useNewStatefulInteractiveModel(notifierVIInterface());
}
