export interface NewDistributionPackageData {
	groupID: number;
	artifactID: number;
	// "High", "Medium", "Low"
	priority: string;
	version: string;
	summary: string; 
}

export interface DistributionPackage {
	packageID: number;
	groupID: number;
	artifactID: number;
	// "High", "Medium", "Low"
	priority: string;
	version: string;
	creationTime: string;
	description: string;
}


export async function createDistributionPackageOnServer(newPackageData: NewDistributionPackageData) : Promise<DistributionPackage> {
    const response = await fetch("/api/admin/distribution-packages/create", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            group_id : newPackageData.groupID,
            artifact_id : newPackageData.artifactID,
            priority : newPackageData.priority,
            version: newPackageData.version,
            description: newPackageData.summary
        })
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json();
    return {
    	packageID: data.package_id,
    	groupID: data.group_id,
    	artifactID: data.artifact_id,
    	priority: data.priority,
    	version: data.version,
    	creationTime: data.creation_time,
    	description: data.description
    } as DistributionPackage;
}

export async function getDistributionPackagesFromServer(): Promise<DistributionPackage[]> {
    const response = await fetch("/api/admin/distribution-packages/list", {
        method: "GET",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include"
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json()
    const packages : DistributionPackage[] = data.map((p: any) => ({
        packageID: p.package_id,
        groupID: p.group_id,
        artifactID: p.artifact_id,
        priority: p.priority,
        version: p.version,
        creationTime: p.creation_time,
        description: p.description
    }));

    return packages;
}
