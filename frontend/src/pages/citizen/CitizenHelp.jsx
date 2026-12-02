import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HelpCircle, ChevronDown, ChevronUp, PlusCircle, Mail,
  Phone, Clock, FileText, MapPin, Shield, MessageSquare,
} from 'lucide-react';

const FAQ = [
  {
    q: 'How do I submit a complaint?',
    a: 'Click "Report an Issue" in the sidebar or the quick action button on your dashboard. Fill in the complaint title, description, select a category, pick the location on the map, and optionally upload a photo. After reviewing your submission, click Submit.',
  },
  {
    q: 'How is my complaint classified?',
    a: 'BharatCRS uses an intelligent classification system to automatically detect the issue category (Roads, Water, Sanitation, etc.), determine the right department, and assign a priority level based on severity and public impact. You can also manually select a category if the suggestion is incorrect.',
  },
  {
    q: 'What happens after I submit?',
    a: 'Your complaint is automatically routed to the relevant department. You will receive a Complaint ID and can track the status in real-time under "My Complaints". You will be notified when the status changes.',
  },
  {
    q: 'What do the status labels mean?',
    a: 'Submitted – received and queued. Assigned – routed to a department. In Progress – officer is actively working on it. Resolved – work completed, pending your verification. Rejected – complaint was not actionable (reason provided).',
  },
  {
    q: 'What is an SLA deadline?',
    a: 'SLA (Service Level Agreement) is the maximum time the municipality has committed to resolve a complaint. High-priority complaints have shorter SLA windows. If the deadline is missed, the complaint is escalated automatically.',
  },
  {
    q: 'Can I remain anonymous?',
    a: 'Yes. During submission, you can toggle the "Submit anonymously" option. Your name and contact details will not be visible to the department handling your complaint.',
  },
  {
    q: 'How do I verify a resolution?',
    a: 'Once a complaint is marked Resolved, you will receive a notification. Open the complaint detail, review the resolution remarks and photo (if uploaded), and click "Confirm Resolution" or "Report Issue Persists" if the problem hasn\'t been fixed.',
  },
  {
    q: 'What if my complaint is in the wrong category?',
    a: 'You can still submit it and an administrator can reassign it to the correct department. If you notice the wrong classification during submission, manually select the correct category from the dropdown.',
  },
  {
    q: 'Can I attach multiple photos?',
    a: 'Currently, you can attach one photo per complaint submission. For additional evidence, you may contact the department using the support email below after submission.',
  },
  {
    q: 'How do I track a complaint without logging in?',
    a: 'Use the public "Track Complaint" page accessible from the landing page. Enter your Complaint ID to see the current status and timeline without needing an account.',
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        borderBottom: '1px solid var(--color-border)',
        transition: 'background 0.15s',
      }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 16, padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>{q}</span>
        {open
          ? <ChevronUp size={16} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          : <ChevronDown size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        }
      </button>
      {open && (
        <div style={{
          padding: '0 20px 18px',
          fontSize: 13.5, color: 'var(--color-text-secondary)', lineHeight: 1.65,
        }}>
          {a}
        </div>
      )}
    </div>
  );
}

const STEPS = [
  { icon: PlusCircle, title: 'Report an Issue', desc: 'Fill in the complaint form with details, location, and a photo.' },
  { icon: Shield, title: 'Smart Classification', desc: 'AI assigns the category, department, and priority level automatically.' },
  { icon: MapPin, title: 'Department Routing', desc: 'Complaint is routed to the responsible municipal department.' },
  { icon: Clock, title: 'Track Progress', desc: 'Monitor status updates and SLA deadlines in real time.' },
  { icon: FileText, title: 'Resolution & Feedback', desc: 'Verify the fix and rate the resolution quality.' },
];

export default function CitizenHelp() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Help & Support</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13.5, marginTop: 4 }}>
          Everything you need to know about using BharatCRS.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid-3" style={{ gap: 16 }}>
        <button
          className="card"
          onClick={() => navigate('/citizen/submit')}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            padding: 24, cursor: 'pointer', border: '1px solid var(--color-border)',
            transition: 'all 0.15s', textAlign: 'center',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.boxShadow = 'var(--shadow-low)'; }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--color-primary-light)', color: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PlusCircle size={22} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Report an Issue</div>
          <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>Submit a new complaint</div>
        </button>

        <button
          className="card"
          onClick={() => navigate('/citizen/tracking')}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            padding: 24, cursor: 'pointer', border: '1px solid var(--color-border)',
            transition: 'all 0.15s', textAlign: 'center',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.boxShadow = 'var(--shadow-low)'; }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--color-info-light)', color: 'var(--color-info)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FileText size={22} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>My Complaints</div>
          <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>View & track your submissions</div>
        </button>

        <a
          href="/track"
          className="card"
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            padding: 24, cursor: 'pointer', border: '1px solid var(--color-border)',
            transition: 'all 0.15s', textAlign: 'center', textDecoration: 'none',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.boxShadow = 'var(--shadow-low)'; }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--color-warning-light)', color: 'var(--color-warning)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <MapPin size={22} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-text)' }}>Public Tracker</div>
          <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>Track any complaint by ID</div>
        </a>
      </div>

      {/* How it works */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">How BharatCRS Works</h3>
        </div>
        <div style={{ padding: '8px 20px 20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: i < STEPS.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
                      <span style={{ color: 'var(--color-text-muted)', marginRight: 8 }}>Step {i + 1}.</span>
                      {step.title}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{step.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="card-header" style={{ padding: '16px 20px' }}>
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={18} color="var(--color-primary)" /> Frequently Asked Questions
          </h3>
        </div>
        {FAQ.map((item, i) => <FAQItem key={i} {...item} />)}
      </div>

      {/* Contact */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={18} color="var(--color-primary)" /> Contact Support
          </h3>
        </div>
        <div style={{ padding: '8px 20px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>
            For issues not covered above, reach our support team through any of these channels:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { icon: Mail, label: 'Email Support', value: 'support@bharatcrs.gov.in', note: 'Response within 24 hours' },
              { icon: Phone, label: 'Helpline', value: '1800-123-4567', note: 'Mon–Fri, 9 AM – 6 PM' },
              { icon: Clock, label: 'Office Hours', value: '9:00 AM – 6:00 PM', note: 'Monday to Friday' },
            ].map(({ icon: Icon, label, value, note }) => (
              <div key={label} style={{
                display: 'flex', gap: 12, padding: 16, background: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon size={18} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{value}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>{note}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: 16, background: 'var(--color-primary-light)', borderRadius: 'var(--radius-lg)', fontSize: 13, color: 'var(--color-primary)', lineHeight: 1.6 }}>
            <strong>Note:</strong> BharatCRS is a civic platform for reporting infrastructure and public service issues. For emergencies (medical, fire, crime), please call the relevant emergency services directly.
          </div>
        </div>
      </div>
    </div>
  );
}
