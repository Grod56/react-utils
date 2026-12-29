import type {
	InputModelInteraction,
	InteractiveModel,
	ModelInteraction,
} from "@mvc-react/mvc";
import type { Notification } from "../utilities/types.js";

export type FileUploaderNotification = Notification<
	"uploading" | "upload_success" | "upload_fail"
> & {
	message: string;
};

export type FileUploaderModelView = {
	uploadedFileUrl: string | null;
	notification: FileUploaderNotification | null;
};

export type FileUploaderModelInteraction =
	| InputModelInteraction<
			"UPLOAD",
			{
				file: File;
				presignedUrl: string;
				successCallback?: (imageUrl: string) => void;
			}
	  >
	| ModelInteraction<"RESET">;

export type FileUploaderModel = InteractiveModel<
	FileUploaderModelView,
	FileUploaderModelInteraction
>;
