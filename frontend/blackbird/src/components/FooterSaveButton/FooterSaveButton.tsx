import './FooterSaveButton.css';

interface FooterSaveButtonProps
{
	description: string;
	onClick: () => void;
}

function FooterSaveButton({ description, onClick } : FooterSaveButtonProps)
{
	return (
		<div className="footer-save-button">
			<label className="footer-label">{description}</label>
			<button className="save-button" onClick={onClick} >Save</button>
		</div>
	);
}

export default FooterSaveButton;
