import './TextArea.css'

interface TextAreaProps
{
	label : string;
	placeholder: string;
	onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
	value: string;
}

export default function TextArea({ label, placeholder, onChange, value }: TextAreaProps)
{
	return (
		 <div className="text-area-input-group">
		 	<label>{label}</label>
			<textarea
				placeholder={placeholder}
				onChange={onChange}
				value={value}
				className="text-area"
			/>
		</div>
	);
}
