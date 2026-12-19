export interface CompatibilityGroup {
    groupID: number;
    groupName: string;
    description: string;
}


export interface CompatibilityGroupData {
    groupName: string;
    description: string;
}

export async function createGroupToServer(groupData: CompatibilityGroupData) : Promise<number> {
    const response = await fetch("/api/admin/compatibility-groups/create", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            "group_name" : groupData.groupName,
            "description" : groupData.description
        })
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json();
    return data.id;
}

export async function deleteGroupsToServer(groupIDs: Array<number>) : Promise<number> {
    const response = await fetch("/api/admin/compatibility-groups/delete", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify(groupIDs)
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json();
    if (data.rows_affected == undefined) {
        throw new Error("Unexpectd response from the server");
    }
    return data.rows_affected;
}

export async function getGroupsFromServer() : Promise<CompatibilityGroup[]>
{
    const response = await fetch("/api/admin/compatibility-groups/list", {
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
        throw new Error("Server error");
    }

    const data = await response.json()
    const groupDataArray : CompatibilityGroup[] = data.map((p: any) => ({
        groupID: p.id,
        groupName: p.group_name,
        description: p.description
    }));

    return groupDataArray;
}

export interface GroupModelData {
    modelID: number;
    modelName: string;
}

export async function getModelsForGroupFromServer(groupID: number) : Promise<GroupModelData[]>
{
    const response = await fetch(`/api/admin/compatibility-groups/${groupID}/models`, {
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
        throw new Error("Server error");
    }

    const data = await response.json()
    const modelDataArray : GroupModelData[] = data.map((p: any) => ({
        modelID: p.id,
        modelName: p.model_name,
    }));

    return modelDataArray;
}
