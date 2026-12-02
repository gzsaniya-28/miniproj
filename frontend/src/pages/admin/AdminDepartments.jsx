import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Building2, Users, CheckCircle2, Clock, X, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminService } from '../../services/adminService';
import { EmptyState, TableSkeleton, ConfirmDialog } from '../../components/SharedComponents';

const EMPTY_FORM = {
  name: '', contact_email: '', contact_phone: '', description: '',
  sla_hours_critical: 24, sla_hours_high: 48, sla_hours_medium: 96, sla_hours_low: 168,
};

function DeptModal({ dept, onClose, onSave }) {
  const [form, setForm] = useState(dept ? { ...dept } : { ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name?.trim()) e.name = 'Department name is required';
    if (form.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email))
      e.contact_email = 'Invalid email address';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setErrors({ _general: err?.message || 'Failed to save department' });
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className={`form-input ${errors[key] ? 'error' : ''}`}
        type={type}
        placeholder={placeholder}
        value={form[key] || ''}
        onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(x => ({ ...x, [key]: undefined })); }}
      />
      {errors[key] && <span className="form-error">{errors[key]}</span>}
    </div>
  );

  const numField = (key, label) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className="form-input"
        type="number"
        min={1}
        value={form[key] || ''}
        onChange={e => setForm(f => ({ ...f, [key]: parseInt(e.target.value, 10) || '' }))}
      />
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{dept ? 'Edit Department' : 'Add Department'}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {errors._general && (
            <div style={{ padding: '10px 14px', background: 'var(--color-danger-light)', color: 'var(--color-danger)', borderRadius: 8, fontSize: 13 }}>
              {errors._general}
            </div>
          )}
          {field('name', 'Department Name *', 'text', 'e.g., Roads & Infrastructure')}
          {field('contact_email', 'Contact Email', 'email', 'dept@municipality.gov.in')}
          {field('contact_phone', 'Contact Phone', 'tel', '+91 99999 00000')}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Brief description of department scope..."
              value={form.description || ''}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 12 }}>SLA Hours by Priority</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {numField('sla_hours_critical', 'Critical (hrs)')}
              {numField('sla_hours_high', 'High (hrs)')}
              {numField('sla_hours_medium', 'Medium (hrs)')}
              {numField('sla_hours_low', 'Low (hrs)')}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving} style={{ gap: 6 }}>
            <Save size={14} /> {saving ? 'Saving…' : 'Save Department'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDepartments() {
  const { addToast } = useApp();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | { dept: obj|null }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminService.listDepartments()
      .then(data => setDepartments(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => {
    if (modal.dept) {
      await adminService.updateDepartment(modal.dept.name || modal.dept._id, form);
      addToast('Department updated', 'success');
    } else {
      await adminService.createDepartment(form);
      addToast('Department created', 'success');
    }
    load();
  };

  const handleDelete = async (dept) => {
    try {
      await adminService.deleteDepartment(dept.name || dept._id);
      addToast('Department removed', 'success');
      load();
    } catch {
      addToast('Failed to delete department', 'danger');
    }
    setConfirmDelete(null);
  };

  const filtered = departments.filter(d =>
    !search || d.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Department Management</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13.5, marginTop: 2 }}>
            Manage municipal departments, contacts, and SLA configurations.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ dept: null })} style={{ gap: 6 }}>
          <Plus size={15} /> Add Department
        </button>
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Building2 size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 32 }}
            placeholder="Search departments…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}><TableSkeleton rows={5} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No departments found"
            desc={search ? 'No departments match your search.' : 'Add your first department to get started.'}
            cta="Add Department"
            onCta={() => setModal({ dept: null })}
          />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Contact</th>
                <th style={{ textAlign: 'center' }}>Open Issues</th>
                <th style={{ textAlign: 'center' }}>Officers</th>
                <th style={{ textAlign: 'center' }}>SLA Compliance</th>
                <th style={{ textAlign: 'center' }}>Avg Resolution</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => {
                const compliance = d.sla_compliance_rate != null
                  ? `${Math.round(d.sla_compliance_rate)}%`
                  : '—';
                const compColor = (d.sla_compliance_rate || 0) >= 80
                  ? 'var(--color-success)'
                  : (d.sla_compliance_rate || 0) >= 60
                    ? 'var(--color-warning)'
                    : 'var(--color-danger)';
                return (
                  <tr key={d.name || d._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: 'var(--radius-md)',
                          background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <Building2 size={16} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                          {d.description && (
                            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>{d.description}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {d.contact_email && <div style={{ fontSize: 13 }}>{d.contact_email}</div>}
                      {d.contact_phone && <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{d.contact_phone}</div>}
                      {!d.contact_email && !d.contact_phone && <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>—</span>}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        fontSize: 15, fontWeight: 700,
                        color: (d.open_complaints || 0) > 10 ? 'var(--color-warning)' : 'var(--color-text)',
                      }}>
                        {d.open_complaints ?? '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        <Users size={13} color="var(--color-text-muted)" />
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{d.officer_count ?? '—'}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: compColor }}>{compliance}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 13 }}>
                        {d.avg_resolution_days != null ? `${Number(d.avg_resolution_days).toFixed(1)}d` : '—'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setModal({ dept: d })}
                          style={{ padding: '5px 10px', gap: 4 }}
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          className="btn btn-sm"
                          onClick={() => setConfirmDelete(d)}
                          style={{ padding: '5px 10px', gap: 4, background: 'var(--color-danger-light)', color: 'var(--color-danger)', border: 'none' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <DeptModal dept={modal.dept} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {confirmDelete && (
        <ConfirmDialog
          title="Delete Department"
          message={`Are you sure you want to remove "${confirmDelete.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={() => handleDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
