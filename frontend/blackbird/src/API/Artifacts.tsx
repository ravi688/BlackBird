
export interface ArtifactDownloadDetails {
    downloadURL: string;
    fileName: string;
    // number of bytes
    fileSize: number,
    // seconds
    expiresIn: number;
}

export async function getArtifactDownloadDetailsFromServer(artifactID: number): Promise<ArtifactDownloadDetails> {
    const response = await fetch(`/api/admin/artifacts/${artifactID}/download`, {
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

    const data = await response.json();
    return {
        downloadURL: data.download_url,
        fileName: data.file_name,
        fileSize: data.size,
        expiresIn: data.expires_in
    } as ArtifactDownloadDetails;
}

export interface Artifact {
    artifactID: number;
    artifactKey: string;
    fileName: string,
    fileSize: number,
    creationTime: string;
}

interface NewArtifactData {
    artifactKey: string;
    file: File;
}

interface ArtifactUploadDetails {
    temporaryID: number;
    uploadURL: string;
    expiresIn: number;
}

export async function getUploadDetailsFromServer(newArtifactData: NewArtifactData) : Promise<ArtifactUploadDetails> {
    const response = await fetch("/api/admin/artifacts/create", {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            artifact_key : newArtifactData.artifactKey,
            content_type: "application/octet-stream",
            file_name: newArtifactData.file.name,
            size: newArtifactData.file.size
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
        temporaryID: data.temporary_id,
        uploadURL: data.upload_url,
        expiresIn: data.expires_in
    } as ArtifactUploadDetails;
}

async function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      resolve();
    }

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function sendUploadAlive(temporaryID: number, signal: AbortSignal): Promise<void> {
    if(!signal.aborted) {
        await delay(200, signal);
    }
    while (!signal.aborted) {
        const response = await fetch("/api/admin/artifacts/upload-alive", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                temporary_id: temporaryID
            }),
            signal
        });
        if (response.status == 401) {
            throw new Error("Invalid credentails");
        }

        if (!response.ok) {
            throw new Error((await response.json()).detail);
        }
        await delay(800, signal);
  }
}

async function uploadFile(file: File, uploadURL: string, signal: AbortSignal): Promise<Response> {
    const uploadResponse = await fetch(uploadURL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/octet-stream"
      },
      body: file,
      signal
    });
    return uploadResponse;
}

async function sendUploadComplete(temporaryID: number) {
    const response = await fetch("/api/admin/artifacts/upload-complete", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            temporary_id: temporaryID
        }),
    });

    if (response.status == 401) {
        throw new Error("Invalid credentails");
    }

    if (!response.ok) {
        throw new Error((await response.json()).detail);
    }

    const data = await response.json();

    return {
        artifactID: data.artifact_id,
        artifactKey: data.artifact_key,
        creationTime: data.creation_time
    } as Artifact;
}

export async function createArtifactToServer(newArtifactData: NewArtifactData): Promise<Artifact> {
    const controller = new AbortController();
    const uploadDetails = await getUploadDetailsFromServer(newArtifactData);
    console.log('Upload Details: ', uploadDetails);
    const keepAliveTask = sendUploadAlive(uploadDetails.temporaryID, controller.signal);
    try {
        const uploadTask = uploadFile(newArtifactData.file, uploadDetails.uploadURL, controller.signal);
        const uploadResponse = await Promise.race([
            uploadTask,
            keepAliveTask.then(() => {
                throw new Error("Keep-alive unexpectedly stopped");
            })
        ]);

        if(!uploadResponse.ok) {
            throw new Error(`Upload failed: HTTP ${uploadResponse.status}`);
        }
    } finally {
        controller.abort();
        await Promise.allSettled([
            keepAliveTask
        ]);
    }
    const artifact = await sendUploadComplete(uploadDetails.temporaryID);
    return artifact;
}

export async function getArtifactsFromServer() : Promise<Artifact[]>
{
    const response = await fetch("/api/admin/artifacts/list", {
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
    const artifactArray : Artifact[] = data.map((p: any) => ({
        artifactID: p.artifact_id,
        artifactKey: p.artifact_key,
        fileName: p.file_name,
        fileSize: p.size,
        creationTime: p.creation_time
    }));

    return artifactArray;
}

