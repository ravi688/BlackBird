import { useState, useEffect } from 'react';

import ModalWindow from '../ModalWindow/ModalWindow.tsx';

import './DeletePromptWindow.css';

interface DeletePromptWindowProps {
	title: string;
	open: boolean;
	onDelete: () => void;
	onCancel: () => void;
}

export default function DeletePromptWindow({
	title,
	open,
	onDelete,
	onCancel
} : DeletePromptWindowProps) {
	const [ disableDeleteButton, setDisableDeleteButton ] = useState<boolean>(false);
	const [ error, setError ] = useState<string | null>(null);
	useEffect(() => {
		if(!open) {
			setError(null);
		}
	}, [open])
	const onDeleteClick = async () => {
		try {
			setDisableDeleteButton(true);
			await onDelete();
		} catch(err) {
			if(err instanceof Error)
				setError(err.message)
			else
				setError("Something went wrong")
		} finally {
			setDisableDeleteButton(false);
		}
	}
	return (
		<ModalWindow
			title={title}
			open={open}
			onOutsideClick={() => {
				onCancel();
			}}
		>
			{ error && (<label style={{ color: "red" }}>{error}</label>)}
			<div className="delete-cancel-container">
				<button
					className="cancel-delete-button midsized-button"
					onClick={onDeleteClick}
					disabled={disableDeleteButton}
				>
					Yes
				</button>
				<button
					className="models-search-button midsized-button"
					onClick={onCancel}
					disabled={disableDeleteButton}
				>
					Cancel
				</button>
			</div>
		</ModalWindow>
	);
}
