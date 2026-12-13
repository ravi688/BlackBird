import './InputField.css';

interface InputFieldProps
{
	label : string;
	type: string;
	placeholder: string;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	value: string;
}

export default function InputField({ label, type, placeholder, onChange, value }: InputFieldProps)
{
	return (
		 <div className="text-input-group">
		 	<label>{label}</label>
			<input
				type={type}
				placeholder={placeholder}
				onChange={onChange}
				value={value}
				className="text-input"
			/>
		</div>
	);
}