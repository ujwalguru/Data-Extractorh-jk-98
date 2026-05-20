const PROJECTS_KEY = "recordly.saved.projects";
const MAX_PROJECTS = 50;

export interface SavedProject {
  id: string;
  name: string;
  savedAt: string;
  updatedAt: string;
  videoFileName: string;
  thumbnailDataUrl?: string;
  projectData: unknown;
}

function load(): SavedProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is SavedProject =>
        p &&
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.savedAt === "string" &&
        typeof p.videoFileName === "string",
    );
  } catch {
    return [];
  }
}

function persist(projects: SavedProject[]): void {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage failures
  }
}

export function getSavedProjects(): SavedProject[] {
  return load().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function saveProject(
  name: string,
  videoFileName: string,
  projectData: unknown,
  thumbnailDataUrl?: string,
  existingId?: string,
): SavedProject {
  const projects = load();
  const now = new Date().toISOString();

  if (existingId) {
    const idx = projects.findIndex((p) => p.id === existingId);
    if (idx >= 0) {
      projects[idx] = {
        ...projects[idx],
        name,
        updatedAt: now,
        projectData,
        thumbnailDataUrl: thumbnailDataUrl ?? projects[idx].thumbnailDataUrl,
      };
      persist(projects);
      return projects[idx];
    }
  }

  const newProject: SavedProject = {
    id: crypto.randomUUID(),
    name,
    savedAt: now,
    updatedAt: now,
    videoFileName,
    thumbnailDataUrl,
    projectData,
  };
  const updated = [newProject, ...projects].slice(0, MAX_PROJECTS);
  persist(updated);
  return newProject;
}

export function updateProject(id: string, updates: Partial<Pick<SavedProject, "name" | "projectData" | "thumbnailDataUrl">>): void {
  const projects = load();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx < 0) return;
  projects[idx] = {
    ...projects[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  persist(projects);
}

export function deleteProject(id: string): void {
  const projects = load().filter((p) => p.id !== id);
  persist(projects);
}

export function getProject(id: string): SavedProject | null {
  return load().find((p) => p.id === id) ?? null;
}
