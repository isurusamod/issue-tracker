import { useState, useEffect } from 'react';
import { useIssuesStore } from '../store';
import type { Issue, IssueFormData, IssueStatus, Priority, Severity } from '../types';
import './IssueForm.css';

interface IssueFormProps {
  issue: Issue | null;
  onClose: () => void;
  onSuccess: () => void;
}

const initialFormData: IssueFormData = {
  title: '',
  description: '',
  priority: 'Medium',
  severity: 'Medium',
  status: 'Open'
};

export default function IssueForm({ issue, onClose, onSuccess }: IssueFormProps) {
  const { createIssue, updateIssue, deleteIssue, loading } = useIssuesStore();
  const [formData, setFormData] = useState<IssueFormData>(initialFormData);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (issue) {
      setFormData({
        title: issue.title,
        description: issue.description || '',
        priority: issue.priority,
        severity: issue.severity,
        status: issue.status
      });
    }
  }, [issue]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      if (issue) {
        await updateIssue(issue.id, formData);
      } else {
        await createIssue(formData);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleDelete = async () => {
    if (!issue) return;

    try {
      await deleteIssue(issue.id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete issue');
    }
  };

  const handleStatusChange = (status: IssueStatus) => {
    setFormData((prev) => ({ ...prev, status }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{issue ? 'Edit Issue' : 'New Issue'}</h2>
          <button onClick={onClose} className="modal-close">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter issue title"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-input form-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter issue description"
              rows={4}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                name="priority"
                className="form-input form-select"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Severity</label>
              <select
                name="severity"
                className="form-input form-select"
                value={formData.severity}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <div className="status-buttons">
              {(['Open', 'In Progress', 'Resolved', 'Closed'] as IssueStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`status-btn status-btn-${status.toLowerCase().replace(' ', '-')} ${formData.status === status ? 'active' : ''}`}
                  onClick={() => handleStatusChange(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="modal-actions">
            {issue && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" onClick={onClose} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : issue ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </form>

        {showDeleteConfirm && (
          <div className="confirm-dialog">
            <p>Are you sure you want to delete this issue?</p>
            <div className="confirm-actions">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDelete} className="btn btn-danger">
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}