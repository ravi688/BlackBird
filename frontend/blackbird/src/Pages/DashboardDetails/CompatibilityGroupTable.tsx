import { useState, useMemo } from 'react';

import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';

import type {
	CompatibilityGroup
} from '../../API/CompatibilityGroups.tsx';


import './CompatibilityGroupTable.css';

interface CompatibilityGroupTableProps {
	groups: CompatibilityGroup[];
	onGroupSelect: (group: CompatibilityGroup | null) => void;
	searchInput?: string;
}

export default function CompatibilityGroupTable({
	groups,
	onGroupSelect,
	searchInput=""
} : CompatibilityGroupTableProps) {
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());

	const filteredGroups = useMemo(() => {
		const search = searchInput.toLowerCase();
		if(!search)
			return groups;
		setSelectedIds(new Set<number>());
		return groups.filter(item =>
			item.groupName.toLowerCase().startsWith(search)
		);
	}, [groups, searchInput]);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			const group = filteredGroups[selectedRowIndex];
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
				{ filteredGroups.length > 0 ? (
					<SelectTable
						onKeyRequire={(row) => row.groupID}
						onSelectionChange={handleOnSelectionChange}
						selection={selectedIds}
						columns={columns} data={filteredGroups}
					/>) :
				(
					<label>No Match found</label>
				) }
			</div>
		</div>
    );
}