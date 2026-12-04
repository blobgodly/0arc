import React, { useState, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { ToolItem } from '../../types';
import { ToolModal } from './ToolModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Plus,
  Search,
  Star,
  ExternalLink,
  MoreVertical,
  Edit2,
  Trash2,
  Copy,
  LayoutGrid,
  List,
  Wrench,
  Check,
} from 'lucide-react';

export const ToolsView: React.FC = () => {
  const {
    tools,
    addTool,
    updateTool,
    deleteTool,
    toggleToolFavorite,
    settings,
    addToast,
  } = useArchive();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alpha'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<ToolItem | null>(null);
  const [toolToDelete, setToolToDelete] = useState<ToolItem | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories: string[] = [
    'All',
    'Development',
    'Design',
    'Productivity',
    'Websites',
    'Software',
    'Utilities',
    'Learning',
    'Other',
  ];

  const filteredTools = useMemo(() => {
    return tools
      .filter((tool) => {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          tool.title.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q) ||
          tool.tags.some((tag) => tag.toLowerCase().includes(q));

        const matchesCategory =
          selectedCategory === 'All' || tool.category === selectedCategory;

        const matchesFavorite = !favoritesOnly || tool.isFavorite;

        return matchesQuery && matchesCategory && matchesFavorite;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === 'alpha') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [tools, searchQuery, selectedCategory, favoritesOnly, sortBy]);

  const handleCopyLink = async (tool: ToolItem) => {
    if (!tool.url) return;
    try {
      await navigator.clipboard.writeText(tool.url);
      setCopiedId(tool.id);
      addToast('Link Copied', 'info', tool.url);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      addToast('Clipboard Unavailable', 'error', 'Could not access system clipboard');
    } finally {
      setActiveMenuId(null);
    }
  };

  const handleSaveTool = (toolData: Omit<ToolItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTool) {
      updateTool(editingTool.id, toolData);
      setEditingTool(null);
    } else {
      addTool(toolData);
    }
  };

  const handleDeleteConfirm = () => {
    if (toolToDelete) {
      deleteTool(toolToDelete.id);
      setToolToDelete(null);
    }
  };

  const getDomainFromUrl = (urlString?: string) => {
    if (!urlString) return null;
    try {
      const parsed = new URL(urlString);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#eceef2]/[0.08]">
        <div>
          <h1 className="text-xl font-medium text-[#eceef2] tracking-tight">
            Tools & Resources
          </h1>
          <p className="text-xs text-[#9da3af] mt-1 tabular-nums">
            {tools.length} saved tools, developer utilities, and web bookmarks
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTool(null);
            setModalOpen(true);
          }}
          className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#eceef2] hover:bg-white text-[#0d0e11] text-xs font-medium transition-colors duration-150 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add Tool</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#717886] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              placeholder="Filter tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] placeholder-[#717886] focus:outline-none focus:border-[#eceef2]/[0.2]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`h-9 flex items-center gap-2 px-3 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                favoritesOnly
                  ? 'bg-[#d99b38]/10 border-[#d99b38]/30 text-[#d99b38]'
                  : 'bg-[#14161b] border-[#eceef2]/[0.08] text-[#9da3af] hover:text-[#eceef2]'
              }`}
            >
              <Star
                className={`w-4 h-4 ${favoritesOnly ? 'fill-[#d99b38] text-[#d99b38]' : ''}`}
                strokeWidth={1.5}
              />
              <span>Favorites</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'alpha')}
              className="h-9 px-3 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08] text-xs text-[#eceef2] focus:outline-none focus:border-[#eceef2]/[0.2]"
              aria-label="Sort tools"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alpha">Alphabetical</option>
            </select>

            <div className="flex items-center p-1 rounded-lg bg-[#14161b] border border-[#eceef2]/[0.08]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded transition-colors duration-150 ${
                  viewMode === 'grid' ? 'bg-[#1b1e25] text-[#eceef2]' : 'text-[#717886] hover:text-[#eceef2]'
                }`}
                title="Grid view"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded transition-colors duration-150 ${
                  viewMode === 'list' ? 'bg-[#1b1e25] text-[#eceef2]' : 'text-[#717886] hover:text-[#eceef2]'
                }`}
                title="List view"
                aria-label="List view"
              >
                <List className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 px-3 rounded-lg text-xs whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-[#1b1e25] text-[#eceef2] font-medium border border-[#eceef2]/[0.1]'
                    : 'text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.04] border border-transparent'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      {filteredTools.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-2">
          <Wrench className="w-6 h-6 text-[#717886] mx-auto" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-[#eceef2]">No tools found</h3>
          <p className="text-xs text-[#717886]">
            Try adjusting your search query or category filter
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredTools.map((tool) => {
            const domain = getDomainFromUrl(tool.url);

            return (
              <div
                key={tool.id}
                className="surface-card rounded-xl p-5 flex flex-col justify-between group relative hover:border-[#eceef2]/[0.16] transition-colors duration-150"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#717886] mb-3">
                    <span className="text-xs font-mono text-[#9da3af]">{tool.category}</span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleToolFavorite(tool.id)}
                        className="p-1.5 rounded-lg text-[#717886] hover:text-[#d99b38] transition-colors duration-150"
                        title={tool.isFavorite ? 'Unfavorite' : 'Favorite'}
                        aria-label={tool.isFavorite ? 'Unfavorite' : 'Favorite'}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            tool.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setActiveMenuId(activeMenuId === tool.id ? null : tool.id)}
                          className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                          aria-label="Entry actions"
                          aria-expanded={activeMenuId === tool.id}
                        >
                          <MoreVertical className="w-4 h-4" strokeWidth={1.5} />
                        </button>

                        {activeMenuId === tool.id && (
                          <div className="absolute right-0 top-full mt-1 w-36 surface-elevated rounded-lg shadow-xl z-20 py-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTool(tool);
                                setModalOpen(true);
                                setActiveMenuId(null);
                              }}
                              className="w-full text-left px-3 py-2 flex items-center gap-2 text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.06]"
                            >
                              <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>Edit</span>
                            </button>
                            {tool.url && (
                              <button
                                type="button"
                                onClick={() => handleCopyLink(tool)}
                                className="w-full text-left px-3 py-2 flex items-center gap-2 text-[#9da3af] hover:text-[#eceef2] hover:bg-[#eceef2]/[0.06]"
                              >
                                {copiedId === tool.id ? (
                                  <Check className="w-3.5 h-3.5 text-[#3fa876]" strokeWidth={1.5} />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                                )}
                                <span>Copy Link</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                if (settings.confirmBeforeDelete) {
                                  setToolToDelete(tool);
                                } else {
                                  deleteTool(tool.id);
                                }
                              }}
                              className="w-full text-left px-3 py-2 flex items-center gap-2 text-[#d95358] hover:bg-[#eceef2]/[0.06]"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title & Initial */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] flex items-center justify-center text-[#eceef2] shrink-0 font-mono text-xs font-medium">
                      {tool.title.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-[#eceef2] truncate">{tool.title}</h3>
                      {domain && (
                        <p className="text-[11px] text-[#717886] font-mono truncate">{domain}</p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[#9da3af] mt-3 line-clamp-3 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-[#eceef2]/[0.08] flex items-center justify-between text-[11px] text-[#717886]">
                  <div className="flex items-center gap-2 truncate font-mono">
                    {tool.tags.slice(0, 2).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                    {tool.tags.length > 2 && (
                      <span className="tabular-nums">+{tool.tags.length - 2}</span>
                    )}
                  </div>

                  {tool.url && (
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#9da3af] hover:text-[#eceef2] flex items-center gap-1 font-mono transition-colors duration-150 shrink-0"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card rounded-xl divide-y divide-[#eceef2]/[0.06] overflow-hidden">
          {filteredTools.map((tool) => (
            <div
              key={tool.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#eceef2]/[0.02] transition-colors duration-150 group"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-[#1b1e25] border border-[#eceef2]/[0.08] flex items-center justify-center font-mono text-xs text-[#eceef2] font-medium shrink-0">
                  {tool.title.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#eceef2] truncate">
                      {tool.title}
                    </span>
                    <span className="text-[11px] font-mono text-[#717886] shrink-0">
                      · {tool.category}
                    </span>
                    {tool.tags.slice(0, 2).map((t) => (
                      <span key={t} className="text-[11px] font-mono text-[#717886] hidden md:inline">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-[#9da3af] mt-0.5 line-clamp-1">{tool.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {tool.url && (
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2 py-1 text-xs font-mono text-[#9da3af] hover:text-[#eceef2] transition-colors duration-150"
                  >
                    <span>Visit</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => toggleToolFavorite(tool.id)}
                  className="p-1.5 rounded-lg text-[#717886] hover:text-[#d99b38] transition-colors duration-150"
                  aria-label={tool.isFavorite ? 'Unfavorite' : 'Favorite'}
                >
                  <Star
                    className={`w-4 h-4 ${
                      tool.isFavorite ? 'fill-[#d99b38] text-[#d99b38]' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingTool(tool);
                    setModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-[#717886] hover:text-[#eceef2] transition-colors duration-150"
                  title="Edit"
                  aria-label={`Edit ${tool.title}`}
                >
                  <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (settings.confirmBeforeDelete) {
                      setToolToDelete(tool);
                    } else {
                      deleteTool(tool.id);
                    }
                  }}
                  className="p-1.5 rounded-lg text-[#717886] hover:text-[#d95358] transition-colors duration-150"
                  title="Delete"
                  aria-label={`Delete ${tool.title}`}
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ToolModal
        isOpen={modalOpen}
        toolToEdit={editingTool}
        onClose={() => {
          setModalOpen(false);
          setEditingTool(null);
        }}
        onSave={handleSaveTool}
      />

      <ConfirmModal
        isOpen={Boolean(toolToDelete)}
        title="Delete Tool"
        description={`Delete "${toolToDelete?.title}" from your tools archive?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setToolToDelete(null)}
      />
    </div>
  );
};
