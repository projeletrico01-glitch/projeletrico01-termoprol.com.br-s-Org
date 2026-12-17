import { Cable, ProjectData } from '../types';

export const STORAGE_KEY = 'cadastroCabos_v1';
export const PROJECTS_LIBRARY_KEY = 'cadastroCabos_projects_v1';
export const ACTIVE_PROJECT_ID_KEY = 'cadastroCabos_active_project_id_v1';

function generateId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeCable(c: any): Cable {
  return {
    id: String(c?.id || generateId()),
    code: String(c?.code || ''),
    type: c?.type || 'Potência',
    origin: String(c?.origin || ''),
    destination: String(c?.destination || ''),
    gauge: String(c?.gauge || ''),
    conductors: String(c?.conductors || ''),
    voltage: String(c?.voltage || ''),
    signal: String(c?.signal || ''),
    spec: String(c?.spec || ''),
    length: Number(c?.length) || 0,
    notes: String(c?.notes || ''),
    sourcePort: c?.sourcePort || 'auto',
    targetPort: c?.targetPort || 'auto',
    lineColor: c?.lineColor || undefined,
    lineStyle: c?.lineStyle || undefined,
    badgeScale: typeof c?.badgeScale === 'number' ? c.badgeScale : undefined,
    badgeWidth: typeof c?.badgeWidth === 'number' ? c.badgeWidth : undefined,
    badgeHeight: typeof c?.badgeHeight === 'number' ? c.badgeHeight : undefined,
    createdAt: c?.createdAt || new Date().toISOString(),
    updatedAt: c?.updatedAt || new Date().toISOString(),
  };
}

export function normalizeProject(data: any): ProjectData {
  const now = new Date().toISOString();
  const cables = Array.isArray(data?.cables) ? data.cables.map(normalizeCable) : [];
  return {
    id: String(data?.id || generateId()),
    projectName: String(data?.projectName || ''),
    projectCode: String(data?.projectCode || ''),
    author: String(data?.author || ''),
    company: String(data?.company || ''),
    cables,
    defaultShape: data?.defaultShape || 'rounded-rect',
    nodeShapes: data?.nodeShapes || {},
    symbolScale: typeof data?.symbolScale === 'number' ? data.symbolScale : 0.85,
    nodeScales: data?.nodeScales || {},
    nodePositions: data?.nodePositions || {},
    showGaugeInDiagram:
      typeof data?.showGaugeInDiagram === 'boolean' ? data.showGaugeInDiagram : true,
    badgeScale: typeof data?.badgeScale === 'number' ? data.badgeScale : 1.0,
    badgeWidth: typeof data?.badgeWidth === 'number' ? data.badgeWidth : undefined,
    badgeHeight: typeof data?.badgeHeight === 'number' ? data.badgeHeight : undefined,
    createdAt: data?.createdAt || now,
    updatedAt: data?.updatedAt || now,
  };
}

export function createNewProject(initial?: Partial<ProjectData>): ProjectData {
  const now = new Date().toISOString();
  return normalizeProject({
    id: generateId(),
    projectName: initial?.projectName ?? 'Novo Projeto Elétrico',
    projectCode: initial?.projectCode ?? '',
    author: initial?.author ?? '',
    company: initial?.company ?? 'Termoprol',
    cables: initial?.cables ?? [],
    defaultShape: initial?.defaultShape ?? 'rounded-rect',
    nodeShapes: initial?.nodeShapes ?? {},
    symbolScale: initial?.symbolScale ?? 0.85,
    nodeScales: initial?.nodeScales ?? {},
    nodePositions: initial?.nodePositions ?? {},
    showGaugeInDiagram: initial?.showGaugeInDiagram ?? true,
    badgeScale: initial?.badgeScale ?? 1.0,
    badgeWidth: initial?.badgeWidth,
    badgeHeight: initial?.badgeHeight,
    createdAt: now,
    updatedAt: now,
  });
}

export function loadProjectsLibrary(): ProjectData[] {
  try {
    const raw = localStorage.getItem(PROJECTS_LIBRARY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeProject);
      }
    }
  } catch (error) {
    console.error('Erro ao ler biblioteca de projetos:', error);
  }
  return [];
}

export function saveProjectsLibrary(projects: ProjectData[]): boolean {
  try {
    localStorage.setItem(PROJECTS_LIBRARY_KEY, JSON.stringify(projects));
    return true;
  } catch (error) {
    console.error('Erro ao salvar biblioteca de projetos:', error);
    return false;
  }
}

