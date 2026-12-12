import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import FooterSaveButton from '../../components/FooterSaveButton/FooterSaveButton.tsx';
import Modal from '../../components/Modal/Modal.tsx';

import './Models.css';

interface TableRow {
	modelID: number;
	modelName: string;
	description: string;
}

async function getModelsFromServer(): Promise<TableRow[]> {
    return Array.from({ length: 40 }, (_, index) => ({
        modelID: index,
        modelName: `HB-IPKVM-HK-${String(index + 1).padStart(3, "0")}-R1`,
        description: "KVM over IP device with single port hardware revision R1"
    }));
}

interface InputFieldProps
{
	label : string;
	type: string;
	placeholder: string;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	value: string;
}

function InputField({
		   label,
		   type,
		   placeholder,
		   onChange,
		   value
}: InputFieldProps)
{
	return (
		 <div className="create-model-wizard-input-group">
		 	<label>{label}</label>
			<input
				type={type}
				placeholder={placeholder}
				onChange={onChange}
				value={value}
				className="models-search-input"
			/>
		</div>
	);
}

interface TextAreaProps
{
	label : string;
	placeholder: string;
	onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
	value: string;
}

function TextArea({
		   label,
		   placeholder,
		   onChange,
		   value
}: TextAreaProps)
{
	return (
		 <div className="create-model-wizard-input-group">
		 	<label>{label}</label>
			<textarea
				placeholder={placeholder}
				onChange={onChange}
				value={value}
				className="models-text-area"
			/>
		</div>
	);
}

export default function Models() {

	const [ models, setModels ] = useState<TableRow[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ info, setInfo ] = useState<string>("");
	const [ isSuccess, setIsSuccess ] = useState<boolean | null>(null);
	const [ searchModelName, setSearchModelName ] = useState<string>("");
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ isAddModel, setIsAddModel ] = useState<boolean>(false);
	const defaultUserData : TableRow = {
		modelID: -1,
		modelName: "",
		description: ""
	};
	const [ newModelData, setNewModelData ] = useState<TableRow>(defaultUserData);

	async function PopulateUsers() {
		try {
			const result = await getModelsFromServer();
			const upstreamModels : TableRow[]= result.map((d) => ({
                                                modelID: d.modelID,
                                                modelName: d.modelName,
                                                description: d.description
                                            }));
                                        setModels(upstreamModels);
		} catch(err) {
			console.log(err);
		}
	}
	useEffect(() => {
		PopulateUsers();
	}, []);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		setSelectedIds(selectedRowIndices);
		setNumRowsSelected(selectedRowIndices.size);
	};

	const handleSave = () => {
		setInfo("saved!");
		setIsSuccess(true);
	};

	const handleAdd = () => {
		// TODO: do some input validation to prompt to user to make corrections.
		setIsAddModel(false);
	}

	const onCreateClick = () => {
		setNewModelData(defaultUserData);
		setIsAddModel(true);
	}

	const columns: ColumnDescription<TableRow>[] = [
                { name: "ModelID", value: (row) => row.modelID < 0 ? "NEW" : row.modelID },
                { name: "ModelName", value: (row) => row.modelName },
                { name: "Description", value: (row) => row.description }
            ];
	return (
		<div className="models-container">

			<div className="models-content-container">
				<div className="models-buttons-input-container">
					<div className="models-table-buttons-container">
						<button className="models-search-button" onClick={() => { onCreateClick(); }} >Create</button>
						<button className="models-search-button" disabled={numRowsSelected == 0}>Delete</button>
						<button className="models-search-button" disabled={numRowsSelected != 1}>Edit</button>
					</div>
					<div className="search-bar-container">
						<input className="models-search-input"
							type="text"
							value={searchModelName}
							onChange={(e) => setSearchModelName(e.target.value)}
							placeholder="Search by Model Name"
						/>
						<button className="models-search-button">Search</button>
						<button className="models-search-button">Search By Model ID</button>
					</div>
				</div>
				<div className="models-table-container">
					<div className="models-scroll-container">
						<SelectTable
							onKeyRequire={(row) => row.modelID}
							onSelectionChange={handleOnSelectionChange}
							selection={selectedIds}
							columns={columns} data={models}
						/>
					</div>
				</div>
			</div>

			<div className="models-footer-container">
				<FooterSaveButton description={isSuccess ? info : ""} onClick={handleSave}/>
			</div>

			<Modal open={isAddModel} onOutsideClick={() => { setIsAddModel(false); }}>
				<div className="create-model-wizard-container">
					<h1 className="create-model-wizard-title">Model Details</h1>
					<InputField
						label="Model Name"
						type="text"
						placeholder="HB-IPKVM-HK-001-R1"
						onChange={ (e) => { setNewModelData({...newModelData, modelName: e.target.value }) }}
						value={newModelData.modelName}
					/>
					<TextArea
						label="Description"
						placeholder="Multiport KVM over IP hardware with single port"
						onChange={ (e) => { setNewModelData({...newModelData, description: e.target.value }) }}
						value={newModelData.description}
					/>
					<button className="models-search-button" onClick={() => { handleAdd(); }}>Add</button>
				</div>
			</Modal>
		</div>
	);
}
