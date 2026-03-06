import React, { useState, useEffect } from 'react';
import { Plus, ArrowLeft, Mountain, Castle, Trees, Waves } from 'lucide-react';
import { api } from '../services/api';

const REGION_ICONS = { mountain: '⛰️', city: '🏰', forest: '🌲', ocean: '🌊', desert: '🏜️', plain: '🌄', underground: '🕳️' };

export default function WorldsPage({ project }) {
  const [worlds, setWorlds] = useState([]);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('GEOGRAPHY');
  const [showForm, setShowForm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ world_name: '', genre: project.genre, tone: 'epic and mysterious', extra_notes: '' });

  useEffect(() => {
    api.listWorlds(project.id).then(setWorlds).catch(() => {});
  }, [project.id]);

  const generate = async () => {
    setGenerating(true);
    try {
      const world = await api.generateWorld({ ...form, project_id: project.id });
      setWorlds(p => [world, ...p]);
      setShowForm(false);
      setSelected(world);
    } finally {
      setGenerating(false);
    }
  };

  if (selected) {
    const tabs = ['GEOGRAPHY', 'CULTURE', 'HISTORY'];
    return (
      <div className="fade-in">
        {/* Header */}
        <div style={{ padding: '24px 28px 0', background: 'linear-gradient(180deg, rgba(13,31,21,0.8) 0%, var(--bg-deep) 100%)' }}>
          <button className="nav-btn" onClick={() => setSelected(null)} style={{ marginBottom: 16 }}>
            <ArrowLeft size={18} />
          </button>

          {/* World map placeholder */}
          <div style={{
            width: '100%', height: 160, borderRadius: 16,
            background: 'linear-gradient(145deg, #1a2e20, #0d1f15)',
            border: '1px solid rgba(124,58,237,0.2)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start',
            padding: 16, marginBottom: 16, position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1, fontSize: 96 }}>🗺️</div>
            <div>
              <span className="tag tag-purple" style={{ marginBottom: 8, display: 'inline-block' }}>Global View</span>
              <h2 style={{ fontFamily: 'var(--font-title)', fontSize: 22, fontWeight: 700 }}>{selected.name}</h2>
            </div>
          </div>

          {selected.tagline && (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 14, marginBottom: 16, paddingLeft: 4 }}>
              "{selected.tagline}"
            </p>
          )}
        </div>

        {/* Tabs */}
        <div style={{ padding: '0 28px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="tabs" style={{ borderBottom: 'none' }}>
            {tabs.map(t => (
              <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="page" style={{ paddingTop: 24 }}>
          {activeTab === 'GEOGRAPHY' && (
            <div className="fade-in">
              {selected.geography?.description && (
                <div className="card" style={{ marginBottom: 16 }}>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 14 }}>{selected.geography.description}</p>
                </div>
              )}

              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 16, marginBottom: 16 }}>
                Cataloged Realms
                {selected.geography?.regions && (
                  <span className="tag tag-purple" style={{ marginLeft: 12, fontSize: 11 }}>
                    {selected.geography.regions.length} locations
                  </span>
                )}
              </h3>

              {selected.geography?.regions?.map((r, i) => (
                <div key={i} className="card" style={{ marginBottom: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: 'var(--bg-elevated)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, fontSize: 20
                  }}>
                    {REGION_ICONS[r.type] || '🗺️'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{r.name}</div>
                    {r.governance && (
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span>🏛️</span> {r.governance}
                      </div>
                    )}
                    {r.climate && (
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>❄️</span> {r.climate}
                      </div>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-muted)' }}>›</span>
                </div>
              ))}

              {selected.atmosphere && (
                <div className="card" style={{ marginTop: 20, background: 'linear-gradient(145deg, rgba(30,22,48,0.6), rgba(13,10,20,0.4))', border: '1px solid rgba(124,58,237,0.2)' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 8 }}>Atmosphere</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, fontStyle: 'italic' }}>{selected.atmosphere}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'CULTURE' && (
            <div className="fade-in">
              {selected.culture && (
                <>
                  {selected.culture.dominant_cultures?.length > 0 && (
                    <div className="card" style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>Cultures</div>
                      {selected.culture.dominant_cultures.map((c, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                          <span>👥</span> <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {selected.culture.religions?.length > 0 && (
                    <div className="card" style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>Religions & Beliefs</div>
                      {selected.culture.religions.map((r, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                          <span>⚡</span> <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {selected.culture.traditions && (
                    <div className="card">
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>Traditions</div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{selected.culture.traditions}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'HISTORY' && (
            <div className="fade-in">
              {selected.history?.eras?.map((era, i) => (
                <div key={i} className="card" style={{ marginBottom: 16, borderLeft: '3px solid var(--purple-primary)', borderRadius: '4px 16px 16px 4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 15 }}>{era.name}</div>
                    <span className="tag tag-purple" style={{ fontSize: 10 }}>{era.period}</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{era.summary}</p>
                </div>
              ))}
              {selected.history?.key_events?.length > 0 && (
                <div className="card">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>Key Events</div>
                  {selected.history.key_events.map((e, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: i < selected.history.key_events.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                      <span style={{ color: 'var(--purple-light)', flexShrink: 0, marginTop: 2 }}>◆</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>{e}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">Worlds & Realms</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{worlds.length} realms found</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New World
        </button>
      </div>

      {worlds.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🌍</div>
          <p style={{ marginBottom: 20 }}>No worlds yet. Conjure your first realm.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create World
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {worlds.map(w => (
            <div key={w.id} className="card" style={{ cursor: 'pointer' }} onClick={() => { setSelected(w); setActiveTab('GEOGRAPHY'); }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #1a3a2a, #0d2018)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🌍</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{w.name}</div>
                  {w.tagline && <p style={{ color: 'var(--text-muted)', fontSize: 13, fontStyle: 'italic', marginBottom: 8 }}>{w.tagline}</p>}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className="tag tag-purple" style={{ fontSize: 10 }}>{w.geography?.regions?.length || 0} regions</span>
                    <span className="tag tag-orange" style={{ fontSize: 10 }}>{project.genre}</span>
                  </div>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: 20 }}>›</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal fade-in">
            <h2 className="modal-title">🌍 Conjure a World</h2>
            <div className="form-group">
              <label className="form-label">World Name (optional)</label>
              <input className="form-input" placeholder="Leave blank to generate" value={form.world_name}
                onChange={e => setForm(p => ({ ...p, world_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Tone</label>
              <select className="form-select" value={form.tone}
                onChange={e => setForm(p => ({ ...p, tone: e.target.value }))}>
                <option value="epic and mysterious">Epic & Mysterious</option>
                <option value="dark and gritty">Dark & Gritty</option>
                <option value="hopeful and vibrant">Hopeful & Vibrant</option>
                <option value="ancient and decaying">Ancient & Decaying</option>
                <option value="magical and whimsical">Magical & Whimsical</option>
                <option value="post-apocalyptic">Post-Apocalyptic</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Extra Notes</label>
              <textarea className="form-textarea" placeholder="A world where magic is dying and technology is rising..."
                value={form.extra_notes} onChange={e => setForm(p => ({ ...p, extra_notes: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={generate} disabled={generating} style={{ flex: 1, justifyContent: 'center' }}>
                {generating ? <><div className="thinking"><span/><span/><span/></div> Conjuring...</> : '🌍 Generate World'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
