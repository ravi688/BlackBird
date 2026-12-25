import { useState } from 'react';

import InputField from '../../components/InputField/InputField.tsx';
import TextArea from '../../components/TextArea/TextArea.tsx';
import DropDownField from '../../components/DropDownField/DropDownField.tsx';
import InputDropDownField from '../../components/InputDropDownField/InputDropDownField.tsx';
import CompatibilityGroupTable from './CompatibilityGroupTable.tsx';
import ArtifactTable from './ArtifactTable.tsx';

import './DistributionPackageCreateWizard.css';

enum Priority {
	High = "High",
	Medium = "Medium",
	Low = "Low"
}

export default function DistributionPackageCreateWizard() {
	const [ groupName, setGroupName ] = useState<string>("");
	const [ artfactKey, setArtifactKey ] = useState<string>("");
	const [ priority, setPriority ] = useState<Priority | null>(null);
	const [ version, setVersion ] = useState<string>("");
	const [ description, setDescription ] = useState<string>("");
	return (
		<div className="fit-to-parent-flex-column-container">
			<div className="center-align-container">
				<h3>Create Distribution Package</h3>
			</div>
			<div className="fit-to-parent-flex-column-container" style={{ padding: "20px", gap: "20px" }}>
				<InputDropDownField
					label="Target Compatibility Group"
					type="text"
					placeholder="HB-IPKVM-HK-R1"
					onChange={ (value) => { setGroupName(value); }}
					value={groupName}
				>
					<CompatibilityGroupTable onGroupSelect={(group) => { if(group != null) setGroupName(group.groupName); }}/>
				</InputDropDownField>
				<InputDropDownField
						label="Target Artifact"
						type="text"
						placeholder="Artifact Key"
						onChange={ (value) => { setArtifactKey(value); }}
						value={artfactKey}
				>
					<ArtifactTable onArtifactSelect={(artifact) => { if(artifact != null) setArtifactKey(artifact.artifactKey); }}/>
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
				<button className="submit-button midsized-button">Create</button>
			</div>
		</div>
	);
}
