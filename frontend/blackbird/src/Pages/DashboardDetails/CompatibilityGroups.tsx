import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import WizardWindow from '../../components/WizardWindow/WizardWindow.tsx';
import DeletePromptWindow from '../../components/DeletePromptWindow/DeletePromptWindow.tsx';
import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';
import SearchBar from '../../components/SearchBar/SearchBar.tsx';
import { 
	HorizontalPaneContainer,
	HorizontalLeftPane,
	HorizontalRightPane
} from '../../components/HorizontalPane/HorizontalPane.tsx';

import './CompatibilityGroups.css';

import {
	deleteModelsFromGroupToServer,
	addModelToGroupToServer,
 	getModelsForGroupFromServer,
 	getGroupsFromServer,
 	createGroupToServer,
 	deleteGroupsToServer,
 	editGroupToServer,
} from '../../API/CompatibilityGroups.tsx';

import {
	getModelsFromServer
} from '../../API/Models.tsx';

import type {
	CompatibilityGroup,
	GroupModelData,
} from '../../API/CompatibilityGroups.tsx';


function validateInput(groupData: CompatibilityGroup) : boolean {
	// The modelName isn't allowed to contain a whitespace character
	const containsWhitespace = /\s/.test(groupData.groupName);
	const isGroupNameEmpty = groupData.groupName == "";
	const isDescriptionEmpty = groupData.description == "";
	return !containsWhitespace && !isGroupNameEmpty && !isDescriptionEmpty;
}

