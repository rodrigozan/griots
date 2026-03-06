import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';

const STRUCTURES = [
  { value: 'three_act', label: '3-Act Structure' },
  { value: 'heros_journey', label: "Hero's Journey" },
  { value: 'snowflake', label: 'Snowflake Method' },
  { value: 'save_the_cat', label: 'Save the Cat' },
  { value: 'kishotenketsu', label: 'Kishotenketsu' },
];

export default function PlotPage({ project }) {
  const [plot, setPlot] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [expandedAct, setExpandedAct] = useState(null);
  const [form, setForm] = useState({ premise: '', structure: 'three_act', genre: project.genre });

  const generate = async () => {
    setGenerating(true);
    try {
      const p = await api.generatePlot({ ...form, project_id: project.id });
      setPlot(p);
      setShowForm(false);
      setExpandedAct(0);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="page fade-in">
      <div className="section-header">
        <div>
          <h1 className="section-title">Plot Architect</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Structure your narrative</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> {plot ? 'New Plot' : 'Generate'}
        </button>
      </div>

      {!plot ? (
        <div className="empty-state">
          <div className="empty-state-icon">📐</div>
          <p style={{ marginBottom: 20 }}>No plot structure yet.<br/>Let the AI architect your story.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Generate Plot
          </button>
        </div>
      ) : (
        <div className="fade-in">
          {/* Header */}
          <div className="card-elevated" style={{ marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: 22, fontWeight: 700, marginBottom: 8 }}>{plot.title}</h2>
            {plot.logline && (
              <p style={{ color: 'var(--orange-accent)', fontStyle: 'italic', fontSize: 14, lineHeight: 1.6, marginBottom: 12 }}>"{plot.logline}"</p>
            )}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              {plot.theme && <span className="tag tag-purple">{plot.theme}</span>}
              {plot.central_conflict && <span className="tag tag-orange" style={{ fontSize: 11 }}>{plot.central_conflict.substring(0, 40)}...</span>}
            </div>
            {plot.premise && (
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{plot.premise}</p>
            )}
          </div>

          {/* Acts */}
          {plot.acts?.map((act, i) => (
            <div key={i} className="card" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                onClick={() => setExpandedAct(expandedAct === i ? null : i)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'linear-gradient(135deg, var(--purple-primary), var(--purple-light))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700
                  }}>{i + 1}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 600 }}>{act.name}</div>
                    {act.emotional_arc && <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{act.emotional_arc}</div>}
                  </div>
                </div>
                {expandedAct === i ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
              </div>

              {expandedAct === i && act.beats?.length > 0 && (
                <div className="fade-in" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                  {act.beats.map((beat, j) => (
                    <div key={j} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--purple-light)', flexShrink: 0 }}>{j + 1}</div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{beat}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Key Scenes */}
          {plot.key_scenes?.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 17, marginBottom: 16 }}>Key Scenes</h3>
              {plot.key_scenes.map((scene, i) => (
                <div key={i} className="card" style={{ marginBottom: 12, borderLeft: '3px solid var(--orange-accent)', borderRadius: '4px 16px 16px 4px' }}>
                  <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, marginBottom: 4 }}>{scene.name}</div>
                  <div style={{ color: 'var(--orange-accent)', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{scene.purpose}</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6 }}>{scene.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Subplots */}
          {plot.subplots?.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 17, marginBottom: 16 }}>Subplots</h3>
              <div className="card">
                {plot.subplots.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: i < plot.subplots.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                    <span style={{ color: 'var(--purple-light)', flexShrink: 0 }}>◆</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal fade-in">
            <h2 className="modal-title">📐 Architect a Plot</h2>
            <div className="form-group">
              <label className="form-label">Premise (optional)</label>
              <textarea className="form-textarea" placeholder="A young mage discovers she is the last wielder of forbidden blood magic..."
                value={form.premise} onChange={e => setForm(p => ({ ...p, premise: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Narrative Structure</label>
              <select className="form-select" value={form.structure}
                onChange={e => setForm(p => ({ ...p, structure: e.target.value }))}>
                {STRUCTURES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={generate} disabled={generating} style={{ flex: 1, justifyContent: 'center' }}>
                {generating ? <><div className="thinking"><span/><span/><span/></div> Architecting...</> : '📐 Generate Plot'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
