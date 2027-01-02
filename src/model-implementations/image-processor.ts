import {
	ViewInteractionInterface,
	useNewStatefulInteractiveModel,
} from "@mvc-react/stateful";
import {
	ImageProcessorModel,
	ImageProcessorModelView,
	ImageProcessorNotification,
} from "../models/image-processor.js";
import {
	NotifierModel,
	NotifierModelView,
	NotifierModelInteraction,
} from "../models/notifier.js";
import { useState } from "react";
import { compressImage } from "../utilities/image-manipulation.js";
import { StatusNotification } from "../utilities/types.js";

const MIN_INPUT_SIZE_KB = 10;
const MAX_INPUT_SIZE_MB = 2;
const MAX_TARGET_OUTPUT_SIZE_MB = 1;
const MAX_WIDTH_HEIGHT = 1920;

export function imageProcessorNotifierVIInterface(
	statusNotifier?: NotifierModel<StatusNotification>,
) {
	return {
		async produceModelView(interaction) {
			switch (interaction.type) {
				case "NOTIFY": {
					const { type, message } = interaction.input;
					if (type === "processing_success")
						return { notification: { type, message } };
					await statusNotifier?.interact({
						type: "NOTIFY",
						input: {
							type: type === "processing" ? "info" : "failure",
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
		NotifierModelView<ImageProcessorNotification>,
		NotifierModelInteraction<ImageProcessorNotification>
	>;
}

export function useImageProcessor(
	options?: Partial<{
		statusNotifier: NotifierModel<StatusNotification>;
		minInputSizeKB: number;
		maxInputSizeMB: number;
		maxTargetOutputSizeMB: number;
		maxWidthHeight: number;
		messages: Partial<{
			processingImage: string;
			processingSuccess: string;
			processingFailure: string | ((error: unknown) => string);
		}>;
	}>,
) {
	const defaultProcessedImage = null;
	const [processedImage, setProcessedImage] = useState<
		ImageProcessorModelView["processedImage"]
	>(defaultProcessedImage);
	const notifier = useNewStatefulInteractiveModel(
		imageProcessorNotifierVIInterface(options?.statusNotifier),
	);
	const messages = options?.messages;

	return {
		modelView: {
			notification: notifier.modelView?.notification ?? null,
			processedImage,
		},
		async interact(interaction) {
			switch (interaction.type) {
				case "PROCESS": {
					await notifier.interact({
						type: "NOTIFY",
						input: {
							type: "processing",
							message:
								messages?.processingImage ??
								"Processing image...",
						},
					});
					const { file } = interaction.input;
					const minInputSizeKB =
						options?.minInputSizeKB ?? MIN_INPUT_SIZE_KB;
					const maxInputSizeMB =
						options?.maxInputSizeMB ?? MAX_INPUT_SIZE_MB;
					const maxTargetOutputSizeMB =
						options?.maxTargetOutputSizeMB ??
						MAX_TARGET_OUTPUT_SIZE_MB;
					const maxWidthHeight =
						options?.maxWidthHeight ?? MAX_WIDTH_HEIGHT;

					if (!file.type.startsWith("image/")) {
						await notifier.interact({
							type: "NOTIFY",
							input: {
								type: "processing_failed",
								message: "File is not an image",
							},
						});
						return;
					}
					const fileSizeKB = file.size / 1024;
					const fileSizeMB = fileSizeKB / 1024;

					if (fileSizeKB < minInputSizeKB) {
						await notifier.interact({
							type: "NOTIFY",
							input: {
								type: "processing_failed",
								message: `Image is too small (${fileSizeKB.toPrecision(3)} KB). The image should be at least ${minInputSizeKB} KB`,
							},
						});
						return;
					}
					if (fileSizeMB > maxInputSizeMB) {
						await notifier.interact({
							type: "NOTIFY",
							input: {
								type: "processing_failed",
								message: `Image is too big (${fileSizeMB.toPrecision(3)} MB). The image should be at most ${maxInputSizeMB} MB`,
							},
						});
						return;
					}

					try {
						const { compressedImage, extension } =
							await compressImage(file, {
								useWebWorker: true,
								maxSizeMB: maxTargetOutputSizeMB,
								maxWidthOrHeight: maxWidthHeight,
							});
						setProcessedImage({
							file: compressedImage,
							blobURL: URL.createObjectURL(compressedImage),
						});
						await Promise.all([
							notifier.interact({
								type: "NOTIFY",
								input: {
									type: "processing_success",
									message:
										messages?.processingSuccess ??
										"Processing successful",
								},
							}),
							interaction.input.successCallback?.(
								compressedImage,
								extension,
							),
						]);
					} catch (error) {
						await notifier.interact({
							type: "NOTIFY",
							input: {
								type: "processing_failed",
								message:
									(messages?.processingFailure &&
										(typeof messages.processingFailure ===
										"string"
											? messages.processingFailure
											: messages.processingFailure(
													error,
												))) ??
									`Failed to process the image. Error: ${JSON.stringify(error)}`,
							},
						});
						console.error(error);
					}
					break;
				}
				case "RESET": {
					await notifier.interact({ type: "CLEAR_NOTIFICATION" });
					setProcessedImage(defaultProcessedImage);
					break;
				}
				default: {
					interaction satisfies never;
				}
			}
		},
	} satisfies ImageProcessorModel;
}