export function getActiveProjectId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveProjectId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
  } catch (error) {
    console.error('Erro ao salvar ID do projeto ativo:', error);
  }
}

export function initializeProjectStore(): {
  projects: ProjectData[];
  activeProject: ProjectData;
} {
  let projects = loadProjectsLibrary();

  if (projects.length === 0) {
    // Migrate legacy single-project storage if present
    const legacy = loadProject();
    const migrated = normalizeProject({
      ...legacy,
      projectName: legacy.projectName || 'Projeto Principal',
    });
    projects = [migrated];
    saveProjectsLibrary(projects);
    setActiveProjectId(migrated.id!);
    return { projects, activeProject: migrated };
  }

  const activeId = getActiveProjectId();
  const activeProject =
    projects.find((p) => p.id === activeId) || projects[0];
  setActiveProjectId(activeProject.id!);
  return { projects, activeProject };
}

export function upsertProjectInLibrary(project: ProjectData): ProjectData[] {
  const projects = loadProjectsLibrary();
  const normalized = normalizeProject({
    ...project,
    updatedAt: new Date().toISOString(),
  });
  const idx = projects.findIndex((p) => p.id === normalized.id);
  let nextProjects: ProjectData[];
  if (idx >= 0) {
    nextProjects = projects.map((p, i) => (i === idx ? normalized : p));
  } else {
    nextProjects = [normalized, ...projects];
  }
  saveProjectsLibrary(nextProjects);
  setActiveProjectId(normalized.id!);
  saveProject(normalized);
  return nextProjects;
}

export function loadProject(): ProjectData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeProject(JSON.parse(raw));
    }
  } catch (error) {
    console.error('Erro ao ler dados salvos do localStorage:', error);
  }
  return createNewProject({ projectName: '' });
}

export function saveProject(project: ProjectData): boolean {
  try {
    const payload = normalizeProject({
      ...project,
      updatedAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.error('Erro ao salvar no localStorage:', error);
    return false;
  }
}

export function generateNextCode(cables: Cable[], prefix = 'CAB'): string {
  let max = 0;
  const regex = new RegExp(`^${prefix}[-_ ]?(\\d+)$`, 'i');
  for (const cable of cables) {
    const match = String(cable.code).trim().match(regex);
    if (match && match[1]) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > max) {
        max = num;
      }
    }
  }
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

export function exportToCSV(cables: Cable[], projectName?: string): void {
  const headers = [
    'Identificação',
    'Tipo',
    'Origem',
    'Destino',
    'Bitola',
    'Condutores',
    'Tensão',
    'Sinal/Função',
    'Especificação',
    'Comprimento (m)',
    'Observações',
  ];

  const escapeCSV = (val: any) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = cables.map((c) => [
    escapeCSV(c.code),
    escapeCSV(c.type),
    escapeCSV(c.origin),
    escapeCSV(c.destination),
    escapeCSV(c.gauge),
    escapeCSV(c.conductors),
    escapeCSV(c.voltage),
    escapeCSV(c.signal),
    escapeCSV(c.spec),
    escapeCSV(Number(c.length || 0).toFixed(2).replace('.', ',')),
    escapeCSV(c.notes),
  ]);

  const csvContent =
    '\ufeff' +
    [headers.map(escapeCSV).join(';'), ...rows.map((r) => r.join(';'))].join(
      '\r\n'
    );

  const cleanProjectName = projectName
    ? projectName.toLowerCase().replace(/[^a-z0-9]/g, '_')
    : 'cadastro_cabos';

  const filename = `${cleanProjectName}_${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  downloadFile(filename, csvContent, 'text/csv;charset=utf-8;');
}

export function exportToJSON(project: ProjectData): void {
  const exportData = {
    ...project,
    exportedAt: new Date().toISOString(),
    version: '1.0',
    totalCables: project.cables.length,
    totalLengthMeters: project.cables.reduce(
      (sum, c) => sum + (Number(c.length) || 0),
      0
    ),
  };

  const cleanProjectName = project.projectName
    ? project.projectName.toLowerCase().replace(/[^a-z0-9]/g, '_')
    : 'backup_cadastro_cabos';

  const filename = `${cleanProjectName}_${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  downloadFile(
    filename,
    JSON.stringify(exportData, null, 2),
    'application/json;charset=utf-8;'
  );
}

export function downloadFile(name: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}
