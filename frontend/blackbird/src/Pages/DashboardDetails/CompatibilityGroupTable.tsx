import { useState, useEffect } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';

import {
 	getGroupsFromServer,
} from '../../API/CompatibilityGroups.tsx';

import type {
	CompatibilityGroup
} from '../../API/CompatibilityGroups.tsx';


import './CompatibilityGroupTable.css';

interface CompatibilityGroupTableProps {
	onGroupSelect: (group: CompatibilityGroup) => void;
	searchInput?: string;
}

export default function CompatibilityGroupTable({
	onGroupSelect,
	searchInput=""
}) {
	const [ groups, setGroups ] = useState<CompatibilityGroup[]>([]);
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());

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
			onGroupSelect(group);
		}
		else {
			onGroupSelect(null);
		}
		setSelectedIds(selectedRowIndices);
	};

	const columns: ColumnDescription<CompatibilityGroup>[] = [
                { name: "Group ID", value: (row) => row.groupID },
                { name: "Group Name", value: (row) => row.groupName },
            ];

    return (
		<div className="table-container">
			<div className="table-scroll-container">
				<SelectTable
					onKeyRequire={(row) => row.groupID}
					onSelectionChange={handleOnSelectionChange}
					selection={selectedIds}
					columns={columns} data={groups}
				/>
			</div>
		</div>
    );
}