import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import ModalWindow from '../../components/ModalWindow/ModalWindow.tsx';
import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';

import './Models.css';


import {
	editModelToServer,
	deleteModelsToServer,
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
	const [ isAddModel, setIsAddModel ] = useState<boolean>(false);
	const [ isEditModel, setIsEditModel ] = useState<boolean>(false);
	const defaultUserData : TableRow = {
		modelID: -1,
		modelName: "",
		description: ""
	};
	const [ newModelData, setNewModelData ] = useState<TableRow>(defaultUserData);
	const [ error, setError ] = useState<string | null>(null);
	const [ disableAddButton, setDisableAddButton ] = useState<boolean>(false);
	const [ disableDeleteButton, setDisableDeleteButton ] = useState<boolean>(false);
	const [ isDeletePrompt, setIsDeletePrompt ] = useState<boolean>(false);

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
	};

	const handleAdd = async () => {
		const isValid: boolean = validateInput(newModelData);
		if (!isValid) {
			setError("Input data is invalid");
			return;
		}
		setDisableAddButton(true);
		try {
			await createModelToServer({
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

	const handleDelete = async () => {
		try {
			const modelIDsForDelete = Array.from(selectedIds, id => (models[id].modelID));
			setDisableDeleteButton(true);
			await deleteModelsToServer(modelIDsForDelete);
		} catch(err) {
			if(err instanceof Error)
				setError(err.message)
			else
				setError("Something went wrong")
			setDisableDeleteButton(false);
			return;
		}
		console.log("closing the delete prompt");
		// Success
		setSelectedIds(new Set<number>());
		setDisableDeleteButton(false);
		setIsDeletePrompt(false);
		// Re-populate the Models
		PopulateModels();
	}

	const handleEdit = async () => {
		const isValid: boolean = validateInput(newModelData);
		if (!isValid) {
			setError("Input data is invalid");
			return;
		}
		try {
			setDisableDeleteButton(true);
			await editModelToServer(newModelData.modelID,
				{
					modelName: newModelData.modelName,
					description: newModelData.description
				});
			// Assertion:
			// The returned result contains the updated model data and it should be match with what was supplied
		} catch(err) {
			if(err instanceof Error)
			{
				console.error(err.message)
				setError(err.message)
			}
			else
			{
				console.error(err);
				setError("Something went wrong")
			}
			setDisableDeleteButton(false);
			return;
		}
		// Success
		setDisableDeleteButton(false);
		setIsEditModel(false);
		// Re-populate the Models
		PopulateModels();
	}

	const onDeleteClick = () => {
		setError(null);
		setIsDeletePrompt(true);
	}

	const getSelectedModel = () => {
		if (selectedIds.size == 0) {
			return undefined;
		}
		const index = [...selectedIds][0];
		return models[index];
	}

	const onEditClick = () => {
		setError(null);
		const model = getSelectedModel();
		if(model != undefined) {
			setNewModelData(model);
		}
		setIsEditModel(true);
	}

	const handleCancel = () => {
		setIsDeletePrompt(false);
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
						<button className="cancel-delete-button" onClick={onDeleteClick} disabled={selectedIds.size == 0}>Delete</button>
						<button className="models-search-button" onClick={onEditClick} disabled={selectedIds.size != 1}>Edit</button>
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
				title={ isAddModel ? "Model Details" : "Edit" }
				open={isAddModel || isEditModel }
				onOutsideClick={() => { isAddModel ? setIsAddModel(false) : setIsEditModel(false); }}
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
					onClick={() => { isAddModel ? handleAdd() : handleEdit(); }}
					// TODO: disableAddButton and disableDeleteButton can be merged together
					// As 'delete', 'add', and 'edit/apply' are exclusive to one another in this case.
					disabled={ isAddModel ? disableAddButton : disableDeleteButton}
				>
					{ isAddModel ? "Add" : "Apply" }
				</button>
			</ModalWindow>

			<ModalWindow
				title="Are you sure?"
				open={isDeletePrompt}
				onOutsideClick={() => { setIsDeletePrompt(false); }}
			>

				{ error && (<label style={{ color: "red" }}>{error}</label>)}
				<div className="delete-cancel-container">
					<button
						className="cancel-delete-button midsized-button"
						onClick={() => { handleDelete(); }}
						disabled={disableDeleteButton}
					>
					Yes
					</button>
					<button
						className="models-search-button midsized-button"
						onClick={() => { handleCancel(); }}
						disabled={disableDeleteButton}
					>
					Cancel
					</button>
				</div>
			</ModalWindow>
		</div>
	);
}
