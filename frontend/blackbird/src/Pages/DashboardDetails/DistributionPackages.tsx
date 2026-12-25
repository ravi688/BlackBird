import { useState, useEffect } from 'react';

import SearchBar from '../../components/SearchBar/SearchBar.tsx';
import SelectTable from '../../components/SelectTable/SelectTable.tsx';
import type { ColumnDescription } from '../../components/SelectTable/SelectTable.tsx';
import {
	HorizontalPaneContainer,
	HorizontalLeftPane,
	HorizontalRightPane
} from '../../components/HorizontalPane/HorizontalPane.tsx';

import DistributionPackageCreateWizard from './DistributionPackageCreateWizard.tsx';

import './DistributionPackages.css';

interface DistributionPackageInfo {
	packageID: number;
	targetGroup: string;
	version: string;
	creationTime: string;
	description: string;
}

type Status = "Live" | "Deployed" | "Aborted";

interface DistributionPackageStats {
	status: Status;
	numFailures: number;
	numSuccesses: number;
	numPendings: number;
	successRate: number;
}

async function getDistributionPackageStatsFromServer(packageIDs: Array<number>) : Promise<Map<number, DistributionPackageStats>> {
	return packageIDs.reduce((map, packageID) => {
		map.set(packageID, {
			status: (packageID % 2 == 0 ? "Live" : "Deployed") as Status,
			numFailures: 12,
			numSuccesses: 345,
			numPendings: 234,
			successRate: (packageID + 4 * (packageID % 3))
		} as DistributionPackageStats);
		return map;
	}, new Map<number, DistributionPackageStats>());
}

async function getDistributionPackageInfosFromServer(): Promise<DistributionPackageInfo[]> {
    return Array.from({ length: 40 }, (_, index) => ({
        packageID: index,
        targetGroup: "HB-IPKVM-R1",
        version: "v1.0.1",
        creationTime: "07:05, 03/11/2026",
        description: "Various fixes related to encoding performance"
    } as DistributionPackageInfo));
}

function prepareNiceDPInfo(packageInfo: DistributionPackageInfo) {
	return `${packageInfo.packageID}/${packageInfo.targetGroup}/${packageInfo.version}`;
}

export default function DistributionPackages() {

	const [ packageInfos, setPackageInfos ] = useState<DistributionPackageInfo[]>([]);
	const [ packageStats, setPackageStats ] = useState<Map<number, DistributionPackageStats>>(new Map());

	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ selectedPackageInfo, setSelectedPackageInfo ] = useState<DistributionPackageInfo | null>(null);
	const [ isCreate, setIsCreate ] = useState<boolean>(false);

	async function PopulateDistributionPackages() {
		try {
			const dpInfos = await getDistributionPackageInfosFromServer();
			const upstreamDPInfos : DistributionPackageInfo[]= dpInfos.map((d) => ({
                                                packageID: d.packageID,
                                                targetGroup: d.targetGroup,
                                                version: d.version,
                                                creationTime: d.creationTime,
                                                description: d.description
                                            }));
			setPackageInfos(upstreamDPInfos);
			const dpIDs: Array<number> = upstreamDPInfos.map((info) => (info.packageID));
			const upstreamDPStats = await getDistributionPackageStatsFromServer(dpIDs);
			setPackageStats(upstreamDPStats);
		} catch(err) {
			console.log(err);
		}
	}
	useEffect(() => {
		PopulateDistributionPackages();
	}, []);

	const handleOnSelectionChange = (selectedRowIndices: Set<number>) => 
	{
		if(selectedRowIndices.size == 1) {
			const selectedRowIndex: number = [...selectedRowIndices][0];
			setSelectedPackageInfo(packageInfos[selectedRowIndex]);
		}
		else {
			setSelectedPackageInfo(null);
		}
		setSelectedIds(selectedRowIndices);
		setNumRowsSelected(selectedRowIndices.size);
	};

	const onCreateClick = () => {
		setIsCreate(true);
	}

	const getSelectedStats = (): DistributionPackageStats | undefined => {
		if(selectedPackageInfo == null) {
			return undefined;
		}
		else {
			return packageStats.get(selectedPackageInfo.packageID);
		}
	}

	const checkAbortedOrDeployed = (): boolean | undefined => {
		const stats = getSelectedStats();
		if(stats == undefined) {
			return undefined;
		}
		else {
			return stats.status == "Aborted" || stats.status == "Deployed";
		}
	}

	const columns: ColumnDescription<DistributionPackageInfo>[] = [
                { 
                	name: "Distribution Package",
                	render: (_value: any,
								row: any,
								_rowIndex: number) => { 
						return (
							<div style={{ display: "flex", flexDirection: "column" }}>
								<label>{prepareNiceDPInfo(row)}</label>
								<label>{row.creationTime}</label>
							</div>
						)
				 }
               	},
                {
                	name: "Status",
					render: (_value: any,
								row: any,
								_rowIndex: number) => { 
						return (
							<div style={{ display: "flex", flexDirection: "column" }}>
								<label>{packageStats.get(row.packageID)?.status}</label>
								<label>{`${packageStats.get(row.packageID)?.successRate}%`}</label>
							</div>
						)
				 }
                },
            ];
	return (isCreate ?
		<div className="dp-container">
			<DistributionPackageCreateWizard />
		</div>
		:
		<div className="dp-container">
			<HorizontalPaneContainer>
				<HorizontalLeftPane title="Distribution Packages">
					<div className="dp-buttons-input-container">
						<button className="dp-create-button midsized-button" onClick={() => { onCreateClick(); }}>Create</button>
						<SearchBar
							placeholder="Search by Group Name"
							submitLabel="Search"
							onSubmit={(groupName: string) => { console.log("Group Name to search: ", groupName); }}
						/>
					</div>
					<div className="dp-table-container">
						<div className="dp-scroll-container">
							<SelectTable
								onKeyRequire={(row) => row.packageID}
								onSelectionChange={handleOnSelectionChange}
								selection={selectedIds}
								columns={columns} data={packageInfos}
							/>
						</div>
					</div>
				</HorizontalLeftPane>
				<HorizontalRightPane title={(selectedPackageInfo == null ? "" : prepareNiceDPInfo(selectedPackageInfo) )}>
					{ selectedPackageInfo !== null && (
						<div className="package-details-container">
							<div className="package-info-card-container">
								<label><b>Update Version</b>: {selectedPackageInfo.version}</label>
								<label><b>Package ID</b>: {selectedPackageInfo.packageID}</label>
								<label><b>Affected Compaitiblity Group</b>: {selectedPackageInfo.targetGroup}</label>
								<p><b>Description</b>: {selectedPackageInfo.description}</p>
							</div>
							<div className="package-stats-card-container">
								<label><b>Status</b>: {getSelectedStats()?.status}</label>
								<label><b>Failures</b>: {getSelectedStats()?.numFailures}</label>
								<label><b>Success</b>: {getSelectedStats()?.numSuccesses}</label>
								<label><b>Pending</b>: {getSelectedStats()?.numPendings}</label>
								<label><b>Success Rate</b>: {`${getSelectedStats()?.successRate}%`}</label>
							</div>
							<button className="dp-abort-button midsized-button" disabled={checkAbortedOrDeployed()}>Abort</button>
						</div>
					)}
					{ selectedPackageInfo == null && (
						<div className="dp-empty-pane-message-container">
							<label className="font-style-italic">
								{ numRowsSelected === 0 ? "No Package is Selected" : "Multiple packages are selected" }
							</label>
						</div>) }
				</HorizontalRightPane>
			</HorizontalPaneContainer>
		</div>
	);
}
