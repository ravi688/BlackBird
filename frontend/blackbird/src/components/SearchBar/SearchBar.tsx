import { useState } from 'react';

import './SearchBar.css';

interface SearchBarProps {
	placeholder: string;
	submitLabel: string;
	onSubmit: (searchValue: string) => void;
}

export default function SearchBar({
	placeholder,
	submitLabel,
	onSubmit
}: SearchBarProps) {
	const [ searchValue, setSearchValue ] = useState<string>("");
	return (
		<div className="search-bar-container">
			<input className="search-input"
				type="text"
				value={searchValue}
				onChange={(e) => setSearchValue(e.target.value)}
				placeholder={placeholder}
			/>
			<button className="search-button" onClick={() => { onSubmit(searchValue); }}>{submitLabel}</button>
		</div>
	);
}