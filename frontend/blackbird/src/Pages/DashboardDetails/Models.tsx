import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import FooterSaveButton from '../../components/FooterSaveButton/FooterSaveButton.tsx';
import ModalWindow from '../../components/ModalWindow/ModalWindow.tsx';
import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';

import './Models.css';


import {
	createModelToServer,
	getModelsFromServer
} from '../../API/Models.tsx';

interface TableRow {
	modelID: number;
	modelName: string;
	description: string;
}

function validateInput(modelData: TableRow) : boolean {
	// The modelName isn't allowed to contain a whitespace character
	const containsWhitespace = /\s/.test(modelData.modelName);
	const isModelNameEmpty = modelData.modelName == "";
	const isDescriptionEmpty = modelData.description == "";
	return !containsWhitespace && !isModelNameEmpty && !isDescriptionEmpty;
}

export default function Models() {

	const [ models, setModels ] = useState<TableRow[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ searchModelName, setSearchModelName ] = useState<string>("");
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ isAddModel, setIsAddModel ] = useState<boolean>(false);
	const defaultUserData : TableRow = {
		modelID: -1,
		modelName: "",
		description: ""
	};
	const [ newModelData, setNewModelData ] = useState<TableRow>(defaultUserData);
	const [ error, setError ] = useState<string | null>(null);
	const [ disableAddButton, setDisableAddButton ] = useState<boolean>(false);

	async function PopulateModels() {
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
		PopulateModels();
	}, []);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		setSelectedIds(selectedRowIndices);
		setNumRowsSelected(selectedRowIndices.size);
	};

	const handleAdd = async () => {
		const isValid: boolean = validateInput(newModelData);
		if (!isValid) {
			setError("Input data is invalid");
			return;
		}
		setDisableAddButton(true);
		try {
			const result = await createModelToServer({
				modelName: newModelData.modelName,
				description: newModelData.description
			});
		} catch(err) {
			if(err instanceof Error)
				setError(err.message);
			else
				setError("Something went wrong");
			setDisableAddButton(false);
			return;
		}
		// Success
		setDisableAddButton(false);
		setIsAddModel(false);
		// Re-populate the Models
		PopulateModels();
	}

	const onCreateClick = () => {
		// Set error to null as previous attempts might have resulted in non-null values for 'error'
		setError(null);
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

			<ModalWindow
				title="Model Details"
				open={isAddModel}
				onOutsideClick={() => { setIsAddModel(false); }}
			>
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
				{ error && (<label style={{ color: "red" }}>{error}</label>)}
				<button
					className="models-search-button midsized-button"
					onClick={() => { handleAdd(); }}
					disabled={disableAddButton}
				>
					Add
				</button>
			</ModalWindow>
		</div>
	);
}