export default function CompatibilityGroups() {

	const [ groups, setGroups ] = useState<CompatibilityGroup[]>([]);
	const [ models, setModels ] = useState<GroupModelData[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ selectedModelIds, setSelectedModelIds ] = useState<Set<number>>(new Set<number>());
	
	const [ addableModels, setAddableModels ] = useState<GroupModelData[]>([]);
	const [ selectedAddableIds, setSelectedAddableIds ] = useState<Set<number>>(new Set<number>());

	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ isCreateGroup, setIsCreateGroup ] = useState<boolean>(false);
	const [ isEditGroup, setIsEditGroup ] = useState<boolean>(false);
	const [ isAddModel, setIsAddModel ] = useState<boolean>(false);
	const defaultGroupData : CompatibilityGroup = {
		groupID: -1,
		groupName: "",
		description: "",
	};
	const [ selectedGroup, setSelectedGroup ] = useState<CompatibilityGroup | null>(null);
	const [ selectedModel, setSelectedModel ] = useState<GroupModelData | null>(null);
	const [ newGroupData, setNewGroupData ] = useState<CompatibilityGroup>(defaultGroupData);
	const [ isDeletePrompt, setIsDeletePrompt ] = useState<boolean>(false);
	const [ isDeleteModel, setIsDeleteModel ] = useState<boolean>(false);

	async function PopulateGroups() {
		try {
			const result = await getGroupsFromServer();
			const upstreamGroups : CompatibilityGroup[]= result.map((d) => ({
                                                groupID: d.groupID,
                                                groupName: d.groupName,
                                                description: d.description,
                                            }));
                                        setGroups(upstreamGroups);
		} catch(err) {
			console.log(err);
		}
	}
	useEffect(() => {
		PopulateGroups();
	}, []);

	const populateModelsForSelectedGroup = async () => {
		try {
			if(selectedGroup != null) {
				console.log(`Fetching Models for group ID: ${selectedGroup.groupID}`);
				const result = await getModelsForGroupFromServer(selectedGroup.groupID);
				const fetchedModels = result.map((m: any) => ({
					modelID: m.modelID,
					modelName: m.modelName
				}));
				setModels(fetchedModels);
			} else {
				setModels([]);
			}
		} catch(err) {
			if(err instanceof Error) {
				console.error(err.message)
			}
			else {
				console.error(err);
			}
		}
	}

	useEffect(() => {
		populateModelsForSelectedGroup();
	}, [selectedGroup]);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const group = groups[selectedRowIndex];
			setSelectedGroup(group);
		}
		else {
			setSelectedGroup(null);
		}
		setSelectedIds(selectedRowIndices);
		setNumRowsSelected(selectedRowIndices.size);
		setSelectedModelIds(new Set<number>());
	};
	const handleOnModelSelectionChange = (selectedRowIndices: Set<number>) =>
	{
		setSelectedModelIds(selectedRowIndices);
	};

	const handleOnAddableModelSelectionChange = (selectedRowIndices: Set<number>) =>
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const model = addableModels[selectedRowIndex];
			setSelectedModel(model);
		}
		else {
			setSelectedModel(null);
		}
		setSelectedAddableIds(selectedRowIndices);
	};


	const closeCreateGroupWizard = () => {
		if(isCreateGroup) {
			setIsCreateGroup(false);
		}
		else {
			setIsEditGroup(false);
		}
	}

	const handleGroupCreate = async () => {
		const isValid: boolean = validateInput(newGroupData);
		if (!isValid) {
			throw new Error("Input data is invalid");
		}
		const result = await createGroupToServer({
			groupName: newGroupData.groupName,
			description: newGroupData.description
		});
		console.log(`created group \"${newGroupData.groupName}\" and id = ${result}`);
		// Success
		// Re-populate the Models
		closeCreateGroupWizard();
		PopulateGroups();
	}

	const handleGroupEdit = async () => {
		const isValid: boolean = validateInput(newGroupData);
		if (!isValid) {
			throw new Error("Input data is invalid");
		}
		const result = await editGroupToServer(newGroupData.groupID, {
			groupName: newGroupData.groupName,
			description: newGroupData.description
		});
		console.log(`edited group \"${result.groupName}\"`);
		// Success
		// Re-populate the Models
		closeCreateGroupWizard();
		PopulateGroups();
	}

	const handleSubmit = async () => {
		if(isCreateGroup)
			await handleGroupCreate();
		else
			await handleGroupEdit();
	}

	const handleDelete = async () => {
		if(isDeleteModel) {
			if(selectedGroup == null)
				return;
			const modelIDsForDelete = Array.from(selectedModelIds, id => (models[id].modelID));
			await deleteModelsFromGroupToServer(selectedGroup.groupID, modelIDsForDelete);
			console.log("Deleted Models");
			setSelectedModelIds(new Set<number>());
			setIsDeleteModel(false);
			populateModelsForSelectedGroup();
		} else {
			const groupIDsForDelete = Array.from(selectedIds, id => (groups[id].groupID));
			await deleteGroupsToServer(groupIDsForDelete);
			console.log("Deleted groups");
			// Success
			setSelectedIds(new Set<number>());
			setIsDeletePrompt(false);
			// Re-populate the Models
			PopulateGroups();
		}
	}

	const handleCancel = async () => {
		if(isDeleteModel) {
			setIsDeleteModel(false);
		} else {
			setIsDeletePrompt(false);
		}
	}

	const onDeleteClick = () => {
		setIsDeletePrompt(true);
	}

	const onDeleteModelClick = () => {
		setIsDeleteModel(true);
	}

	const getSelectedGroup = () => {
		if (selectedIds.size == 0) {
			return undefined;
		}
		const index = [...selectedIds][0];
		return groups[index];
	}

	const onEditClick = () => {
		const group = getSelectedGroup();
		if(group != undefined) {
			setNewGroupData(group);
		}
		setIsEditGroup(true);
	}

	const onCreateClick = () => {
		setNewGroupData(defaultGroupData);
		setIsCreateGroup(true);
	}

	const onCreateModelClick = async () => {
		const result = await getModelsFromServer();
		const fetchedModels: GroupModelData[] = result.map((d) => ({
			modelID: d.modelID,
			modelName: d.modelName
		}));
		setAddableModels(fetchedModels);
		setIsAddModel(true);
	}

	const closeAddModelWizard = () => {
		setIsAddModel(false);
		setSelectedAddableIds(new Set<number>());
		setAddableModels([]);
		populateModelsForSelectedGroup();
	}

	const handleAddModel = async () => {
		if(selectedGroup == null || selectedModel == null)
			return;
		await addModelToGroupToServer(selectedGroup.groupID, selectedModel.modelID);
		closeAddModelWizard();
	}

	const columns: ColumnDescription<CompatibilityGroup>[] = [
                { name: "Group ID", value: (row) => row.groupID },
                { name: "Group Name", value: (row) => row.groupName },
            ];
	const modelColumns: ColumnDescription<GroupModelData>[] = [
                { name: "Model ID", value: (row) => row.modelID },
                { name: "Model Name", value: (row) => row.modelName },
            ];
	return (
		<div className="compatibility-groups-container">
			<HorizontalPaneContainer>
				<HorizontalLeftPane title="Compatibility Groups">
					<div className="compatibility-groups-buttons-input-container">
						<div className="compatibility-groups-table-buttons-container">
							<button className="compatibility-groups-search-button" onClick={() => { onCreateClick(); }} >Create</button>
							<button
								className="compatibility-groups-search-button"
								onClick={onDeleteClick}
								disabled={numRowsSelected == 0}
							>
								Delete
							</button>
							<button
								className="compatibility-groups-search-button"
								onClick={onEditClick}
								disabled={numRowsSelected != 1}
							>
								Edit
							</button>
						</div>
						<SearchBar
							placeholder="Search by Group Name"
							submitLabel="Search"
							onSubmit={(groupName: string) => { console.log("Group Name to search: ", groupName); }}
						/>
					</div>
					<div className="compatibility-groups-table-container">
						<div className="compatibility-groups-scroll-container">
							<SelectTable
								onKeyRequire={(row) => row.groupID}
								onSelectionChange={handleOnSelectionChange}
								selection={selectedIds}
								columns={columns} data={groups}
							/>
						</div>
					</div>
				</HorizontalLeftPane>
				<HorizontalRightPane title={(selectedGroup == null ? "" : selectedGroup.groupName)}>
					{ selectedGroup !== null && (<div className="group-details-container">
					<div className="group-details-card-container">
						<label><b>Current Version</b>: v1.0.0 (PackageID:124)</label>
						<label><b>Update Version</b>: v1.0.1 (PackageID: 126)</label>
						<p><b>Description</b>: {selectedGroup.description}</p>
					</div>
					<div className="group-models-buttons-input-container">
						<div className="compatibility-groups-table-buttons-container">
							<button className="compatibility-groups-search-button" onClick={onCreateModelClick}>Add</button>
							<button
								className="compatibility-groups-search-button"
								onClick={onDeleteModelClick}
								disabled={selectedModelIds.size == 0}
							>
								Delete
							</button>
						</div>
						<SearchBar
							placeholder="Search by Model Name"
							submitLabel="Search"
							onSubmit={(modelName: string) => { console.log("Model Name to search: ", modelName); }}
						/>
					</div>
					<div className="group-models-table-container">
						<div className="compatibility-groups-scroll-container">
							<SelectTable
								onKeyRequire={(row) => row.modelID}
								onSelectionChange={handleOnModelSelectionChange}
								selection={selectedModelIds}
								columns={modelColumns} data={models}
							/>
						</div>
					</div>
					</div>
					)}
					{ selectedGroup == null && (
						<div className="empty-pane-message-container">
							<label className="font-style-italic">
								{ numRowsSelected === 0 ? "No Groups Selected" : "Multiple groups selected" }
							</label>
						</div>) }
				</HorizontalRightPane>
			</HorizontalPaneContainer>

			<WizardWindow
				title={isCreateGroup ? "Group Details" : "Edit Group Details"}
				submitLabel={isCreateGroup ? "Add" : "Apply"}
				open={isCreateGroup || isEditGroup}
				onSubmit={handleSubmit}
				onCancel={closeCreateGroupWizard}
			>
				<InputField
					label="Group Name"
					type="text"
					placeholder="HB-IPKVM-R1"
					onChange={ (e) => { setNewGroupData({...newGroupData, groupName: e.target.value }) }}
					value={newGroupData.groupName}
				/>
				<TextArea
					label="Description"
					placeholder="Multiport KVM over IP devices with hardware revision R1"
					onChange={ (e) => { setNewGroupData({...newGroupData, description: e.target.value }) }}
					value={newGroupData.description}
				/>
			</WizardWindow>

			<DeletePromptWindow title="Are you sure?" open={isDeletePrompt} onDelete={handleDelete} onCancel={handleCancel}/>

			<WizardWindow
				title="Select a Model to Add"
				submitLabel="Add"
				submitDisabled={selectedAddableIds.size != 1}
				open={isAddModel}
				onSubmit={handleAddModel}
				onCancel={closeAddModelWizard}
			>
				<SearchBar
					placeholder="Search by Model Name"
					submitLabel="Search"
					onSubmit={(modelName: string) => { console.log("Model Name to search: ", modelName); }}
				/>
				<div className="group-models-table-container">
					<div className="compatibility-groups-scroll-container">
						<SelectTable
							onKeyRequire={(row) => row.modelID}
							onSelectionChange={handleOnAddableModelSelectionChange}
							selection={selectedAddableIds}
							columns={modelColumns} data={addableModels}
						/>
					</div>
				</div>
			</WizardWindow>

			<DeletePromptWindow title="Are you sure?" open={isDeletePrompt || isDeleteModel} onDelete={handleDelete} onCancel={handleCancel}/>
		</div>
	);
}
