
interface NewModelData {
    modelName: string;
    description: string;
}

export async function createModelToServer(newModelData: NewModelData) : Promise<int> {
    const response = await fetch("/api/admin/models/create", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            "model" : newModelData.modelName,
            "description" : newModelData.description
        })
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json();
    return data.device_id;
}


interface ModelData {
	modelID: number;
	modelName: string;
	description: string;
}

export async function getModelsFromServer() : Promise<ModelData[]>
{
    const response = await fetch("/api/admin/models/list", {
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
    const modelDataArray : ModelData[] = data.map((p: any) => ({
        modelID: p.id,
        modelName: p.model,
        description: p.description
    }));

    return modelDataArray;
}

