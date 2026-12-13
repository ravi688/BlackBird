import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import FooterSaveButton from '../../components/FooterSaveButton/FooterSaveButton.tsx';
import ModalWindow from '../../components/ModalWindow/ModalWindow.tsx';

import './CompatibilityGroups.css';

interface Model {
	modelID: number;
	modelName: string;
}

interface TableRow {
	groupID: number;
	groupName: string;
	description: string;
	models: Array<Model>;
}

function getModelsFromServerForGroupID(groupID: number) : Array<Model> {
	return Array.from({ length: 5 + groupID * 5 }, (_, index) => ({
		modelID: index * 2 + groupID,
		modelName: `HB-IPKVM-HK-${String(index + 1).padStart(3, "0")}-R1`
	}));
}

async function getGroupsFromServer(): Promise<TableRow[]> {
    return Array.from({ length: 40 }, (_, index) => ({
        groupID: index,
        groupName: `HB-IPKVM-R1`,
        description: "KVM over IP device with hardware revision R1",
        models: getModelsFromServerForGroupID(index)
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
				className="compatibility-groups-search-input"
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
				className="compatibility-groups-text-area"
			/>
		</div>
	);
}

export default function CompatibilityGroups() {

	const [ groups, setGroups ] = useState<TableRow[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ selectedModelIds, setSelectedModelIds ] = useState<Set<number>>(new Set<number>());
	const [ info, setInfo ] = useState<string>("");
	const [ isSuccess, setIsSuccess ] = useState<boolean | null>(null);
	const [ searchGroupName, setSearchGroupName ] = useState<string>("");
	const [ searchModelName, setSearchModelName ] = useState<string>("");
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ numModelsSelected, setNumModelsSelected] = useState<number>(0);
	const [ isCreateGroup, setIsCreateGroup ] = useState<boolean>(false);
	const defaultGroupData : TableRow = {
		groupID: -1,
		groupName: "",
		description: "",
		models : []
	};
	const [ selectedGroup, setSelectedGroup ] = useState<TableRow | null>(null);
	const [ newGroupData, setNewGroupData ] = useState<TableRow>(defaultGroupData);

	async function PopulateGroups() {
		try {
			const result = await getGroupsFromServer();
			const upstreamGroups : TableRow[]= result.map((d) => ({
                                                groupID: d.groupID,
                                                groupName: d.groupName,
                                                description: d.description,
                                                models: d.models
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
			setSelectedGroup(groups[selectedRowIndex]);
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

	const handleSave = () => {
		setInfo("saved!");
		setIsSuccess(true);
	};

	const closeCreateGroupWizard = () => {
		setNewGroupData(defaultGroupData);
		setIsCreateGroup(false);
	}

	const handleCreate = () => {
		// TODO: do some input validation to prompt to user to make corrections.
		closeCreateGroupWizard();
	}

	const onCreateClick = () => {
		setNewGroupData(defaultGroupData);
		setIsCreateGroup(true);
	}

	const columns: ColumnDescription<TableRow>[] = [
                { name: "Group ID", value: (row) => row.groupID < 0 ? "NEW" : row.groupID },
                { name: "Group Name", value: (row) => row.groupName },
            ];
	const modelColumns: ColumnDescription<Model>[] = [
                { name: "Model ID", value: (row) => row.modelID < 0 ? "NEW" : row.modelID },
                { name: "Model Name", value: (row) => row.modelName },
            ];
	return (
		<div className="compatibility-groups-container">
			<div className="compatibility-groups-pane-container">
				<div className="compatibility-groups-left-pane-container">
					<div className="pane-title-container">
						<label className="pane-title">Compatibility Groups</label>
					</div>
					<div className="compatibility-groups-buttons-input-container">
						<div className="compatibility-groups-table-buttons-container">
							<button className="compatibility-groups-search-button" onClick={() => { onCreateClick(); }} >Create</button>
							<button className="compatibility-groups-search-button" disabled={numRowsSelected == 0}>Delete</button>
							<button className="compatibility-groups-search-button" disabled={numRowsSelected != 1}>Edit</button>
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
				</div>
				<div className="compatibility-groups-right-pane-container">
					{ selectedGroup !== null && (<div className="group-details-container">
					<div className="pane-title-container">
						<label className="pane-title">{selectedGroup.groupName}</label>
					</div>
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
								columns={modelColumns} data={selectedGroup.models}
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
				</div>
			</div>

			<div className="compatibility-groups-footer-container">
				<FooterSaveButton description={isSuccess ? info : ""} onClick={handleSave}/>
			</div>

			<ModalWindow
				open={isCreateGroup}
				onOutsideClick={() => { closeCreateGroupWizard(); }}
				title="Group Details"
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
					<button
						className="compatibility-groups-search-button midsized-button"
						onClick={() => { handleCreate(); }}
					>
						Add
					</button>
			</ModalWindow>
		</div>
	);
}
