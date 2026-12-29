import {
	useNewStatefulInteractiveModel,
	ViewInteractionInterface,
} from "@mvc-react/stateful";
import {
	FileUploaderModel,
	FileUploaderModelView,
	FileUploaderNotification,
} from "../models/file-uploader.js";
import {
	NotifierModelView,
	NotifierModelInteraction,
	NotifierModel,
} from "../models/notifier.js";
import { useState } from "react";
import { StatusNotification } from "../utilities/types.js";
import { uploadFile } from "../utilities/file-uploader.js";

export function fileUploaderNotifierVIInterface(
	statusNotifier?: NotifierModel<StatusNotification>,
) {
	return {
		async produceModelView(interaction) {
			switch (interaction.type) {
				case "NOTIFY": {
					const { type, message } = interaction.input;
					await statusNotifier?.interact({
						type: "NOTIFY",
						input: {
							type:
								type === "uploading"
									? "info"
									: type === "upload_success"
										? "success"
										: "failure",
							message,
						},
					});
					return { notification: { type, message } };
				}
				case "CLEAR_NOTIFICATION": {
					return { notification: null };
				}
			}
		},
	} satisfies ViewInteractionInterface<
		NotifierModelView<FileUploaderNotification>,
		NotifierModelInteraction<FileUploaderNotification>
	>;
}

export function useFileUploader(
	options?: Partial<{
		statusNotifier: NotifierModel<StatusNotification>;
		messages: Partial<{
			uploadingFile: string;
			uploadFileSuccess: string;
			uploadFileFailure: string | ((error: unknown) => string);
		}>;
	}>,
) {
	const defaultUploadFileUrl = null;
	const notifier = useNewStatefulInteractiveModel(
		fileUploaderNotifierVIInterface(options?.statusNotifier),
	);
	const [uploadedFileUrl, setUploadedFileUrl] =
		useState<FileUploaderModelView["uploadedFileUrl"]>(
			defaultUploadFileUrl,
		);
	const messages = options?.messages;
	return {
		modelView: {
			uploadedFileUrl,
			notification: notifier.modelView?.notification ?? null,
		},
		async interact(interaction) {
			switch (interaction.type) {
				case "UPLOAD": {
					await notifier.interact({
						type: "NOTIFY",
						input: {
							type: "uploading",
							message:
								messages?.uploadingFile ?? "Uploading file...",
						},
					});
					const { file, presignedUrl } = interaction.input;
					try {
						const url = await uploadFile(file, presignedUrl);
						setUploadedFileUrl(url);
						await Promise.all([
							notifier.interact({
								type: "NOTIFY",
								input: {
									type: "upload_success",
									message:
										messages?.uploadFileSuccess ??
										"File successfully uploaded",
								},
							}),
							interaction.input.successCallback?.(url),
						]);
					} catch (error) {
						await notifier.interact({
							type: "NOTIFY",
							input: {
								type: "upload_fail",
								message:
									(messages?.uploadFileFailure &&
										(typeof messages.uploadFileFailure ===
										"string"
											? messages.uploadFileFailure
											: messages.uploadFileFailure(
													error,
												))) ??
									`Failed to upload the file. Error: ${JSON.stringify(error)}`,
							},
						});
					}
					break;
				}
				case "RESET": {
					await notifier.interact({ type: "CLEAR_NOTIFICATION" });
					setUploadedFileUrl(defaultUploadFileUrl);
					break;
				}
				default: {
					interaction satisfies never;
				}
			}
		},
	} satisfies FileUploaderModel;
}
