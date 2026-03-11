import { get, set } from 'idb-keyval';

const STORAGE_KEY = "futurefrontier_scans";

const isBrowser = typeof window !== "undefined";

const getStoredProjects = async (): Promise<Record<string, DesignItem>> => {
    if (!isBrowser) return {};
    try {
        const data = await get(STORAGE_KEY);
        return data || {};
    } catch {
        return {};
    }
};

const saveStoredProjects = async (projects: Record<string, DesignItem>) => {
    if (!isBrowser) return;
    await set(STORAGE_KEY, projects);
};

export const signIn = async () => true;
export const signOut = () => {};

export const getCurrentUser = async () => {
    return { username: "local-user", uuid: "local-user-id" };
};

export const createProject = async ({
    item,
}: CreateProjectParams): Promise<DesignItem | null> => {
    try {
        if (!item?.id || !item?.sourceImage) return null;

        const projects = await getStoredProjects();

        const payload: DesignItem = {
            ...item,
            timestamp: item.timestamp || Date.now(),
        };

        projects[item.id] = payload;
        await saveStoredProjects(projects);

        return payload;
    } catch (e) {
        console.error("Failed to save project", e);
        return null;
    }
};

export const getProjects = async (): Promise<DesignItem[]> => {
    try {
        const projects = await getStoredProjects();
        return Object.values(projects).sort(
            (a, b) => (b.timestamp || 0) - (a.timestamp || 0)
        );
    } catch (e) {
        console.error("Failed to get projects", e);
        return [];
    }
};

export const getProjectById = async ({
    id,
}: {
    id: string;
}): Promise<DesignItem | null> => {
    try {
        const projects = await getStoredProjects();
        return projects[id] || null;
    } catch (e) {
        console.error("Failed to get project", e);
        return null;
    }
};
