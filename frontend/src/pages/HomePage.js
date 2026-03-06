import React, { useState, useEffect } from 'react';
import { Users, Globe, BookMarked, RefreshCw, Zap } from 'lucide-react';
import { api } from '../services/api';

export default function HomePage({ project, onNavigate }) {
  const [spark, setSpark] = useState(null);
  const [loadingSpark, setLoadingSpark] = useState(false);
  const [stats, setStats] = useState({ characters: 0, worlds: 0, magic: 0 });

  useEffect(() => {
    if (!project) return;
    Promise.all([
      api.listCharacters(project.id),
      api.listWorlds(project.id),
    ]).then(([chars, worlds]) => {
      setStats({ characters: chars.length, worlds: worlds.length });
    }).catch(() => {});
    fetchSpark();
  }, [project]);

  const fetchSpark = async () => {
    setLoadingSpark(true);
    try {
      const s = await api.getCreativeSpark({ project_id: project.id });
      setSpark(s);
    } catch {
      setSpark({ spark: "What if the magic source began to whisper secrets to those who lost their sight?", category: "world_detail" });
    } finally {
      setLoadingSpark(false);
    }
  };

  return (
    <div className="page fade-in">
      {/* Current Project Hero */}
      <section style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Current Project
          </span>
          <span className="tag tag-purple">In Progress</span>
        </div>

        <div className="card-elevated" style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          {/* Book cover */}
          <div style={{
            width: 90, height: 120, flexShrink: 0,
            background: 'linear-gradient(145deg, #1a3a2a, #0d2018)',
            borderRadius: 8, border: '1px solid rgba(124,58,237,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, boxShadow: '4px 4px 20px rgba(0,0,0,0.5)',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              background: 'radial-gradient(circle at 50% 50%, rgba(124,58,237,0.15), transparent)',
            }} />
            📚
          </div>

          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'var(--font-title)', fontSize: 24, fontWeight: 700, lineHeight: 1.2, marginBottom: 4 }}>
              {project.title}
            </h1>
            {project.series_name && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12, fontStyle: 'italic' }}>
                {project.series_name}
              </p>
            )}

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--orange-accent)', marginBottom: 4 }}>
                Genre
              </div>
              <span className="tag tag-purple">{project.genre}</span>
            </div>

            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${project.progress || 12}%` }} />
            </div>

            <button className="btn btn-primary" style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}
              onClick={() => onNavigate('characters')}>
              ✍️ Continue Writing
            </button>
          </div>
        </div>
      </section>

      {/* Vaults */}
      <section style={{ marginBottom: 28 }}>
        <div className="section-header">
          <span className="section-title">Vaults</span>
          <button className="section-action">Explore All</button>
        </div>

        <div className="vault-grid">
          <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('characters')}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'rgba(249,115,22,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 12
            }}>
              <Users size={20} color="var(--orange-accent)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Characters</div>
            <div className="stat-pill">{stats.characters} souls bound</div>
          </div>

          <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('worlds')}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'rgba(249,115,22,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 12
            }}>
              <Globe size={20} color="var(--orange-accent)" />
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Worldbuilding</div>
            <div className="stat-pill">{stats.worlds} realms found</div>
          </div>
        </div>

        <div className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}
          onClick={() => onNavigate('bible')}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'rgba(249,115,22,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <BookMarked size={20} color="var(--orange-accent)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-title)', fontSize: 16, fontWeight: 600 }}>Story Bible</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Lore, magic systems, and the threads of fate</div>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>›</span>
        </div>
      </section>

      {/* Creative Spark */}
      <section>
        <div className="card" style={{
          background: 'linear-gradient(145deg, rgba(30,22,48,0.9), rgba(22,16,32,0.9))',
          border: '1px solid rgba(249,115,22,0.2)',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute', top: -20, right: -20,
            fontSize: 120, opacity: 0.05, pointerEvents: 'none'
          }}>⚡</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'rgba(249,115,22,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Zap size={18} color="var(--orange-accent)" />
            </div>
            <span style={{ fontFamily: 'var(--font-title)', fontSize: 18, fontWeight: 600 }}>Creative Spark</span>
          </div>

          {loadingSpark ? (
            <div style={{ padding: '20px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="thinking"><span/><span/><span/></div>
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Channeling the muse...</span>
            </div>
          ) : spark ? (
            <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20, fontSize: 15 }}>
              "{spark.spark}"
            </p>
          ) : null}

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center', fontSize: 11, letterSpacing: 2 }}>
              Manifest Idea
            </button>
            <button className="btn btn-ghost" onClick={fetchSpark} disabled={loadingSpark}
              style={{ padding: '12px 16px' }}>
              <RefreshCw size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
