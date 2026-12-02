import { useState, useEffect } from 'react';
import { StatusBadge, PriorityBadge, CategoryChip } from '../../components/SharedComponents';
import { useApp } from '../../context/AppContext';
import { complaintService } from '../../services/complaintService';
import { getWardName } from '../../utils/helpers';
import { Search, X, Clock, CheckCircle, Play, Edit3, Eye } from 'lucide-react';

const STATUS_OPTIONS = ['Assigned', 'In Progress', 'Pending', 'Human Review', 'SLA Breached', 'ESCALATED', 'Resolved', 'Rejected'];

export default function DeptIssues() {
  const { addToast, user } = useApp();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ priority: '', status: '', deadline: '' });
  const [confirmResolve, setConfirmResolve] = useState(null);
  const [resolveNote, setResolveNote] = useState('');
  const [resolvePhoto, setResolvePhoto] = useState(null);
  const [statusModal, setStatusModal] = useState(null);
  const [nextStatus, setNextStatus] = useState('In Progress');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadIssues = async () => {
    setLoading(true);
    try {
      const data = await complaintService.listComplaints({
        limit: 200,
        department: user?.department || undefined,
      });
      setComplaints(data || []);
    } catch (err) {
      addToast(err.message || 'Failed to load issues', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIssues();
  }, [user?.department]);

  const getDeadlineDate = (c) => {
    if (c.governance_and_sla?.sla_deadline) {
      return new Date(c.governance_and_sla.sla_deadline);
    }
    const slaHours = c.governance_and_sla?.sla_hours || 48;
    const t = new Date(c.common_metadata?.submission_timestamp);
    t.setHours(t.getHours() + slaHours);
    return t;
  };

  const filtered = complaints.filter((c) => {
    const status = c.common_metadata?.status || '';
    const reportId = c.common_metadata?.report_id || '';
    const desc = c.normalized_input?.raw_text || c.common_metadata?.title || '';
    const priority = c.priority_assessment?.priority_class || '';
    const deadline = getDeadlineDate(c);
    const now = Date.now();

    const matchesSearch =
      !search ||
      reportId.toLowerCase().includes(search.toLowerCase()) ||
      desc.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = !filters.priority || priority.toLowerCase() === filters.priority.toLowerCase();
    const matchesStatus = !filters.status || status.toLowerCase() === filters.status.toLowerCase();

    let matchesDeadline = true;
    if (filters.deadline === 'overdue') {
      matchesDeadline = status !== 'Resolved' && deadline.getTime() < now;
    } else if (filters.deadline === 'today') {
      const diff = deadline.getTime() - now;
      matchesDeadline = diff >= 0 && diff <= 24 * 3600000;
    } else if (filters.deadline === 'week') {
      const diff = deadline.getTime() - now;
      matchesDeadline = diff >= 0 && diff <= 7 * 24 * 3600000;
    }

    return matchesSearch && matchesPriority && matchesStatus && matchesDeadline;
  });

  const handleAccept = async (id) => {
    try {
      await complaintService.updateStatus(id, {
        status: 'In Progress',
        officer_remarks: 'Accepted by department officer and work started.',
        updated_by: user?.name || 'Department Officer',
      });
      addToast(`${id} accepted — Status updated to In Progress`, 'success');
      await loadIssues();
    } catch (e) {
      addToast(e.message || 'Failed to accept complaint', 'error');
    }
  };

  const handleStatusUpdate = async () => {
    if (!statusModal) return;
    setSubmitting(true);
    try {
      await complaintService.updateStatus(statusModal.id, {
        status: nextStatus,
        officer_remarks: statusRemarks || undefined,
        internal_notes: internalNote || undefined,
        updated_by: user?.name || 'Department Officer',
      });
      addToast(`Status updated to ${nextStatus} for ${statusModal.id}`, 'success');
      setStatusModal(null);
      setStatusRemarks('');
      setInternalNote('');
      await loadIssues();
    } catch (e) {
      addToast(e.message || 'Failed to update status', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async () => {
    if (!resolveNote.trim()) {
      addToast('Please add a resolution note', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await complaintService.resolveComplaint(confirmResolve, {
        resolution_remarks: resolveNote.trim(),
        resolution_photo: resolvePhoto,
      });
      addToast(`${confirmResolve} resolved successfully`, 'success');
      setConfirmResolve(null);
      setResolveNote('');
      setResolvePhoto(null);
      await loadIssues();
    } catch (e) {
      addToast(e.message || 'Failed to resolve complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const timeRemaining = (deadline, status) => {
    if (String(status).toLowerCase() === 'resolved') {
      return { text: 'Completed', color: 'var(--color-success)' };
    }
    const diff = deadline.getTime() - Date.now();
    if (diff < 0) return { text: 'Overdue', color: 'var(--color-danger)' };
    const hrs = Math.floor(diff / 3600000);
    if (hrs < 24) return { text: `${Math.max(1, hrs)}h remaining`, color: 'var(--color-warning)' };
    return { text: `${Math.floor(hrs / 24)}d remaining`, color: 'var(--color-success)' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Filter bar */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-neutral-400)' }} />
          <input className="form-input" style={{ paddingLeft: 32 }} placeholder="Search by ID or description..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 140 }} value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}>
          <option value="">All Priority</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select className="form-select" style={{ width: 165 }} value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select className="form-select" style={{ width: 155 }} value={filters.deadline} onChange={(e) => setFilters((p) => ({ ...p, deadline: e.target.value }))}>
          <option value="">All Deadlines</option>
          <option value="today">Due Today</option>
          <option value="week">Due This Week</option>
          <option value="overdue">Overdue</option>
        </select>
        <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setFilters({ priority: '', status: '', deadline: '' }); }}>
          <X size={13} /> Reset
        </button>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>
            {filtered.length} assigned issue{filtered.length === 1 ? '' : 's'} {user?.department ? `· ${user.department}` : ''}
          </span>
          <button className="btn btn-secondary btn-sm" onClick={loadIssues} disabled={loading}>
            Refresh
          </button>
        </div>
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Description &amp; Category</th>
                <th>Priority</th>
                <th>Location</th>
                <th>Submitted</th>
                <th>SLA Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            {loading ? (
              <tbody>
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: 24 }}>Loading complaints from MongoDB...</td></tr>
              </tbody>
            ) : filtered.length === 0 ? (
              <tbody>
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: 24, color: 'var(--color-neutral-500)' }}>No complaints assigned to this department matching your filters.</td></tr>
              </tbody>
            ) : (
              <tbody>
                {filtered.map((c) => {
                  const id = c.common_metadata?.report_id;
                  const status = c.common_metadata?.status || 'Assigned';
                  const statusLower = status.toLowerCase();
                  const priority = c.priority_assessment?.priority_class?.toLowerCase() || 'medium';
                  const category = c.domain_classification?.primary_domain || 'Unknown';
                  const summary = c.common_metadata?.title || c.normalized_input?.raw_text || '';
                  const ward = getWardName(c.spatio_temporal_core?.administrative_unit?.ward_id);
                  const submittedAt = new Date(c.common_metadata?.submission_timestamp).toLocaleDateString('en-IN');
                  const deadline = getDeadlineDate(c);
                  const sla = timeRemaining(deadline, status);

                  return (
                    <tr key={id} className={priority === 'high' || priority === 'critical' ? 'high-priority' : ''}>
                      <td>
                        <button
                          type="button"
                          onClick={() => setDetailModal(c)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'monospace', fontSize: 12, color: 'var(--color-primary)', fontWeight: 700, padding: 0 }}
                        >
                          {id}
                        </button>
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {summary}
                        </div>
                        <CategoryChip category={category} />
                      </td>
                      <td><PriorityBadge priority={priority} /></td>
                      <td style={{ fontSize: 13 }}>{ward}</td>
                      <td style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{submittedAt}</td>
                      <td>
                        <div>
                          <p style={{ fontSize: 12 }}>{deadline.toLocaleString('en-IN')}</p>
                          <p style={{ fontSize: 11, color: sla.color, fontWeight: 600, marginTop: 2 }}>
                            <Clock size={10} style={{ marginRight: 3 }} />{sla.text}
                          </p>
                        </div>
                      </td>
                      <td><StatusBadge status={statusLower} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="View details"
                            onClick={() => setDetailModal(c)}
                            style={{ padding: '4px 8px' }}
                          >
                            <Eye size={12} />
                          </button>
                          {statusLower === 'assigned' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              title="Accept & Start Work"
                              onClick={() => handleAccept(id)}
                              style={{ padding: '4px 8px' }}
                            >
                              <Play size={12} />
                            </button>
                          )}
                          {statusLower !== 'resolved' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                title="Update Status & Remarks"
                                onClick={() => {
                                  setStatusModal({ id, currentStatus: status });
                                  setNextStatus(status === 'Assigned' ? 'In Progress' : status);
                                }}
                                style={{ padding: '4px 8px' }}
                              >
                                <Edit3 size={12} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                title="Mark Resolved"
                                onClick={() => setConfirmResolve(id)}
                                style={{ padding: '4px 8px' }}
                              >
                                <CheckCircle size={12} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>
        </div>
      </div>

      {/* Complaint Details Modal */}
      {detailModal && (
        <div className="modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="modal" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{detailModal.common_metadata?.report_id}</span>
              <button onClick={() => setDetailModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <StatusBadge status={(detailModal.common_metadata?.status || 'Assigned').toLowerCase()} />
                <PriorityBadge priority={(detailModal.priority_assessment?.priority_class || 'Medium').toLowerCase()} />
                <CategoryChip category={detailModal.domain_classification?.primary_domain} />
              </div>
              <div style={{ fontSize: 13.5, background: 'var(--color-surface)', padding: 12, borderRadius: 8 }}>
                <strong>Description:</strong>
                <p style={{ marginTop: 4 }}>{detailModal.normalized_input?.raw_text}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
                <div><strong>Department:</strong> {detailModal.governance_and_sla?.assigned_department || 'Unassigned'}</div>
                <div><strong>Ward:</strong> {getWardName(detailModal.spatio_temporal_core?.administrative_unit?.ward_id)}</div>
                <div><strong>Sub-domain:</strong> {detailModal.domain_classification?.sub_domain}</div>
                <div><strong>Citizen:</strong> {detailModal.common_metadata?.user_id || 'Anonymous'}</div>
              </div>
              {detailModal.common_metadata?.officer_remarks && (
                <div style={{ fontSize: 13, padding: 10, background: '#F0FDF4', borderRadius: 8 }}>
                  <strong>Officer Remarks:</strong> {detailModal.common_metadata.officer_remarks}
                </div>
              )}
              {detailModal.common_metadata?.resolution_remarks && (
                <div style={{ fontSize: 13, padding: 10, background: '#ECFDF5', borderRadius: 8 }}>
                  <strong>Resolution Remarks:</strong> {detailModal.common_metadata.resolution_remarks}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDetailModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusModal && (
        <div className="modal-overlay" onClick={() => setStatusModal(null)}>
          <div className="modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Update Status — {statusModal.id}</span>
              <button onClick={() => setStatusModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">New Status</label>
                <select className="form-select" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                  <option value="In Progress">In Progress</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                  <option value="ESCALATED">Escalated</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Officer Remarks (visible to citizen)</label>
                <textarea className="form-textarea" placeholder="Add status remarks..." value={statusRemarks} onChange={(e) => setStatusRemarks(e.target.value)} rows={3} />
              </div>
              <div className="form-group">
                <label className="form-label">Internal Note (optional)</label>
                <textarea className="form-textarea" placeholder="Internal department note..." value={internalNote} onChange={(e) => setInternalNote(e.target.value)} rows={2} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setStatusModal(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={submitting} onClick={handleStatusUpdate}>
                {submitting ? 'Saving...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve confirmation */}
      {confirmResolve && (
        <div className="modal-overlay" onClick={() => setConfirmResolve(null)}>
          <div className="modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Mark as Resolved — {confirmResolve}</span>
              <button onClick={() => setConfirmResolve(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Resolution Note *</label>
                <textarea className="form-textarea" placeholder="Describe what was done to resolve this issue..." value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} rows={4} />
              </div>
              <div className="form-group">
                <label className="form-label">Resolution Photo Evidence (optional)</label>
                <input type="file" accept="image/*" className="form-input" onChange={(e) => setResolvePhoto(e.target.files?.[0] || null)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmResolve(null)}>Cancel</button>
              <button className="btn btn-success" disabled={submitting} onClick={handleResolve}>
                <CheckCircle size={14} /> {submitting ? 'Resolving...' : 'Mark Resolved'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
