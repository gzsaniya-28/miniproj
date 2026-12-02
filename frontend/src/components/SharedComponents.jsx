import {
  CarFront,
  Droplets,
  Zap,
  Trash2,
  Hospital,
  AlertTriangle,
  Building2,
  Inbox,
  Check,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import { formatDate, formatDateTime } from '../utils/helpers';

export function StatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase().replace(/[\s_-]+/g, '');
  const MAP = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    submitted: { cls: 'badge-submitted', label: 'Submitted' },
    inprocess: { cls: 'badge-inprocess', label: 'In Process' },
    verified: { cls: 'badge-verified', label: 'Verified' },
    assigned: { cls: 'badge-assigned', label: 'Assigned' },
    inprogress: { cls: 'badge-inprogress', label: 'In Progress' },
    resolved: { cls: 'badge-resolved', label: 'Resolved' },
    slabreached: { cls: 'badge-breached', label: 'Overdue (SLA)' },
    escalated: { cls: 'badge-escalated', label: 'Escalated' },
    humanreview: { cls: 'badge-review', label: 'Human Review' },
    rejected: { cls: 'badge-rejected', label: 'Rejected' },
  };
  const { cls, label } = MAP[key] || { cls: 'badge-submitted', label: status || 'Pending' };
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function PriorityBadge({ priority }) {
  const key = String(priority || 'medium').toLowerCase();
  const MAP = {
    critical: { cls: 'badge-critical', label: 'Critical' },
    high: { cls: 'badge-high', label: 'High' },
    medium: { cls: 'badge-medium', label: 'Medium' },
    low: { cls: 'badge-low', label: 'Low' },
  };
  const { cls, label } = MAP[key] || { cls: 'badge-medium', label: priority || 'Medium' };
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function CategoryChip({ category }) {
  const txt = String(category || 'Civic Issue');
  const lower = txt.toLowerCase();
  let Icon = Building2;
  if (lower.includes('road') || lower.includes('traffic') || lower.includes('transport')) Icon = CarFront;
  else if (lower.includes('water') || lower.includes('drain') || lower.includes('sew')) Icon = Droplets;
  else if (lower.includes('light') || lower.includes('elec')) Icon = Zap;
  else if (lower.includes('sanit') || lower.includes('garb') || lower.includes('waste')) Icon = Trash2;
  else if (lower.includes('health') || lower.includes('school')) Icon = Hospital;
  else if (lower.includes('emerg') || lower.includes('fire') || lower.includes('safety')) Icon = AlertTriangle;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
      <Icon size={14} color="var(--color-primary)" />
      <span>{txt}</span>
    </span>
  );
}

