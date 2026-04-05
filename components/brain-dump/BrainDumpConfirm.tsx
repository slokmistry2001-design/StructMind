'use client';

import { useState, useMemo } from 'react';
import {
  type ParsedDump,
  type ConfirmItem,
  type FlowKey,
  FLOW_CONFIG,
  flattenParsed,
} from '@/types/brainDump';
import { IconPencil } from '@/components/ui/Icons';

interface BrainDumpConfirmProps {
  parsed: ParsedDump;
  onBack: () => void;
  onConfirm: (items: ConfirmItem[]) => void;
  isSaving?: boolean;
}

export default function BrainDumpConfirm({ parsed, onBack, onConfirm, isSaving = false }: BrainDumpConfirmProps) {
  const [items, setItems] = useState<ConfirmItem[]>(() => flattenParsed(parsed));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDetail, setEditDetail] = useState('');

  function toggle(id: string) {
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  }

  function startEdit(item: ConfirmItem) {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditDetail(item.detail ?? '');
  }

  function saveEdit(id: string) {
    setItems(prev => prev.map(item =>
      item.id === id
        ? { ...item, label: editLabel.trim() || item.label, detail: editDetail.trim() || null }
        : item
    ));
    setEditingId(null);
  }

  function cancelEdit() { setEditingId(null); }

  const mainItems  = useMemo(() => items.filter(i => !i.isReview), [items]);
  const reviewItems = useMemo(() => items.filter(i => i.isReview),  [items]);
  const checkedCount = items.filter(i => i.checked).length;

  // Group main items by flow, preserving display order
  const FLOW_ORDER: FlowKey[] = [
    'health', 'nutrition', 'money', 'reading', 'music',
    'sports', 'people', 'work', 'projects', 'academic', 'journal',
  ];

  const flowGroups = useMemo(() => {
    const map = new Map<FlowKey, ConfirmItem[]>();
    for (const item of mainItems) {
      map.set(item.flow, [...(map.get(item.flow) ?? []), item]);
    }
    return map;
  }, [mainItems]);

  const activeFlows = FLOW_ORDER.filter(f => flowGroups.has(f));

  if (mainItems.length === 0 && reviewItems.length === 0) {
    return (
      <div className="bc-empty">
        <p>Nothing was detected. Try rephrasing your dump.</p>
        <button className="btn-ghost" onClick={onBack} type="button">Back</button>
        <style>{`.bc-empty{display:flex;flex-direction:column;align-items:center;gap:16px;padding:32px 0;font-family:'DM Sans',sans-serif;font-size:.875rem;color:var(--text-secondary);}`}</style>
      </div>
    );
  }

  return (
    <div className="bc-wrap">
      <div className="bc-list">

        {/* ── Flow sections ─────────────────────────────────── */}
        {activeFlows.map(flowKey => {
          const cfg = FLOW_CONFIG[flowKey];
          const flowItems = flowGroups.get(flowKey)!;
          return (
            <div
              key={flowKey}
              className="bc-section"
              style={{ '--flow-color': cfg.color } as React.CSSProperties}
            >
              {/* Section header */}
              <div className="bc-section-header">
                <cfg.Icon size={12} color={cfg.color} />
                <span className="bc-section-label">{cfg.label}</span>
              </div>

              {/* Item rows */}
              {flowItems.map(item => (
                <div
                  key={item.id}
                  className={`bc-item${item.checked ? ' bc-item--on' : ' bc-item--off'}${editingId === item.id ? ' bc-item--editing' : ''}`}
                >
                  {/* Checkbox */}
                  <button
                    className={`bc-cb${item.checked ? ' bc-cb--on' : ''}`}
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-label={item.checked ? 'Uncheck' : 'Check'}
                  >
                    {item.checked && <Tick />}
                  </button>

                  {/* Text or edit form */}
                  {editingId === item.id ? (
                    <div className="bc-edit-form">
                      <input
                        className="bc-edit-input"
                        value={editLabel}
                        onChange={e => setEditLabel(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(item.id); if (e.key === 'Escape') cancelEdit(); }}
                        autoFocus
                      />
                      <input
                        className="bc-edit-input bc-edit-detail"
                        value={editDetail}
                        onChange={e => setEditDetail(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(item.id); if (e.key === 'Escape') cancelEdit(); }}
                        placeholder="Detail (optional)"
                      />
                    </div>
                  ) : (
                    <span className="bc-item-body">
                      <span className="bc-item-label">{item.label}</span>
                      {item.detail && (
                        <span className="bc-item-detail mono">{item.detail}</span>
                      )}
                    </span>
                  )}

                  {/* Edit / save / cancel */}
                  {editingId === item.id ? (
                    <div className="bc-edit-btns">
                      <button type="button" className="bc-save-btn" onClick={() => saveEdit(item.id)} aria-label="Save edit">
                        <SaveTick />
                      </button>
                      <button type="button" className="bc-cancel-btn" onClick={cancelEdit} aria-label="Cancel edit">
                        <CancelX />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="bc-edit-btn"
                      onClick={() => startEdit(item)}
                      aria-label="Edit entry"
                    >
                      <IconPencil size={11} color="currentColor" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          );
        })}

        {/* ── Review / ambiguous section ────────────────────── */}
        {reviewItems.length > 0 && (
          <div className="bc-section bc-section--review">
            <div className="bc-section-header bc-section-header--review">
              <span className="bc-amber-dot" aria-hidden="true" />
              <span className="bc-section-label bc-section-label--review">Needs Review</span>
            </div>
            {reviewItems.map(item => (
              <div
                key={item.id}
                className={`bc-item bc-item--review${item.checked ? ' bc-item--on' : ' bc-item--off'}${editingId === item.id ? ' bc-item--editing' : ''}`}
              >
                <button
                  className={`bc-cb bc-cb--review${item.checked ? ' bc-cb--on' : ''}`}
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-label={item.checked ? 'Uncheck' : 'Check'}
                >
                  {item.checked && <Tick />}
                </button>
                {editingId === item.id ? (
                  <div className="bc-edit-form">
                    <input className="bc-edit-input" value={editLabel} onChange={e => setEditLabel(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') saveEdit(item.id); if (e.key === 'Escape') cancelEdit(); }} autoFocus />
                  </div>
                ) : (
                  <span className="bc-item-body">
                    <span className="bc-item-label bc-item-label--review">{item.label}</span>
                  </span>
                )}
                {editingId === item.id ? (
                  <div className="bc-edit-btns">
                    <button type="button" className="bc-save-btn" onClick={() => saveEdit(item.id)} aria-label="Save edit"><SaveTick /></button>
                    <button type="button" className="bc-cancel-btn" onClick={cancelEdit} aria-label="Cancel edit"><CancelX /></button>
                  </div>
                ) : (
                  <button type="button" className="bc-edit-btn" onClick={() => startEdit(item)} aria-label="Edit entry">
                    <IconPencil size={11} color="currentColor" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Actions ───────────────────────────────────────────── */}
      <div className="bc-actions">
        <button className="btn-ghost bc-back" type="button" onClick={onBack}>
          Back
        </button>
        <button
          className="btn-primary bc-confirm"
          type="button"
          disabled={checkedCount === 0 || isSaving}
          onClick={() => onConfirm(items.filter(i => i.checked))}
        >
          {isSaving ? 'Saving...' : 'Confirm & Save'}
          {!isSaving && checkedCount > 0 && (
            <span className="bc-badge mono">{checkedCount}</span>
          )}
        </button>
      </div>

      <style>{`
        .bc-wrap {
          display: flex;
          flex-direction: column;
          animation: bc-enter 0.2s var(--spring) both;
        }

        @keyframes bc-enter {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0);   }
        }

        .bc-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }

        /* ── Section ── */
        .bc-section {
          border-radius: 10px;
          border: 1px solid var(--border-subtle);
          overflow: hidden;
        }

        .bc-section-header {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 12px;
          background: rgba(255,255,255,0.02);
          border-bottom: 1px solid var(--border-subtle);
          border-left: 3px solid var(--flow-color, var(--border-emphasis));
        }

        .bc-section-header--review {
          border-left-color: var(--accent-amber);
        }

        .bc-section-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.625rem;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--flow-color, var(--text-secondary));
        }

        .bc-section-label--review {
          color: var(--accent-amber);
        }

        .bc-amber-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-amber);
          flex-shrink: 0;
        }

        /* ── Item row ── */
        .bc-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          width: 100%;
          min-height: 44px;
          padding: 10px 12px;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--border-subtle);
          cursor: pointer;
          text-align: left;
          transition: background 0.1s ease, opacity 0.15s ease;
        }

        .bc-item:last-child {
          border-bottom: none;
        }

        .bc-item:active {
          background: rgba(255,255,255,0.025);
        }

        .bc-item--off {
          opacity: 0.35;
        }

        .bc-item--on {
          opacity: 1;
        }

        /* ── Checkbox ── */
        .bc-cb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 1.5px solid var(--border-emphasis);
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 1px;
          transition: background 0.12s ease, border-color 0.12s ease;
        }

        .bc-cb--on {
          background: var(--flow-color, var(--accent-teal));
          border-color: var(--flow-color, var(--accent-teal));
        }

        .bc-cb--review.bc-cb--on {
          background: var(--accent-amber);
          border-color: var(--accent-amber);
        }

        /* ── Item text ── */
        .bc-item-body {
          display: flex;
          flex-direction: column;
          gap: 3px;
          flex: 1;
          min-width: 0;
        }

        .bc-item-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem;
          color: var(--text-primary);
          line-height: 1.35;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bc-item--off .bc-item-label {
          text-decoration: line-through;
          color: var(--text-secondary);
        }

        .bc-item-label--review {
          color: var(--accent-amber);
        }

        .bc-item-detail {
          font-size: 0.75rem;
          color: var(--text-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── Actions ── */
        .bc-actions {
          display: flex;
          gap: 10px;
        }

        .bc-back {
          min-width: 72px;
        }

        .bc-confirm {
          flex: 1;
        }

        .bc-badge {
          font-size: 0.6875rem;
          letter-spacing: 0;
          background: rgba(255,255,255,0.2);
          border-radius: 10px;
          padding: 1px 7px;
          margin-left: 2px;
        }

        @media (min-width: 640px) {
          .bc-confirm {
            flex: unset;
            min-width: 155px;
          }
        }

        /* ── Edit controls ── */
        .bc-item--editing {
          opacity: 1 !important;
          background: rgba(255,255,255,0.02);
        }

        .bc-edit-btn {
          opacity: 0;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-tertiary);
          padding: 4px;
          margin-left: auto;
          display: flex;
          align-items: center;
          border-radius: 5px;
          transition: opacity 0.1s ease, color 0.1s ease, background 0.1s ease;
          flex-shrink: 0;
        }
        .bc-item:hover .bc-edit-btn {
          opacity: 1;
        }
        .bc-edit-btn:hover {
          color: var(--text-secondary);
          background: rgba(255,255,255,0.06);
        }

        .bc-edit-form {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }

        .bc-edit-input {
          background: var(--surface);
          border: 1px solid var(--border-emphasis);
          border-radius: 6px;
          padding: 4px 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: var(--text-primary);
          outline: none;
          width: 100%;
        }
        .bc-edit-input:focus {
          border-color: var(--accent-teal);
          box-shadow: 0 0 0 2px rgba(61,158,140,0.15);
        }
        .bc-edit-detail {
          font-family: 'DM Mono', monospace;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .bc-edit-detail::placeholder { color: var(--text-tertiary); font-style: italic; }

        .bc-edit-btns {
          display: flex;
          gap: 4px;
          flex-shrink: 0;
          margin-left: 6px;
          align-items: flex-start;
        }
        .bc-save-btn, .bc-cancel-btn {
          background: none;
          border: 1px solid var(--border-subtle);
          border-radius: 5px;
          padding: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: background 0.1s ease, border-color 0.1s ease;
        }
        .bc-save-btn { color: var(--accent-teal); }
        .bc-save-btn:hover { background: rgba(61,158,140,0.1); border-color: var(--accent-teal); }
        .bc-cancel-btn { color: var(--text-tertiary); }
        .bc-cancel-btn:hover { background: rgba(255,255,255,0.05); border-color: var(--border-emphasis); }
      `}</style>
    </div>
  );
}

function Tick() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <polyline points="2,5 4.5,7.5 8,2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SaveTick() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
      <polyline points="2,5.5 4.5,8 9,3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CancelX() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <line x1="2" y1="2" x2="8" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8" y1="2" x2="2" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
