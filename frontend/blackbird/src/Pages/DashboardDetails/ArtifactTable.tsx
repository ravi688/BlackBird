import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';

import {
 	getArtifactsFromServer,
} from '../../API/Artifacts.tsx';

import type {
	Artifact
} from '../../API/Artifacts.tsx';


import './CompatibilityGroupTable.css';

interface ArtifactTableProps {
	onArtifactSelect: (artifact: Artifact) => void;
	searchInput?: string;
}

export default function ArtifactTable({
	onArtifactSelect,
	searchInput=""
}) {
	const [ artifacts, setArtifacts ] = useState<Artifact[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());

	async function PopulateGroups() {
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
		PopulateGroups();
	}, []);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const artifact = artifacts[selectedRowIndex];
			onArtifactSelect(artifact);
		}
		else {
			onArtifactSelect(null);
		}
		setSelectedIds(selectedRowIndices);
	};

	const columns: ColumnDescription<Artifact>[] = [
                { name: "Artifact ID", value: (row) => row.artifactID },
                { name: "Artifact Key", value: (row) => row.artifactKey },
                { name: "File Name", value: (row) => row.fileName },
                { name: "Size (in bytes)", value: (row) => row.fileSize },
                { name: "Creation Time", value: (row) => row.creationTime }
            ];
    return (
		<div className="table-container">
			<div className="table-scroll-container">
				<SelectTable
					onKeyRequire={(row) => row.artifactID}
					onSelectionChange={handleOnSelectionChange}
					selection={selectedIds}
					columns={columns} data={artifacts}
				/>
			</div>
		</div>
    );
}