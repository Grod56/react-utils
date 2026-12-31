import type { InputModelInteraction, InteractiveModel } from "@mvc-react/mvc";
import type { Notification, Unravel } from "../utilities/types.js";
import { FileUploaderModelView } from "./file-uploader.js";
import { ImageProcessorModelView } from "./image-processor.js";

export type ImageUploaderModelView = Unravel<
	Omit<ImageProcessorModelView, "notification"> &
		Omit<FileUploaderModelView, "notification"> & {
			notification:
				| (Notification<"processing" | "success" | "error"> & {
						message: string;
				  })
				| null;
		}
>;

export type ImageUploaderModelInteraction = InputModelInteraction<
	"UPLOAD",
	{
		file: File;
		uploadName?: string;
		uploadPath?: string;
		successCallback?: (imageUrl: string) => void;
	}
>;

export type ImageUploaderModel = InteractiveModel<
	ImageUploaderModelView,
	ImageUploaderModelInteraction
>;
