import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, CheckCircle, Wand2, Clock, BookOpen, Users } from 'lucide-react';
import { api } from '../services/api';

export default function StoryBiblePage({ project }) {
  const [bible, setBible] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [showMagicForm, setShowMagicForm] = useState(false);
  const [magicForm, setMagicForm] = useState({ system_name: '', style: 'hard', source: '', extra_notes: '' });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchBible();
  }, [project.id]);

  const fetchBible = async () => {
    setLoading(true);
    try {
      const b = await api.getStoryBible(project.id);
      setBible(b);
    } finally {
      setLoading(false);
    }
  };

  const generateMagic = async () => {
    setGenerating(true);
    try {
      await api.generateMagic({ ...magicForm, project_id: project.id });
      await fetchBible();
      setShowMagicForm(false);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <p>Consulting the Lore Repository...</p>
    </div>
  );

  const magicSystems = bible?.magic_systems || [];

  return (
    <div className="page fade-in">
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="section-title">Story Bible</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Lore Repository</p>
        </div>
        <button className="btn btn-primary" style={{ padding: '10px 14px' }} onClick={() => setShowMagicForm(true)}>
          <Plus size={16} />
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <input className="form-input" placeholder="Search the Story Bible..."
          style={{ paddingLeft: 44 }} />
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
      </div>

      {/* Consistency Alerts */}
      {bible?.consistency_alerts?.length > 0 && (
        <div className="alert-box" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertTriangle size={20} color="var(--orange-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <div className="alert-title">Consistency Alert</div>
              {bible.consistency_alerts.map((a, i) => (
                <p key={i} style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8 }}>{a.message}</p>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--orange-accent)' }}>
              Priority: High
            </span>
            <button className="btn btn-orange" style={{ padding: '8px 16px', fontSize: 11 }}>
              Resolve Conflict
            </button>
          </div>
        </div>
      )}

      {/* Main Categories Grid */}
      <div style={{ marginBottom: 28 }}>
        <div className="section-header">
          <span style={{ fontFamily: 'var(--font-title)', fontSize: 17, fontWeight: 600 }}>Main Categories</span>
          <button className="section-action" onClick={() => setActiveCategory(activeCategory ? null : 'all')}>
            {activeCategory ? 'Collapse' : 'Expand All'}
          </button>
        </div>

        <div className="vault-grid">
          {/* Magic Systems */}
          <div className="card" style={{ cursor: 'pointer', border: activeCategory === 'magic' ? '1px solid var(--purple-primary)' : undefined }}
            onClick={() => setActiveCategory(activeCategory === 'magic' ? null : 'magic')}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Wand2 size={20} color="var(--purple-light)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Magic Systems</div>
            <div className="stat-pill">{magicSystems.length} sub-systems</div>
          </div>

          {/* Timeline */}
          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Clock size={20} color="var(--purple-light)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Timeline</div>
            <div className="stat-pill">{(bible?.worlds || []).reduce((acc, w) => acc + (w.history?.eras?.length || 0), 0)} eras recorded</div>
          </div>

          {/* Glossary */}
          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <BookOpen size={20} color="var(--purple-light)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Glossary</div>
            <div className="stat-pill">{bible?.stats?.glossary_terms || 0}+ terms</div>
          </div>

          {/* Characters */}
          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Users size={20} color="var(--purple-light)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Characters</div>
            <div className="stat-pill">{bible?.stats?.characters || 0} major profiles</div>
          </div>
        </div>
      </div>

      {/* Magic Systems Expanded */}
      {activeCategory === 'magic' && magicSystems.length > 0 && (
        <div className="fade-in" style={{ marginBottom: 28 }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 16, marginBottom: 16, color: 'var(--purple-light)' }}>✨ Magic Systems</h3>
          {magicSystems.map((m, i) => (
            <div key={i} className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{m.name}</div>
                  <span className="tag tag-purple" style={{ fontSize: 10 }}>{m.style || 'hard'} magic</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 12 }}>{m.overview}</p>

              {m.rules?.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 8 }}>Rules</div>
                  {m.rules.map((r, j) => (
                    <div key={j} style={{ display: 'flex', gap: 10, marginBottom: 6 }}>
                      <span style={{ color: 'var(--purple-light)', flexShrink: 0 }}>◆</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{r}</span>
                    </div>
                  ))}
                </div>
              )}

              {m.costs?.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#f87171', marginBottom: 8 }}>Costs</div>
                  {m.costs.map((c, j) => (
                    <div key={j} style={{ display: 'flex', gap: 10, marginBottom: 6 }}>
                      <span style={{ flexShrink: 0 }}>⚠️</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{c}</span>
                    </div>
                  ))}
                </div>
              )}

              {m.classes?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 8 }}>Classes</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {m.classes.map((c, j) => (
                      <span key={j} className="tag tag-purple" style={{ fontSize: 11 }}>{c.name}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Journal History */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 17, fontWeight: 600, marginBottom: 16 }}>Journal History</h3>
        {[...(bible?.characters || []).slice(0, 2), ...(bible?.worlds || []).slice(0, 1)].length === 0 ? (
          <div className="empty-state">
            <p>No entries yet. Start creating to fill the Bible.</p>
          </div>
        ) : (
          [
            ...(bible?.characters || []).slice(0, 2).map(c => ({
              name: c.name,
              subtitle: `Created in Characters`,
              icon: '👤'
            })),
            ...(bible?.worlds || []).slice(0, 2).map(w => ({
              name: w.name,
              subtitle: `Created in Worlds`,
              icon: '🌍'
            })),
            ...(magicSystems).slice(0, 1).map(m => ({
              name: m.name,
              subtitle: `Added to Magic Systems`,
              icon: '✨'
            }))
          ].map((entry, i) => (
            <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12, cursor: 'pointer' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--purple-primary)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15 }}>{entry.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{entry.subtitle}</div>
              </div>
              <span style={{ color: 'var(--text-muted)' }}>›</span>
            </div>
          ))
        )}
      </div>

      {/* Magic Form Modal */}
      {showMagicForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowMagicForm(false)}>
          <div className="modal fade-in">
            <h2 className="modal-title">✨ Forge Magic System</h2>
            <div className="form-group">
              <label className="form-label">System Name (optional)</label>
              <input className="form-input" placeholder="Leave blank to generate" value={magicForm.system_name}
                onChange={e => setMagicForm(p => ({ ...p, system_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Magic Style</label>
              <select className="form-select" value={magicForm.style}
                onChange={e => setMagicForm(p => ({ ...p, style: e.target.value }))}>
                <option value="hard">Hard Magic (clear rules & limits)</option>
                <option value="soft">Soft Magic (mysterious & atmospheric)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Magic Source</label>
              <input className="form-input" placeholder="Stars, souls, ley lines, emotions..." value={magicForm.source}
                onChange={e => setMagicForm(p => ({ ...p, source: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Extra Notes</label>
              <textarea className="form-textarea" placeholder="Only women can use it. It slowly corrupts the user..."
                value={magicForm.extra_notes} onChange={e => setMagicForm(p => ({ ...p, extra_notes: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setShowMagicForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={generateMagic} disabled={generating} style={{ flex: 1, justifyContent: 'center' }}>
                {generating ? <><div className="thinking"><span/><span/><span/></div> Channeling...</> : '✨ Generate System'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
