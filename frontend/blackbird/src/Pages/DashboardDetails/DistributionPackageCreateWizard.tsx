import { useState, useEffect } from 'react';

import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';
import DropDownField from '../../components/DropDownField/DropDownField.tsx';
import InputDropDownField from '../../components/InputDropDownField/InputDropDownField.tsx';
import SearchBar from '../../components/SearchBar/SearchBar.tsx';
import CompatibilityGroupTable from './CompatibilityGroupTable.tsx';
import ArtifactTable from './ArtifactTable.tsx';

import {
 	getGroupsFromServer,
} from '../../API/CompatibilityGroups.tsx';

import type {
	CompatibilityGroup
} from '../../API/CompatibilityGroups.tsx';

import {
 	getArtifactsFromServer,
} from '../../API/Artifacts.tsx';

import type {
	Artifact
} from '../../API/Artifacts.tsx';

import type {
	NewDistributionPackageData
} from '../../API/DistributionPackages.tsx';

import './DistributionPackageCreateWizard.css';

export const Priority = {
    High: "High",
    Medium: "Medium",
    Low: "Low"
} as const;

export type Priority = typeof Priority[keyof typeof Priority];

interface DistributionPackageCreateWizardProps {
	onCreate: (data: NewDistributionPackageData) => void;
}

export default function DistributionPackageCreateWizard({
	onCreate
} : DistributionPackageCreateWizardProps) {
	const [ groupName, setGroupName ] = useState<string>("");
	const [ artifactKey, setArtifactKey ] = useState<string>("");
	const [ priority, setPriority ] = useState<Priority | null>(null);
	const [ version, setVersion ] = useState<string>("");
	const [ description, setDescription ] = useState<string>("");
	const [ error, setError ] = useState<string | null>(null);
	const [ groupSearchInput, setGroupSearchInput ] = useState<string>("");
	const [ artifactSearchInput, setArtifactSearchInput ] = useState<string>("");

	const [ groups, setGroups ] = useState<CompatibilityGroup[]>([]);
	const [ artifacts, setArtifacts ] = useState<Artifact[]>([]);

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

	async function PopulateArtifacts() {
		try {
			const result = await getArtifactsFromServer();
			const upstreamArtifacts : Artifact[]= result.map((d) => ({
                                                artifactID: d.artifactID,
                                                artifactKey: d.artifactKey,
                                                fileName: d.fileName,
                                                fileSize: d.fileSize,
                                                creationTime: d.creationTime
                                            }));
			setArtifacts(upstreamArtifacts);
		} catch(err) {
			console.log(err);
		}
	}	

	useEffect(() => {
		PopulateArtifacts();
	}, []);

	return (
		<div className="fit-to-parent-flex-column-container">
			<div className="center-align-container">
				<h3>Create Distribution Package</h3>
			</div>
			<div className="fit-to-parent-flex-column-container" style={{ padding: "20px", gap: "20px" }}>
				<InputDropDownField
					label="Target Compatibility Group"
					placeholder="HB-IPKVM-HK-R1"
					onChange={ (value) => { setGroupName(value); }}
					onFocus={() => {
						setGroupSearchInput("");
						PopulateGroups();
					}}
					value={groupName}
				>
					<div className="fit-to-parent-flex-column-container" style={{ padding: "5px", gap: "5px" }}>
						<SearchBar
							placeholder="Search by group name"
							submitLabel="Search"
							onSubmit={(value) => { setGroupSearchInput(value); }}
						/>
						<CompatibilityGroupTable
							groups={groups}
							onGroupSelect={(group) => { if(group != null) setGroupName(group.groupName); }}
							searchInput={groupSearchInput}
						/>
					</div>
				</InputDropDownField>
				<InputDropDownField
						label="Target Artifact"
						placeholder="Artifact Key"
						onChange={ (value) => { setArtifactKey(value); }}
						onFocus={() => {
							setArtifactSearchInput("");
							PopulateArtifacts();
						}}
						value={artifactKey}
				>
					<div className="fit-to-parent-flex-column-container" style={{ padding: "5px", gap: "5px" }}>
						<SearchBar
							placeholder="Search by artifact key"
							submitLabel="Search"
							onSubmit={(value) => { setArtifactSearchInput(value); }}
						/>
						<ArtifactTable
							artifacts={artifacts}
							onArtifactSelect={(artifact) => { if(artifact != null) setArtifactKey(artifact.artifactKey); }}
							searchInput={artifactSearchInput}
						/>
					</div>
				</InputDropDownField>
				<DropDownField<Priority>
					label="Priority"
	    			items={[
	    				Priority.High,
	    				Priority.Medium,
	    				Priority.Low
	    			]}
	    			value={priority}
	    			onChange={setPriority}
	    			placeholder="Type here"
	    		/>
				<InputField
						label="Version"
						type="text"
						placeholder="v1.0.1.3434324"
						onChange={ (e) => { setVersion(e.target.value); }}
						value={version}
				/>
				<TextArea
						label="Short Description"
						placeholder="Fixes for video encoding glitches; and Performance improvements"
						onChange={ (e) => { setDescription(e.target.value); }}
						value={description}
				/>
				{ error && (<label style={{ color: "red" }}>{error}</label>)}
				<button
					className="submit-button midsized-button"
					onClick={async () => {
						try {
							const group = groups.find(g => g.groupName == groupName);
							const artifact = artifacts.find(a => a.artifactKey == artifactKey)
							if (group == null || artifact == null) {
								throw Error("Either group name or artifact key is non-existent, try refreshing");
							}
							if(priority == null) {
								throw Error("Please specify priority");
							}
							await onCreate({
								groupID: group.groupID,
								artifactID: artifact.artifactID,
								priority: priority.toString(),
								version: version,
								summary: description
							});
						} catch(e) {
							console.error(e);
							if(e instanceof Error) {
								setError(e.message)
							}
						}
					}}
				>
					Create
				</button>
			</div>
		</div>
	);
}
