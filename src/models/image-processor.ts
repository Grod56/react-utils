import type {
	InputModelInteraction,
	InteractiveModel,
	ModelInteraction,
} from "@mvc-react/mvc";
import type { Notification } from "../utilities/types.js";

export type ImageProcessorNotification = Notification<
	"processing" | "processing_failed" | "processing_success"
> & { message: string };
export type ImageProcessorModelView = {
	processedImage: {
		file: File;
		blobURL: string;
	} | null;
	notification: ImageProcessorNotification | null;
};

export type ImageProcessorModelInteraction =
	| InputModelInteraction<
			"PROCESS",
			{
				file: File;
				successCallback?: (
					processedImage: File,
					extension?: string,
				) => void;
			}
	  >
	| ModelInteraction<"RESET">;

export type ImageProcessorModel = InteractiveModel<
	ImageProcessorModelView,
	ImageProcessorModelInteraction
>;
