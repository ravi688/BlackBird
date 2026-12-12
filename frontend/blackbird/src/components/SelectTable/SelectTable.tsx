// SelectTable.tsx

import "./SelectTable.css";

import { useState, useEffect } from 'react';

export interface ColumnDescription<T> {
    name: string;

    render?: (
        value: any,
        row: T,
        rowIndex: number,
        columnIndex: number
    ) => React.ReactNode;

    value?: (row: T) => any;
}

interface SelectTableProps<T> {
    columns: ColumnDescription<T>[];
    data: T[];
    onSelectionChange: (selectedIds: Set<number>) => void;
    selection? : Set<number>
    onKeyRequire: (row: T) => number;
}

export default function SelectTable<T>({
    columns,
    data,
    onSelectionChange,
    selection,
    onKeyRequire
}: SelectTableProps<T>) {
	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	useEffect(() =>
		  {
			  if(selection) {
				  setSelectedIds(selection);
			  }
		  }, [selection]);
	const handleRowClick = (id: number) => {
		const newSelected = new Set(selectedIds);
		if(newSelected.has(id)) {
			newSelected.delete(id);
		} else {
			newSelected.add(id);
		}
		setSelectedIds(newSelected);
		onSelectionChange(newSelected);
	}
    return (
        <table className="simple-table">
            <thead>
                <tr>
                    {columns.map((column, index) => (
                        <th className="table-header" key={index}>
                            {column.name}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="table-row">
                {data.map((row: T, rowIndex: number) => {
			const isSelected = selectedIds.has(rowIndex);
			return (
		<tr key={onKeyRequire ? onKeyRequire(row) : rowIndex}
		    	onClick={
				() => handleRowClick(rowIndex)
			}
			onMouseEnter={(e) => {
				if(!isSelected) e.currentTarget.style.backgroundColor = "#ffffff";
				else e.currentTarget.style.background = "#b6cafc";
			}}
			onMouseLeave={(e) => {
				if(!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
				else e.currentTarget.style.background ="#a2bbfa";
			}}
		    	style={{
			    cursor: isSelected ? "pointer" : "default",
			    backgroundColor: isSelected ? "#a2bbfa" : "transparent" }}
			>
                        {columns.map((column, columnIndex) => {
                            const value = column.value
                                ? column.value(row)
                                : undefined;

                            return (
                                <td key={columnIndex}>
                                    {column.render
                                        ? column.render(
                                              value,
                                              row,
                                              rowIndex,
                                              columnIndex
                                          )
                                        : value}
                                </td>
                            );
                        })}
                    </tr>);
		})}
            </tbody>
        </table>
    );
}
