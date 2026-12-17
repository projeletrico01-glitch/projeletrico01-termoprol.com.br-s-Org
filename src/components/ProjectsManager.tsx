import React, { useState, useMemo } from 'react';
import { ProjectData, CableType } from '../types';
import { CABLE_TYPES } from '../constants/cableTypes';
import {
  FolderOpen,
  Plus,
  Search,
  Copy,
  Trash2,
  FileText,
  FileJson,
  Edit3,
  Check,
  X,
  Upload,
  Sparkles,
  Calendar,
  Cable as CableIcon,
  Ruler,
  Layers,
  CheckCircle2,
  Save,
} from 'lucide-react';

interface ProjectsManagerProps {
  projects: ProjectData[];
  activeProjectId?: string;
  onOpenProject: (projectId: string) => void;
  onCreateNewProject: (withSample?: boolean) => void;
  onSaveCopyOfCurrent: (customName?: string) => void;
  onUpdateProjectMeta: (
    projectId: string,
    fields: Pick<ProjectData, 'projectName' | 'projectCode' | 'author' | 'company'>
  ) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string, projectName: string) => void;
  onExportProjectPDF: (project: ProjectData) => void;
  onExportProjectJSON: (project: ProjectData) => void;
  onOpenImport: () => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  activeProjectId,
  onOpenProject,
  onCreateNewProject,
  onSaveCopyOfCurrent,
  onUpdateProjectMeta,
  onDuplicateProject,
  onDeleteProject,
  onExportProjectPDF,
  onExportProjectJSON,
  onOpenImport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [showSaveAsForm, setShowSaveAsForm] = useState(false);
  const [saveAsName, setSaveAsName] = useState('');

  const sortedProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...projects]
      .filter((p) => {
        if (!q) return true;
        return [p.projectName, p.projectCode, p.author, p.company].some((v) =>
          String(v || '')
            .toLowerCase()
            .includes(q)
        );
      })
      .sort((a, b) => {
        // Keep active project near top or sort by updatedAt desc
        const ta = new Date(a.updatedAt || 0).getTime();
        const tb = new Date(b.updatedAt || 0).getTime();
        return tb - ta;
      });
  }, [projects, searchQuery]);

  const startEditing = (p: ProjectData) => {
    setEditingId(p.id || null);
    setEditName(p.projectName || '');
    setEditCode(p.projectCode || '');
    setEditAuthor(p.author || '');
    setEditCompany(p.company || '');
  };

  const confirmEdit = (projectId: string) => {
    onUpdateProjectMeta(projectId, {
      projectName: editName.trim() || 'Projeto Sem Nome',
      projectCode: editCode.trim(),
      author: editAuthor.trim(),
      company: editCompany.trim(),
    });
    setEditingId(null);
  };

  const formatDateTime = (iso?: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '—';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Library Header */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold text-slate-900">
                  Projetos Salvos
                </h1>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {projects.length} {projects.length === 1 ? 'projeto' : 'projetos'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Repositório local permanente no navegador. Todas as alterações no projeto ativo são salvas automaticamente aqui.
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setSaveAsName('');
                setShowSaveAsForm(!showSaveAsForm);
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              title="Salvar uma nova cópia/versão do projeto atual nesta biblioteca"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Salvar Cópia do Atual</span>
            </button>

            <button
              type="button"
              onClick={() => onCreateNewProject(false)}
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Projeto em Branco</span>
            </button>

            <button
              type="button"
              onClick={() => onCreateNewProject(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-medium px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Criar novo projeto já preenchido com cabos industriais de exemplo"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Novo com Exemplo</span>
            </button>

            <button
              type="button"
              onClick={onOpenImport}
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Importar backup JSON para criar/atualizar projeto"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Importar Backup</span>
            </button>
          </div>
        </div>

        {/* Save Copy Inline Bar */}
        {showSaveAsForm && (
          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 animate-in fade-in duration-150">
            <input
              type="text"
              value={saveAsName}
              onChange={(e) => setSaveAsName(e.target.value)}
              placeholder="Nome da nova cópia (ex.: Câmara Fria Setor B - Rev 02)"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none text-xs text-slate-900 bg-white"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onSaveCopyOfCurrent(saveAsName.trim() || undefined);
                  setShowSaveAsForm(false);
                }
              }}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSaveCopyOfCurrent(saveAsName.trim() || undefined);
                  setShowSaveAsForm(false);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirmar Cópia</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSaveAsForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Search Filter */}
        <div className="mt-4 relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar projeto por nome, código, responsável ou cliente..."
            className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none text-xs text-slate-900 bg-slate-50/70 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Saved Projects Grid */}
      {sortedProjects.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center text-slate-500">
          <FolderOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            Nenhum projeto encontrado para "{searchQuery}"
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Limpe o filtro de busca ou crie um novo projeto.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedProjects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            const isEditing = editingId === proj.id;
            const totalLength = proj.cables.reduce(
              (sum, c) => sum + (Number(c.length) || 0),
              0
            );
            const equipmentSet = new Set<string>();
            proj.cables.forEach((c) => {
              if (c.origin?.trim()) equipmentSet.add(c.origin.trim());
              if (c.destination?.trim()) equipmentSet.add(c.destination.trim());
            });
            const typesPresent = Array.from(
              new Set(proj.cables.map((c) => c.type))
            ) as CableType[];

            return (
              <div
                key={proj.id}
                className={`bg-white rounded-xl border transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                  isActive
                    ? 'border-sky-500 ring-2 ring-sky-100'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className="p-4 space-y-3">
                  {/* Top Row: Status + Date */}
                  <div className="flex items-center justify-between gap-2">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                        <CheckCircle2 className="w-3 h-3 text-sky-600" />
                        <span>Projeto Aberto</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-slate-400">
                        {proj.projectCode || 'PROJETO SALVO'}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3" />
                      {formatDateTime(proj.updatedAt)}
                    </span>
                  </div>

                  {/* Title & Metadata OR Inline Edit Form */}
                  {isEditing ? (
                    <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">
                          Nome do Projeto
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full mt-0.5 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-900 bg-white focus:border-sky-500 focus:outline-none"
                          autoFocus
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase">
                            Código
                          </label>
                          <input
                            type="text"
                            value={editCode}
                            onChange={(e) => setEditCode(e.target.value)}
                            placeholder="Ex.: PRJ-2026-01"
                            className="w-full mt-0.5 px-2 py-1 rounded border border-slate-300 text-xs text-slate-900 bg-white focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase">
                            Responsável
                          </label>
                          <input
                            type="text"
                            value={editAuthor}
                            onChange={(e) => setEditAuthor(e.target.value)}
                            placeholder="Engenheiro / Projetista"
                            className="w-full mt-0.5 px-2 py-1 rounded border border-slate-300 text-xs text-slate-900 bg-white focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">
                          Cliente / Empresa
                        </label>
                        <input
                          type="text"
                          value={editCompany}
                          onChange={(e) => setEditCompany(e.target.value)}
                          placeholder="Termoprol / Cliente"
                          className="w-full mt-0.5 px-2 py-1 rounded border border-slate-300 text-xs text-slate-900 bg-white focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-600 text-xs hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Cancelar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => proj.id && confirmEdit(proj.id)}
                          className="px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Salvar</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                          {proj.projectName?.trim() || 'Projeto Sem Identificação'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => startEditing(proj)}
                          className="p-1 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded transition-colors shrink-0 cursor-pointer"
                          title="Renomear ou editar dados do projeto"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {(proj.company || proj.author || proj.projectCode) && (
                        <p className="text-[11px] text-slate-500 mt-1 truncate">
                          {[proj.projectCode, proj.company, proj.author]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Metrics Summary */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <CableIcon className="w-3 h-3 text-sky-600" />
                        <span>Circuitos</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                        {proj.cables.length}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Ruler className="w-3 h-3 text-indigo-600" />
                        <span>Metragem</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                        {totalLength.toFixed(1)} m
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Layers className="w-3 h-3 text-emerald-600" />
                        <span>Equipam.</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                        {equipmentSet.size}
                      </div>
                    </div>
                  </div>

                  {/* Cable Types Badges */}
                  {typesPresent.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {typesPresent.slice(0, 5).map((t) => {
                        const cfg = CABLE_TYPES[t] || CABLE_TYPES['Outro'];
                        return (
                          <span
                            key={t}
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${cfg.badgeBg}`}
                          >
                            {t}
                          </span>
                        );
                      })}
                      {typesPresent.length > 5 && (
                        <span className="text-[10px] text-slate-400 font-medium">
                          +{typesPresent.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-200/80 rounded-b-xl flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => proj.id && onOpenProject(proj.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-2xs'
                        : 'bg-slate-900 hover:bg-slate-800 text-white shadow-2xs'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>{isActive ? 'Continuar Editando' : 'Abrir Projeto'}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => proj.id && onDuplicateProject(proj.id)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
                      title="Duplicar este projeto"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onExportProjectPDF(proj)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Exportar PDF deste projeto"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onExportProjectJSON(proj)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                      title="Exportar backup JSON deste projeto"
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        proj.id &&
                        onDeleteProject(
                          proj.id,
                          proj.projectName?.trim() || 'Projeto Sem Identificação'
                        )
                      }
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Excluir projeto salvo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
