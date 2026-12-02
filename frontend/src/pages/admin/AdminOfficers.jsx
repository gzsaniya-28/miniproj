import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Users, User, Shield, X, Save, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminService } from '../../services/adminService';
import { DEPARTMENTS } from '../../utils/helpers';
import { EmptyState, TableSkeleton, ConfirmDialog, StatusBadge } from '../../components/SharedComponents';

const EMPTY_FORM = {
  username: '', password: '', full_name: '', email: '',
  phone: '', department_name: '', designation: 'Field Officer',
  permissions: ['view', 'update'], active: true,
};

const DESIGNATIONS = ['Field Officer', 'Senior Officer', 'Department Head', 'Inspector', 'Supervisor'];
const PERMISSION_OPTIONS = ['view', 'update', 'resolve', 'assign', 'admin'];

function OfficerModal({ officer, onClose, onSave }) {
  const isEdit = !!officer;
  const [form, setForm] = useState(officer ? { ...officer, password: '' } : { ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.username?.trim()) e.username = 'Username is required';
    if (!isEdit && !form.password?.trim()) e.password = 'Password is required for new officers';
    if (!form.full_name?.trim()) e.full_name = 'Full name is required';
    if (!form.department_name) e.department_name = 'Department is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password; // Don't send empty password on edit
      await onSave(payload);
      onClose();
    } catch (err) {
      setErrors({ _general: err?.message || 'Failed to save officer' });
    } finally {
      setSaving(false);
    }
  };

  const togglePerm = (p) => {
    setForm(f => ({
      ...f,
      permissions: f.permissions?.includes(p)
        ? f.permissions.filter(x => x !== p)
        : [...(f.permissions || []), p],
    }));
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Officer' : 'Add Officer'}</span>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {field('username', 'Username *', 'text', 'officer.username')}
            <div className="form-group">
              <label className="form-label">{isEdit ? 'New Password (leave blank to keep)' : 'Password *'}</label>
              <div style={{ position: 'relative' }}>
                <input
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  type={showPass ? 'text' : 'password'}
                  placeholder={isEdit ? '••••••••' : 'Min 6 characters'}
                  value={form.password || ''}
                  onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(x => ({ ...x, password: undefined })); }}
                  style={{ paddingRight: 36 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
          </div>

          {field('full_name', 'Full Name *', 'text', 'e.g., Ravi Kumar')}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {field('email', 'Email', 'email', 'officer@municipality.gov.in')}
            {field('phone', 'Phone', 'tel', '+91 99999 00000')}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className={`form-group ${errors.department_name ? 'error' : ''}`}>
              <label className="form-label">Department *</label>
              <select
                className="form-select"
                value={form.department_name || ''}
                onChange={e => { setForm(f => ({ ...f, department_name: e.target.value })); setErrors(x => ({ ...x, department_name: undefined })); }}
              >
                <option value="">Select department…</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department_name && <span className="form-error">{errors.department_name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <select
                className="form-select"
                value={form.designation || ''}
                onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}
              >
                {DESIGNATIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Permissions</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {PERMISSION_OPTIONS.map(p => {
                const active = form.permissions?.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePerm(p)}
                    style={{
                      padding: '5px 14px', borderRadius: 99, fontSize: 12.5, fontWeight: 600,
                      border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      background: active ? 'var(--color-primary-light)' : 'transparent',
                      color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
                      cursor: 'pointer', textTransform: 'capitalize',
                    }}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              id="active-toggle"
              checked={!!form.active}
              onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
              style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }}
            />
            <label htmlFor="active-toggle" style={{ fontSize: 14, cursor: 'pointer' }}>
              Account active (officer can log in)
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving} style={{ gap: 6 }}>
            <Save size={14} /> {saving ? 'Saving…' : isEdit ? 'Update Officer' : 'Add Officer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminOfficers() {
  const { addToast } = useApp();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminService.listOfficers()
      .then(data => setOfficers(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => {
    if (modal.officer) {
      await adminService.updateOfficer(modal.officer.username || modal.officer._id, form);
      addToast('Officer updated', 'success');
    } else {
      await adminService.createOfficer(form);
      addToast('Officer added successfully', 'success');
    }
    load();
  };

  const handleDelete = async (officer) => {
    try {
      await adminService.deleteOfficer(officer.username || officer._id);
      addToast('Officer removed', 'success');
      load();
    } catch {
      addToast('Failed to delete officer', 'danger');
    }
    setConfirmDelete(null);
  };

  const filtered = officers.filter(o => {
    const matchSearch = !search || o.username?.toLowerCase().includes(search.toLowerCase()) ||
      o.full_name?.toLowerCase().includes(search.toLowerCase());
    const matchDept = !deptFilter || o.department_name === deptFilter;
    return matchSearch && matchDept;
  });

  const depts = [...new Set(officers.map(o => o.department_name).filter(Boolean))].sort();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Officer Management</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13.5, marginTop: 2 }}>
            Manage municipal officers, departments, and access permissions.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ officer: null })} style={{ gap: 6 }}>
          <Plus size={15} /> Add Officer
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <User size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 32 }}
            placeholder="Search by name or username…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="form-select" style={{ width: 'auto' }} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">All Departments</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Stats summary */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Officers', value: officers.length, color: 'var(--color-primary)' },
          { label: 'Active', value: officers.filter(o => o.active !== false).length, color: 'var(--color-success)' },
          { label: 'Inactive', value: officers.filter(o => o.active === false).length, color: 'var(--color-text-muted)' },
          { label: 'Departments', value: depts.length, color: 'var(--color-info)' },
        ].map(s => (
          <div key={s.label} style={{
            padding: '12px 20px', background: 'var(--color-bg)',
            border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}><TableSkeleton rows={6} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No officers found"
            desc={search || deptFilter ? 'No officers match your search.' : 'Add your first officer to get started.'}
            cta="Add Officer"
            onCta={() => setModal({ officer: null })}
          />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Officer</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Permissions</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.username || o._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 'var(--radius-md)',
                        background: 'var(--color-primary)', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 13, flexShrink: 0,
                      }}>
                        {String(o.full_name || o.username || 'O').substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{o.full_name || o.username}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>@{o.username}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{o.department_name || '—'}</td>
                  <td style={{ fontSize: 13 }}>{o.designation || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {(o.permissions || []).slice(0, 3).map(p => (
                        <span key={p} style={{
                          fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
                          background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                          textTransform: 'capitalize',
                        }}>
                          {p}
                        </span>
                      ))}
                      {(o.permissions || []).length > 3 && (
                        <span style={{ fontSize: 10.5, color: 'var(--color-text-muted)' }}>+{o.permissions.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      fontSize: 11.5, fontWeight: 700, padding: '3px 10px', borderRadius: 99,
                      background: o.active !== false ? 'var(--color-success-light)' : 'var(--color-neutral-100)',
                      color: o.active !== false ? 'var(--color-success)' : 'var(--color-text-muted)',
                    }}>
                      {o.active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setModal({ officer: o })}
                        style={{ padding: '5px 10px', gap: 4 }}
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        className="btn btn-sm"
                        onClick={() => setConfirmDelete(o)}
                        style={{ padding: '5px 10px', background: 'var(--color-danger-light)', color: 'var(--color-danger)', border: 'none' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <OfficerModal officer={modal.officer} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {confirmDelete && (
        <ConfirmDialog
          title="Remove Officer"
          message={`Remove "${confirmDelete.full_name || confirmDelete.username}"? This will revoke their access.`}
          confirmLabel="Remove"
          danger
          onConfirm={() => handleDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
