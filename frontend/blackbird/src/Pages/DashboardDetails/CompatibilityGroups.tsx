import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import WizardWindow from '../../components/WizardWindow/WizardWindow.tsx';
import DeletePromptWindow from '../../components/DeletePromptWindow/DeletePromptWindow.tsx';
import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';
import { 
	HorizontalPaneContainer,
	HorizontalLeftPane,
	HorizontalRightPane
} from '../../components/HorizontalPane/HorizontalPane.tsx';

import './CompatibilityGroups.css';

import {
 	getModelsForGroupFromServer,
 	getGroupsFromServer,
 	createGroupToServer,
 	deleteGroupsToServer,
 	editGroupToServer,
} from '../../API/CompatibilityGroups.tsx';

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
	const [ searchGroupName, setSearchGroupName ] = useState<string>("");
	const [ searchModelName, setSearchModelName ] = useState<string>("");
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ numModelsSelected, setNumModelsSelected] = useState<number>(0);
	const [ isCreateGroup, setIsCreateGroup ] = useState<boolean>(false);
	const [ isEditGroup, setIsEditGroup ] = useState<boolean>(false);
	const defaultGroupData : CompatibilityGroup = {
		groupID: -1,
		groupName: "",
		description: "",
	};
	const [ selectedGroup, setSelectedGroup ] = useState<CompatibilityGroup | null>(null);
	const [ newGroupData, setNewGroupData ] = useState<CompatibilityGroup>(defaultGroupData);
	const [ error, setError ] = useState<string | null>(null);
	const [ isDeletePrompt, setIsDeletePrompt ] = useState<boolean>(false);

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

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const group = groups[selectedRowIndex];
			setSelectedGroup(group);
			(async () => {
				try {
					console.log(group.groupID);
					const result = await getModelsForGroupFromServer(group.groupID);
					const fetchedModels = result.map((m: any) => ({
						modelID: m.modelID,
						modelName: m.modelName
					}));
					setModels(fetchedModels);
				} catch(err) {
					if(err instanceof Error) {
						console.error(err.message)
					}
					else {
						console.error(err);
					}
				}
			})();
		}
		else {
			setSelectedGroup(null);
		}
		setSelectedIds(selectedRowIndices);
		setNumRowsSelected(selectedRowIndices.size);
		setSelectedModelIds(new Set<number>());
		setNumModelsSelected(0);
	};
	const handleOnModelSelectionChange = (selectedRowIndices: Set<number>) =>
	{
		setSelectedModelIds(selectedRowIndices);
		setNumModelsSelected(selectedRowIndices.size);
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
		const groupIDsForDelete = Array.from(selectedIds, id => (groups[id].groupID));
		await deleteGroupsToServer(groupIDsForDelete);
		console.log("closing the delete prompt");
		// Success
		setSelectedIds(new Set<number>());
		setIsDeletePrompt(false);
		// Re-populate the Models
		PopulateGroups();
	}

	const handleCancel = async () => {
		setIsDeletePrompt(false);
	}

	const onDeleteClick = () => {
		setIsDeletePrompt(true);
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
						<div className="compatibility-groups-search-bar-container">
							<input className="compatibility-groups-search-input"
								type="text"
								value={searchGroupName}
								onChange={(e) => setSearchGroupName(e.target.value)}
								placeholder="Search by Group Name"
							/>
							<button className="compatibility-groups-search-button">Search</button>
						</div>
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
							<button className="compatibility-groups-search-button">Add</button>
							<button className="compatibility-groups-search-button" disabled={numModelsSelected == 0}>Delete</button>
						</div>
						<div className="compatibility-groups-search-bar-container">
							<input className="compatibility-groups-search-input"
								type="text"
								value={searchModelName}
								onChange={(e) => setSearchModelName(e.target.value)}
								placeholder="Search by Model Name"
							/>
							<button className="compatibility-groups-search-button">Search</button>
						</div>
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
		</div>
	);
}
