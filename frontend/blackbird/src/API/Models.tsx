
interface NewModelData {
    modelName: string;
    description: string;
}

export async function createModelToServer(newModelData: NewModelData) : Promise<number> {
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

export async function deleteModelsToServer(modelIDs: Array<number>) : Promise<number> {
    const response = await fetch("/api/admin/models/delete", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify(modelIDs)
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

type EditModelData = NewModelData;

interface ModelData {
    modelID: number;
    modelName: string;
    description: string;
}

export async function editModelToServer(modelID: number, editModelData: EditModelData) : Promise<ModelData> {
    const response = await fetch("/api/admin/models/edit", {
        method: "PATCH",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            id: modelID,
            model_name: editModelData.modelName,
            description: editModelData.description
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
        modelID: data.id,
        modelName: data.model_name,
        description: data.description
    } as ModelData;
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

