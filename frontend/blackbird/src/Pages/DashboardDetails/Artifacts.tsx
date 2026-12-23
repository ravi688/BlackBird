import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import WizardWindow from '../../components/WizardWindow/WizardWindow.tsx';
import InputField from '../../components/InputField/InputField.tsx';
import FileInput from '../../components/FileInput/FileInput.tsx';

import './Models.css';

interface Artifact {
	artifactID: number;
	artifactKey: string;
	creationTime: string;
}

interface NewArtifactData {
	file: File | undefined;
	artifactKey: string;
}

async function getArtifactsFromServer(): Promise<Artifact[]> {
	const artifacts: Artifact[] = Array.from({ length: 20 }, (_, index) => ({
    	artifactID: (index + 1),
    	artifactKey: `artifact-${index + 1}`,
    	creationTime: new Date().toISOString()
	}));
	return artifacts;
}

async function createArtifactToServer(_file: File, artifactKey: string): Promise<Artifact> {
	return {
		artifactID: 34234,
		artifactKey: artifactKey,
		creationTime: new Date().toISOString()
	}
}

interface ArtifactDownloadDetails {
	downloadUrl: string;
	filename: string;
}

async function getArtifactDownloadDetailsFromServer(_artifactID: number): Promise<ArtifactDownloadDetails> {
	return {
		downloadUrl: "https://mirror.clarkson.edu/linuxmint-images/stable/27/linuxmint-27-cinnamon-64bit.iso",
		filename: "linuxmint-27-cinnamon-64bit.iso"
	};
}

function validateInput(artifactData: NewArtifactData) : boolean {
	// The artifactKey isn't allowed to contain a whitespace character
	const containsWhitespace = /\s/.test(artifactData.artifactKey);
	const isArtifactNameEmpty = artifactData.artifactKey == "";
	return !containsWhitespace && !isArtifactNameEmpty && artifactData.file != undefined;
}

export default function Artifacts() {

	const [ artifacts, setArtifacts ] = useState<Artifact[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ searchArtifactKey, setSearchArtifactKey ] = useState<string>("");
	const [ isCreateArtifact, setIsCreateArtifact ] = useState<boolean>(false);
	const defaultNewArtifactData : NewArtifactData = {
		file: undefined,
		artifactKey: ""
	};
	const [ newArtifactData, setNewArtifactData ] = useState<NewArtifactData>(defaultNewArtifactData);

	async function PopulateArtifacts() {
		try {
			const result = await getArtifactsFromServer();
			const upstreamArtifacts : Artifact[]= result.map((d) => ({
                                                artifactID: d.artifactID,
                                                artifactKey: d.artifactKey,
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

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		setSelectedIds(selectedRowIndices);
	};

	const handleUploadAndCreate = async () => {
		const isValid: boolean = validateInput(newArtifactData);
		if (!isValid) {
			throw new Error("Input data is invalid");
		}
		await createArtifactToServer(newArtifactData.file!, newArtifactData.artifactKey);
		// Success
		setIsCreateArtifact(false);
		// Re-populate the Models
		PopulateArtifacts();
	}

	const getSelectedArtifact = () => {
		if (selectedIds.size == 0) {
			return undefined;
		}
		const index = [...selectedIds][0];
		return artifacts[index];
	}

	const onCreateClick = () => {
		setNewArtifactData(defaultNewArtifactData);
		setIsCreateArtifact(true);
	}

	const handleDownload = async () => {
		try {
			const selectedArtifact = getSelectedArtifact();
			if(!selectedArtifact)
				return;

			const data: ArtifactDownloadDetails = await getArtifactDownloadDetailsFromServer(selectedArtifact.artifactID);

        	// 2. Create temporary anchor element
			const anchor = document.createElement("a");
			anchor.href = data.downloadUrl;
			anchor.download = data.filename;

			// 3. Trigger browser download
			document.body.appendChild(anchor);
			anchor.click();

        	// 4. Cleanup
        	document.body.removeChild(anchor);
    	}
    	catch (error) {
        	console.error("Download failed:", error);
    	}
	};

	const onDownloadClick = () => {
		handleDownload();
	}

	const onSubmit = async () => {
		await handleUploadAndCreate();
	}

	const onCancel = async () => {
		setIsCreateArtifact(false)
	}

	const columns: ColumnDescription<Artifact>[] = [
                { name: "Artifact ID", value: (row) => row.artifactID },
                { name: "Artifact Key", value: (row) => row.artifactKey },
                { name: "Creation Time", value: (row) => row.creationTime }
            ];
	return (
		<div className="models-container">
			<div className="models-content-container">
				<div className="models-buttons-input-container">
					<div className="models-table-buttons-container">
						<button className="models-search-button" onClick={onCreateClick}>Create</button>
						<button className="models-search-button" onClick={onDownloadClick} disabled={selectedIds.size != 1}>Download</button>
					</div>
					<div className="search-bar-container">
						<input className="models-search-input"
							type="text"
							value={searchArtifactKey}
							onChange={(e) => setSearchArtifactKey(e.target.value)}
							placeholder="Search by Artifact key"
						/>
						<button className="models-search-button">Search</button>
						<button className="models-search-button">Search By Artifact ID</button>
					</div>
				</div>
				<div className="models-table-container">
					<div className="models-scroll-container">
						<SelectTable
							onKeyRequire={(row) => row.artifactID}
							onSelectionChange={handleOnSelectionChange}
							selection={selectedIds}
							columns={columns} data={artifacts}
						/>
					</div>
				</div>
			</div>

			<WizardWindow
				title="Create Artifact"
				submitLabel="Create"
				open={isCreateArtifact}
				onSubmit={onSubmit}
				onCancel={onCancel}
			>
				<FileInput onChange={ (file) => { setNewArtifactData({...newArtifactData, file: file }); }}/>
				<InputField
					label="Artifact Key"
					type="text"
					placeholder="HyperKVM/HB-IPKVM-HK-R1"
					onChange={ (e) => { setNewArtifactData({...newArtifactData, artifactKey: e.target.value }) }}
					value={newArtifactData.artifactKey}
				/>
			</WizardWindow>
			
		</div>
	);
}
