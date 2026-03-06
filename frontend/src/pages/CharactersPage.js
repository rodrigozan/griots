import React, { useState, useEffect } from 'react';
import { Plus, ArrowLeft, MessageCircle, X, Send } from 'lucide-react';
import { api } from '../services/api';

const ARCHETYPES = ['The Hero', 'The Mentor', 'The Shadow', 'The Trickster', 'The Exile Queen', 'The Rebel Mystic', 'The Fallen Knight', 'The Oracle'];
const ROLES = ['protagonist', 'antagonist', 'supporting', 'mentor', 'anti-hero'];

export default function CharactersPage({ project }) {
  const [characters, setCharacters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('PROFILE');
  const [showForm, setShowForm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [form, setForm] = useState({ name: '', archetype: '', role: 'protagonist', genre: project.genre, extra_notes: '' });

  useEffect(() => {
    api.listCharacters(project.id).then(setCharacters).catch(() => {});
  }, [project.id]);

  const generate = async () => {
    setGenerating(true);
    try {
      const char = await api.generateCharacter({ ...form, project_id: project.id });
      setCharacters(p => [char, ...p]);
      setShowForm(false);
      setSelected(char);
      setForm({ name: '', archetype: '', role: 'protagonist', genre: project.genre, extra_notes: '' });
    } finally {
      setGenerating(false);
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim() || !selected) return;
    const msg = chatInput.trim();
    setChatInput('');
    const newHistory = [...chatMessages, { role: 'user', content: msg }];
    setChatMessages(newHistory);
    setChatLoading(true);
    try {
      const res = await api.chatWithCharacter({
        character_id: selected.id,
        message: msg,
        conversation_history: newHistory.slice(-10)
      });
      setChatMessages(p => [...p, { role: 'assistant', content: res.reply }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Character Detail View
  if (selected) {
    const tabs = ['PROFILE', 'BACKSTORY', 'LORE', 'MAGIC'];
    return (
      <div className="fade-in">
        {/* Hero banner */}
        <div style={{
          background: 'linear-gradient(180deg, #0d1f15 0%, var(--bg-card) 100%)',
          padding: '32px 28px 0',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.2), transparent 60%)',
            pointerEvents: 'none' }} />

          <button className="nav-btn" onClick={() => { setSelected(null); setChatOpen(false); setChatMessages([]); }}
            style={{ marginBottom: 20 }}>
            <ArrowLeft size={18} />
          </button>

          {/* Avatar */}
          <div style={{ textAlign: 'center', paddingBottom: 24 }}>
            <div style={{
              width: 96, height: 96, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--purple-primary), var(--orange-accent))',
              margin: '0 auto 16px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 40, border: '3px solid rgba(124,58,237,0.5)',
              boxShadow: '0 0 40px rgba(124,58,237,0.3)'
            }}>
              {selected.name?.[0] || '?'}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 3, marginBottom: 6 }}>
              {selected.name?.toUpperCase()}
            </h1>
            {selected.title && (
              <p style={{ color: 'var(--orange-accent)', fontSize: 13, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase' }}>
                — {selected.title} —
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ padding: '0 28px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="tabs" style={{ borderBottom: 'none' }}>
            {tabs.map(t => (
              <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="page" style={{ paddingTop: 24 }}>
          {activeTab === 'PROFILE' && (
            <div className="fade-in">
              {/* Archetype + Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="card-elevated">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 6 }}>Archetype</div>
                  <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600 }}>{selected.archetype || '—'}</div>
                </div>
                <div className="card-elevated">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 6 }}>Status</div>
                  <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600 }}>{selected.status || '—'}</div>
                </div>
              </div>

              {/* Motivation */}
              {selected.motivation && (
                <div className="card" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(249,115,22,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>⚡</div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 6 }}>Motivations</div>
                      <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>"{selected.motivation}"</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Flaw */}
              {selected.flaw && (
                <div className="card" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>⚠️</div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#f87171', marginBottom: 6 }}>Flaws</div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{selected.flaw}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Core Strength */}
              {selected.core_strength && (
                <div className="card" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>✨</div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 6 }}>Core Strength</div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{selected.core_strength}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Current Location */}
              {selected.current_location && (
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #2d1b4e, #1a0f2e)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏰</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>Current Location</div>
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: 15 }}>{selected.current_location}</div>
                  </div>
                </div>
              )}

              {/* Character Arc */}
              {selected.character_arc && (
                <div className="card">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 8 }}>Character Arc</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{selected.character_arc}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'BACKSTORY' && (
            <div className="fade-in">
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>Origin Story</div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 14 }}>{selected.backstory || 'No backstory yet.'}</p>
              </div>
              {selected.secrets && selected.secrets.length > 0 && (
                <div className="card">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 12 }}>Hidden Secrets</div>
                  {selected.secrets.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                      <span style={{ color: 'var(--orange-accent)', flexShrink: 0 }}>🔒</span>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{s}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'LORE' && (
            <div className="fade-in">
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 12 }}>World Lore</div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 14 }}>{selected.lore || 'No lore yet.'}</p>
              </div>
              {selected.relationships?.length > 0 && (
                <div className="card">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 12 }}>Relationships</div>
                  {selected.relationships.map((r, i) => (
                    <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < selected.relationships.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'var(--font-title)', fontWeight: 700 }}>
                        {r.name?.[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                        <div style={{ color: 'var(--orange-accent)', fontSize: 12 }}>{r.relationship}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{r.dynamic}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'MAGIC' && (
            <div className="fade-in">
              {selected.magic_ability ? (
                <div className="card">
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--purple-light)', marginBottom: 12 }}>✨ Magical Ability</div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 14 }}>{selected.magic_ability}</p>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">✨</div>
                  <p>No magic abilities defined</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chat Button */}
        <div style={{ padding: '0 28px 32px', position: 'sticky', bottom: 0, background: 'linear-gradient(to top, var(--bg-deep) 70%, transparent)' }}>
          <button className="btn btn-orange" style={{ width: '100%', justifyContent: 'center', fontSize: 14, padding: '16px' }}
            onClick={() => setChatOpen(true)}>
            <MessageCircle size={18} /> Chat with {selected.name}
          </button>
        </div>

        {/* Chat Overlay */}
        {chatOpen && (
          <div className="modal-overlay">
            <div className="modal" style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 18 }}>Chat with {selected.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{selected.title}</p>
                </div>
                <button className="nav-btn" onClick={() => setChatOpen(false)}><X size={18} /></button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                {chatMessages.length === 0 && (
                  <div className="empty-state" style={{ paddingTop: 30 }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>🔮</div>
                    <p style={{ fontSize: 14 }}>Ask {selected.name} anything.<br/>They'll respond in character.</p>
                  </div>
                )}
                {chatMessages.map((m, i) => (
                  <div key={i} style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    background: m.role === 'user' ? 'var(--purple-primary)' : 'var(--bg-elevated)',
                    padding: '12px 16px', borderRadius: 14, fontSize: 14, lineHeight: 1.6
                  }}>
                    {m.content}
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ alignSelf: 'flex-start', background: 'var(--bg-elevated)', padding: '14px 18px', borderRadius: 14 }}>
                    <div className="thinking"><span/><span/><span/></div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <input className="form-input" placeholder={`Ask ${selected.name}...`}
                  value={chatInput} onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendChat()} style={{ flex: 1 }} />
                <button className="btn btn-primary" onClick={sendChat} disabled={chatLoading || !chatInput.trim()}
                  style={{ padding: '12px 16px' }}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Character List
  return (
    <div className="page fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">Characters</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{characters.length} souls bound</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Character
        </button>
      </div>

      {characters.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👤</div>
          <p style={{ marginBottom: 20 }}>No characters yet. Forge your first soul.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create Character
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {characters.map(c => (
            <div key={c.id} className="char-card" onClick={() => { setSelected(c); setActiveTab('PROFILE'); }}>
              <div className="char-avatar">{c.name?.[0] || '?'}</div>
              <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{c.name}</div>
              {c.title && <div style={{ color: 'var(--orange-accent)', fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>{c.title}</div>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {c.archetype && <span className="tag tag-purple" style={{ fontSize: 10 }}>{c.archetype}</span>}
                {c.status && <span className="tag tag-orange" style={{ fontSize: 10 }}>{c.status}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Generate Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal fade-in">
            <h2 className="modal-title">🧬 Forge a Character</h2>
            <div className="form-group">
              <label className="form-label">Name (optional)</label>
              <input className="form-input" placeholder="Leave blank to generate" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Archetype</label>
              <select className="form-select" value={form.archetype}
                onChange={e => setForm(p => ({ ...p, archetype: e.target.value }))}>
                <option value="">Generate automatically</option>
                {ARCHETYPES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role}
                onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Extra Notes</label>
              <textarea className="form-textarea" placeholder="She is a healer who secretly hates blood..."
                value={form.extra_notes} onChange={e => setForm(p => ({ ...p, extra_notes: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={generate} disabled={generating} style={{ flex: 1, justifyContent: 'center' }}>
                {generating ? (
                  <><div className="thinking"><span/><span/><span/></div> Forging...</>
                ) : '✨ Generate Character'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
