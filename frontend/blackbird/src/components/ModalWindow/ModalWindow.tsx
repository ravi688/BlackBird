import Modal from '../Modal/Modal.tsx';

import './ModalWindow.css';

interface ModalWindowProps {
	title: string;
	open: boolean;
	onOutsideClick: () => void;
	children: React.ReactNode;
}

export default function ModalWindow({
	title,
	open,
	onOutsideClick,
	children
}: ModalWindowProps) {
	return (
		<Modal open={open} onOutsideClick={onOutsideClick}>
				<div className="modal-window-container">
					<div className="modal-window-title-container">
						<h1 className="modal-window-title">{title}</h1>		
					</div>
					<div className="modal-window-body">
						{children}
					</div>
				</div>
		</Modal>
	)
}