export function MetricCard({ icon, label, value, subtitle, delta, deltaDir }) {
  return (
    <div className="metric-card">
      <div className="metric-card-header">
        <div>
          <div className="metric-label">{label}</div>
          <div className="metric-value" style={{ marginTop: 6 }}>{value}</div>
        </div>
        {icon && <div className="metric-icon">{icon}</div>}
      </div>
      {(subtitle || delta !== undefined) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {subtitle && <span className="metric-sub">{subtitle}</span>}
          {delta !== undefined && (
            <span className={`metric-delta ${deltaDir || 'up'}`}>
              {deltaDir === 'down' ? '↓' : '↑'} {Math.abs(delta)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function SearchFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search complaints by ID, title, or area...',
  filters = [],
  onReset,
  actions,
}) {
  return (
    <div className="filter-bar">
      <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
        <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
        <input
          type="text"
          className="form-input"
          style={{ paddingLeft: 34 }}
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      {filters.map((f) => (
        <select
          key={f.key}
          aria-label={f.label}
          className="form-select"
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
        >
          <option value="">{f.placeholder || `All ${f.label}`}</option>
          {f.options.map((opt) => (
            <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
              {typeof opt === 'string' ? opt : opt.label}
            </option>
          ))}
        </select>
      ))}
      {onReset && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          <X size={13} /> Reset
        </button>
      )}
      {actions}
    </div>
  );
}

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--color-border)', flexWrap: 'wrap', gap: 10 }}>
      <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>
        Showing {start}–{end} of {totalItems}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <span style={{ fontSize: 12.5, fontWeight: 600, padding: '0 8px' }}>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export function ComplaintTimeline({ status, submittedAt, resolvedAt, officerRemarks }) {
  const normalized = String(status || 'Pending').toLowerCase();
  const isRejected = normalized === 'rejected';
  const isEscalated = normalized === 'sla breached' || normalized === 'escalated';

  const steps = [
    { key: 'submitted', label: 'Complaint Submitted', desc: 'Logged in BharatCRS civic registry.', time: formatDateTime(submittedAt) },
    { key: 'classified', label: 'AI Classification & Priority', desc: 'Categorized and scored using neuro-symbolic assessment.', time: 'Automated' },
    { key: 'assigned', label: 'Department Assigned', desc: 'Routed to responsible municipal department.', time: 'Automated' },
    {
      key: 'inprogress',
      label: isRejected ? 'Assignment Reviewed / Rejected' : isEscalated ? 'SLA Escalation Active' : 'Field Resolution in Progress',
      desc: officerRemarks || (isEscalated ? 'Deadline exceeded; flagged for priority escalation.' : 'Officer inspection & repair team dispatched.'),
      time: '',
    },
    {
      key: 'resolved',
      label: 'Resolved & Ready for Verification',
      desc: resolvedAt ? 'Resolution recorded with municipal evidence.' : 'Awaiting completion and citizen verification.',
      time: resolvedAt ? formatDateTime(resolvedAt) : '',
    },
  ];

  let activeIdx = 2;
  if (normalized === 'pending' || normalized === 'human review') activeIdx = 1;
  else if (normalized === 'assigned' || normalized === 'in process') activeIdx = 2;
  else if (normalized === 'in progress' || isEscalated || isRejected) activeIdx = 3;
  else if (normalized === 'resolved') activeIdx = 4;

  return (
    <div className="timeline">
      {steps.map((step, i) => {
        const completed = i < activeIdx || (i === 4 && normalized === 'resolved');
        const active = i === activeIdx && !(i === 4 && normalized === 'resolved');
        return (
          <div key={step.key} className={`timeline-step ${completed ? 'completed' : ''}`}>
            <div className={`timeline-dot ${completed ? 'completed' : active ? 'active' : ''}`}>
              {completed ? <Check size={14} /> : active ? <Clock size={14} /> : <span style={{ fontSize: 11, fontWeight: 700 }}>{i + 1}</span>}
            </div>
            <div className="timeline-content">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span className="timeline-label">{step.label}</span>
                {step.time && <span className="timeline-time">{step.time}</span>}
              </div>
              <p className="timeline-desc">{step.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ComplaintTable({
  complaints = [],
  loading = false,
  onRowClick,
  selectable = false,
  selectedIds = [],
  onToggleSelect,
  onToggleAll,
  renderActions,
  emptyTitle = 'No complaints found',
  emptyDesc = 'Try adjusting your filters or submit a new complaint.',
}) {
  if (loading) return <TableSkeleton rows={5} />;
  if (!complaints.length) {
    return <EmptyState title={emptyTitle} desc={emptyDesc} />;
  }

  return (
    <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
      <table className="data-table">
        <thead>
          <tr>
            {selectable && (
              <th style={{ width: 38 }}>
                <input
                  type="checkbox"
                  checked={selectedIds.length === complaints.length && complaints.length > 0}
                  onChange={onToggleAll}
                />
              </th>
            )}
            <th>Complaint ID</th>
            <th>Issue & Category</th>
            <th>Department</th>
            <th>Ward / Area</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Submitted</th>
            {renderActions && <th style={{ textAlign: 'right' }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => {
            const isHigh = c.priority === 'Critical' || c.priority === 'High';
            return (
              <tr
                key={c.id}
                className={isHigh ? 'high-priority' : ''}
                style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                onClick={() => onRowClick?.(c)}
              >
                {selectable && (
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => onToggleSelect?.(c.id)}
                    />
                  </td>
                )}
                <td>
                  <span style={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 700, color: 'var(--color-primary)' }}>
                    {c.id}
                  </span>
                </td>
                <td style={{ maxWidth: 260 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.title}
                  </div>
                  <div style={{ marginTop: 3 }}>
                    <CategoryChip category={c.category || c.domain} />
                  </div>
                </td>
                <td style={{ fontSize: 13 }}>{c.department}</td>
                <td style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{c.area || c.ward}</td>
                <td><PriorityBadge priority={c.priority} /></td>
                <td><StatusBadge status={c.status} /></td>
                <td style={{ fontSize: 12.5, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{formatDate(c.submittedAt)}</td>
                {renderActions && (
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    {renderActions(c)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ icon, title, desc, cta, onCta }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon || <Inbox size={26} />}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
      {cta && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onCta}>
          {cta}
        </button>
      )}
    </div>
  );
}

export function SkeletonCard({ height = 72 }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 12 }} />
      <div className="skeleton" style={{ height, width: '100%' }} />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 42, width: '100%' }} />
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, maxWidth = 640 }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      maxWidth={420}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{message}</p>
    </Modal>
  );
}
