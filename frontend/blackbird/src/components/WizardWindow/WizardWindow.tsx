import { useState, useEffect } from 'react';

import ModalWindow from '../ModalWindow/ModalWindow.tsx';

import './WizardWindow.css';

interface WizardWindowProps {
	title: string;
	submitLabel?: string;
	submitDisabled?: boolean;
	open: boolean;
	onSubmit: () => void;
	onCancel: () => void;
	children: React.ReactNode;
}

export default function WizardWindow({
	title,
	submitLabel="Submit",
	submitDisabled=false,
	open,
	onSubmit,
	onCancel,
	children
} : WizardWindowProps) {
	const [ disableSubmitButton, setDisableSubmitButton ] = useState<boolean>(false);
	const [ error, setError ] = useState<string | null>(null);
	useEffect(() => {
		if(!open) {
			setError(null)
		}
	}, [open]);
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
			}}
		>
			{children}
			{ error && (<label style={{ color: "red" }}>{error}</label>)}
			<button
					className="wizard-submit-button midsized-button"
					onClick={onSubmitClick}
					disabled={disableSubmitButton || submitDisabled}
				>
					{submitLabel}
				</button>
		</ModalWindow>
	);
}
