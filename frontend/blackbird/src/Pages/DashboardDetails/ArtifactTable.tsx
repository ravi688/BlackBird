import { useState, useMemo } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';

import type {
	Artifact
} from '../../API/Artifacts.tsx';


import './CompatibilityGroupTable.css';

interface ArtifactTableProps {
	artifacts: Artifact[];
	onArtifactSelect: (artifact: Artifact | null) => void;
	searchInput?: string;
}

export default function ArtifactTable({
	artifacts,
	onArtifactSelect,
	searchInput=""
} : ArtifactTableProps) {
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());

	const filteredArtifacts = useMemo(() => {
		const search = searchInput.toLowerCase();
		if(!search)
			return artifacts;
		setSelectedIds(new Set<number>());
		console.log("Artifact Search: ", search);
		return artifacts.filter(item =>
			item.artifactKey.toLowerCase().startsWith(search)
		);
	}, [artifacts, searchInput]);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const artifact = filteredArtifacts[selectedRowIndex];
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
				{ filteredArtifacts.length > 0 ? (
					<SelectTable
						onKeyRequire={(row) => row.artifactID}
						onSelectionChange={handleOnSelectionChange}
						selection={selectedIds}
						columns={columns} data={filteredArtifacts}
					/>) :
				(
					<label>No Match found</label>
				) }
			</div>
		</div>
    );
}