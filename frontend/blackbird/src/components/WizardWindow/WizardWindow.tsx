import { useState } from 'react';

import ModalWindow from '../ModalWindow/ModalWindow.tsx';

import './WizardWindow.css';

interface WizardWindowProps {
	title: string;
	submitLabel?: string;
	open: boolean;
	onSubmit: () => void;
	onCancel: () => void;
	children: React.ReactNode;
}

export default function WizardWindow({
	title,
	submitLabel="Submit",
	open,
	onSubmit,
	onCancel,
	children
} : WizardWindowProps) {
	const [ disableSubmitButton, setDisableSubmitButton ] = useState<boolean>(false);
	const [ error, setError ] = useState<string | null>(null);
	const onSubmitClick = async () => {
		try {
			setDisableSubmitButton(true);
			await onSubmit();
		} catch(err) {
			if(err instanceof Error)
				setError(err.message)
			else
				setError("Something went wrong")
		} finally {
			setDisableSubmitButton(false);
		}
	}
	return (
		<ModalWindow
			title={title}
			open={open}
			onOutsideClick={() => {
				onCancel();
				setError(null);
			}}
		>
			{children}
			{ error && (<label style={{ color: "red" }}>{error}</label>)}
			<button
					className="wizard-submit-button midsized-button"
					onClick={onSubmitClick}
					disabled={disableSubmitButton}
				>
					{submitLabel}
				</button>
		</ModalWindow>
	);
}
