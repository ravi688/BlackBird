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

import {
	createDistributionPackageOnServer
} from '../../API/DistributionPackages.tsx';

import type {
	NewDistributionPackageData,
	DistributionPackage
} from '../../API/DistributionPackages.tsx';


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


import './DistributionPackages.css';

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

async function getDistributionPackagesFromServer(): Promise<DistributionPackage[]> {
    return Array.from({ length: 40 }, (_, index) => ({
        packageID: index,
        groupID: index * 2,
        artifactID: index * 2 + 1,
        priority: "High",
        version: "v1.0.1",
        creationTime: "07:05, 03/11/2026",
        description: "Various fixes related to encoding performance"
    } as DistributionPackage));
}

function prepareNiceDPInfo(packageInfo: DistributionPackage) {
	return `${packageInfo.packageID}/${packageInfo.groupID}/${packageInfo.version}`;
}

function validateString(value: string) {
	const containsWhitespace = /\s/.test(value);
	const isEmpty = value == "";
	return !containsWhitespace && !isEmpty
}

function validateSummary(value: string) {
	return value != "";
}

function validateNewPackageData(newPackageData: NewDistributionPackageData): boolean {
	return validateString(newPackageData.priority)
	&& validateString(newPackageData.version)
	&& validateSummary(newPackageData.summary);
}

export default function DistributionPackages() {

	const [ packageInfos, setPackageInfos ] = useState<DistributionPackage[]>([]);
	const [ packageStats, setPackageStats ] = useState<Map<number, DistributionPackageStats>>(new Map());

	const [ selectedIds, setSelectedIds ] = useState<Set<number>>(new Set<number>());
	const [ numRowsSelected, setNumRowsSelected] = useState<number>(0);
	const [ selectedPackageInfo, setSelectedPackageInfo ] = useState<DistributionPackage | null>(null);
	const [ isCreate, setIsCreate ] = useState<boolean>(false);

	async function PopulateDistributionPackages() {
		try {
			const dpInfos = await getDistributionPackagesFromServer();
			const upstreamDPInfos : DistributionPackage[]= dpInfos.map((d) => ({
                                                packageID: d.packageID,
                                                groupID: d.groupID,
                                                artifactID: d.artifactID,
                                                priority: d.priority,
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

	const handleDistributionPackageCreate = async (newPackageData: NewDistributionPackageData) => {
		if(!validateNewPackageData(newPackageData))
			throw Error("Invalid Input");
		const result = await createDistributionPackageOnServer({
			groupID: newPackageData.groupID,
			artifactID: newPackageData.artifactID,
			priority: newPackageData.priority,
			version: newPackageData.version,
			summary: newPackageData.summary
		});
		console.log("Created package: ", result);
		setIsCreate(false);
		PopulateDistributionPackages();
	}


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

	const columns: ColumnDescription<DistributionPackage>[] = [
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
			<DistributionPackageCreateWizard
				onCreate={handleDistributionPackageCreate}
				groups={groups}
				artifacts={artifacts}
				onGroupFocus={PopulateGroups}
				onArtifactFocus={PopulateArtifacts}
			/>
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
								<label><b>Affected Compaitiblity Group</b>: {selectedPackageInfo.groupID}</label>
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
