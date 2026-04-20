import type { Issue } from '../types';
import './IssueList.css';

interface IssueListProps {
  issues: Issue[];
  loading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  onPageChange: (page: number) => void;
  onEdit: (issue: Issue) => void;
  onStatsUpdate: () => void;
}

export default function IssueList({
  issues,
  loading,
  pagination,
  onPageChange,
  onEdit,
  onStatsUpdate
}: IssueListProps) {
  if (loading && issues.length === 0) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="empty-state">
        <p>No issues found. Create your first issue to get started.</p>
      </div>
    );
  }

  const handleExport = async (type: 'json' | 'csv') => {
    const endpoint = type === 'json' ? '/api/issues/export/json' : '/api/issues/export/csv';
    window.open(endpoint, '_blank');
  };

  return (
    <div className="issue-list">
      <div className="issue-list-header">
        <div className="export-buttons">
          <button onClick={() => handleExport('json')} className="btn btn-secondary btn-sm">
            Export JSON
          </button>
          <button onClick={() => handleExport('csv')} className="btn btn-secondary btn-sm">
            Export CSV
          </button>
        </div>
      </div>

      <div className="issue-table">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr key={issue.id}>
                <td>
                  <div className="issue-title">{issue.title}</div>
                  {issue.description && (
                    <div className="issue-description">
                      {issue.description.substring(0, 80)}
                      {issue.description.length > 80 ? '...' : ''}
                    </div>
                  )}
                </td>
                <td>
                  <span className={`badge badge-${issue.status.toLowerCase().replace(' ', '-')}`}>
                    {issue.status}
                  </span>
                </td>
                <td>
                  <span className={`badge badge-${issue.priority.toLowerCase()}`}>
                    {issue.priority}
                  </span>
                </td>
                <td className="issue-date">
                  {new Date(issue.created_at).toLocaleDateString()}
                </td>
                <td>
                  <button
                    onClick={() => onEdit(issue)}
                    className="btn btn-secondary btn-sm"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.pages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}