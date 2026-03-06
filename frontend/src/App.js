import React, { useState, useEffect } from 'react';
import { BookOpen, Users, Globe, Sparkles, BookMarked, Zap, Plus, Settings, Search } from 'lucide-react';
import HomePage from './pages/HomePage';
import CharactersPage from './pages/CharactersPage';
import WorldsPage from './pages/WorldsPage';
import StoryBiblePage from './pages/StoryBiblePage';
import PlotPage from './pages/PlotPage';
import { api } from './services/api';

const NAV = [
  { id: 'home', icon: BookOpen, label: 'Keep' },
  { id: 'characters', icon: Users, label: 'Heroes' },
  { id: 'worlds', icon: Globe, label: 'Realms' },
  { id: 'plot', icon: Zap, label: 'Plot' },
  { id: 'bible', icon: BookMarked, label: 'Bible' },
];

export default function App() {
  const [page, setPage] = useState('home');
  const [project, setProject] = useState(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProj, setNewProj] = useState({ title: '', genre: 'fantasy', series_name: '', description: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.listProjects().then(projects => {
      if (projects.length > 0) setProject(projects[0]);
    }).catch(() => {});
  }, []);

  const handleCreateProject = async () => {
    setCreating(true);
    try {
      const p = await api.createProject(newProj);
      setProject(p);
      setShowNewProject(false);
      setNewProj({ title: '', genre: 'fantasy', series_name: '', description: '' });
    } finally {
      setCreating(false);
    }
  };

  const renderPage = () => {
    if (!project) return (
      <div className="page fade-in" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div style={{ fontSize: 64, marginBottom: 24 }}>🔮</div>
        <h2 style={{ fontFamily: 'var(--font-title)', fontSize: 28, marginBottom: 12 }}>No active project</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>Create your first story to begin forging worlds.</p>
        <button className="btn btn-primary" onClick={() => setShowNewProject(true)}>
          <Plus size={16} /> New Project
        </button>
      </div>
    );

    switch (page) {
      case 'home': return <HomePage project={project} onNavigate={setPage} />;
      case 'characters': return <CharactersPage project={project} />;
      case 'worlds': return <WorldsPage project={project} />;
      case 'plot': return <PlotPage project={project} />;
      case 'bible': return <StoryBiblePage project={project} />;
      default: return <HomePage project={project} onNavigate={setPage} />;
    }
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <nav className="sidebar">
        <div style={{ marginBottom: 16 }}>
          <div className="brand-icon">📖</div>
        </div>
        {NAV.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            className={`nav-btn ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
            title={label}
          >
            <Icon size={20} />
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button className="nav-btn" onClick={() => setShowNewProject(true)} title="New Project">
          <Plus size={20} />
        </button>
        <button className="nav-btn" title="Settings">
          <Settings size={18} />
        </button>
      </nav>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-brand">
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'white', letterSpacing: 3 }}>
              GRIOTS
            </span>
            {project && (
              <>
                <span style={{ color: 'var(--text-muted)', margin: '0 8px' }}>•</span>
                <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-title)', fontSize: 14 }}>
                  {project.title}
                </span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="nav-btn"><Search size={18} /></button>
          </div>
        </div>

        {renderPage()}
      </div>

      {/* New Project Modal */}
      {showNewProject && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowNewProject(false)}>
          <div className="modal fade-in">
            <h2 className="modal-title">✨ New Story Project</h2>
            <div className="form-group">
              <label className="form-label">Story Title</label>
              <input className="form-input" placeholder="The Chronicles of Aetheria" value={newProj.title}
                onChange={e => setNewProj(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Genre</label>
              <select className="form-select" value={newProj.genre}
                onChange={e => setNewProj(p => ({ ...p, genre: e.target.value }))}>
                <option value="fantasy">Fantasy</option>
                <option value="sci-fi">Sci-Fi</option>
                <option value="romance">Romance</option>
                <option value="thriller">Thriller</option>
                <option value="horror">Horror</option>
                <option value="historical">Historical</option>
                <option value="literary">Literary Fiction</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Series Name (optional)</label>
              <input className="form-input" placeholder="The Skybound Saga" value={newProj.series_name}
                onChange={e => setNewProj(p => ({ ...p, series_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea className="form-textarea" placeholder="A brief premise or vision for the story..."
                value={newProj.description}
                onChange={e => setNewProj(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-ghost" onClick={() => setShowNewProject(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateProject}
                disabled={creating || !newProj.title}>
                {creating ? 'Creating...' : '🔮 Forge Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
