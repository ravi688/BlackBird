import type { ReactNode } from 'react';

import './Modal.css';

interface ModalProps {
    open: boolean;
    onOutsideClick: () => void;
    children: ReactNode;
}

function Modal({
    open,
    onOutsideClick,
    children
}: ModalProps) {

    if (!open)
        return null;

    return (
        <div
            className="modal-overlay"
            onClick={onOutsideClick}
        >
            <div
                className="modal-box"
                onClick={(e) => e.stopPropagation()}
            >
	    	{children}
            </div>
        </div>
    );
}

export default Modal;
