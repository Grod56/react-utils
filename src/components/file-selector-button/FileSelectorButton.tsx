import React from "react";
import { StyledModeledComponent } from "@mvc-react/components";
import { InitializedModel } from "@mvc-react/mvc";
import { useRef } from "react";
import { FileSelectorButtonModel } from "../../models/file-selector-button.js";

const FileSelectorButton = function ({ model, className, style }) {
	const {
		fileSelector: { modelView: fileSelectorModelView, interact },
		contents,
		contentsWhenFile,
	} = model.modelView;
	const { file, type } = fileSelectorModelView;
	const inputRef = useRef<HTMLInputElement>(null);
	const acceptedFileType =
		type && type === "image"
			? "image/*"
			: type === "audio"
				? "audio/*"
				: type === "video"
					? "video/*"
					: undefined;

	return (
		<>
			<input
				type="file"
				className="hidden"
				accept={acceptedFileType}
				onChange={async e => {
					const file = e.target.files ? e.target.files[0] : null;
					if (file)
						await interact({
							type: "SELECT_FILE",
							input: { file },
						});
				}}
				ref={inputRef}
			/>
			<button
				type="button"
				onClick={() => inputRef.current?.click()}
				className={className}
				style={style}
			>
				{file ? (contentsWhenFile ?? contents) : contents}
			</button>
		</>
	);
} satisfies StyledModeledComponent<InitializedModel<FileSelectorButtonModel>>;

export default FileSelectorButton;
