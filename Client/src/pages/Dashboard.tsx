import { useEffect, useState, useCallback, useMemo } from 'react';
import { useIssuesStore } from '../store';
import type { IssueStatus, Priority, Issue } from '../types';
import IssueList from '../components/IssueList';
import IssueForm from '../components/IssueForm';
import Stats from '../components/Stats';
import './Dashboard.css';

export default function Dashboard() {
  const { issues, stats, pagination, filters, loading, error, fetchIssues, fetchStats, setFilters } = useIssuesStore();
  const [showForm, setShowForm] = useState(false);
  const [editIssue, setEditIssue] = useState<Issue | null>(null);
  const [searchInput, setSearchInput] = useState(filters.search);

  useEffect(() => {
    fetchIssues();
    fetchStats();
  }, [fetchIssues, fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: searchInput });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, setFilters]);

  const handlePageChange = useCallback((page: number) => {
    fetchIssues(page);
  }, [fetchIssues]);

  const handleFilterChange = useCallback((key: 'status' | 'priority', value: string) => {
    setFilters({ [key]: value as IssueStatus | Priority });
    fetchIssues(1);
  }, [setFilters, fetchIssues]);

  const handleAdd = useCallback(() => {
    setEditIssue(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((issue: Issue) => {
    setEditIssue(issue);
    setShowForm(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setShowForm(false);
    setEditIssue(null);
  }, []);

  const handleSuccess = useCallback(() => {
    handleCloseForm();
  }, [handleCloseForm]);

  const statusCounts = useMemo(() => ({
    open: stats?.open || 0,
    inProgress: stats?.inProgress || 0,
    resolved: stats?.resolved || 0,
    closed: stats?.closed || 0
  }), [stats]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">Issues</h1>
        <button onClick={handleAdd} className="btn btn-primary">
          + New Issue
        </button>
      </div>

      <Stats counts={statusCounts} />

      <div className="dashboard-filters">
        <input
          type="text"
          className="form-input search-input"
          placeholder="Search issues..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="form-input form-select filter-select"
          value={filters.status || ''}
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        <select
          className="form-input form-select filter-select"
          value={filters.priority || ''}
          onChange={(e) => handleFilterChange('priority', e.target.value)}
        >
          <option value="">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {error && <p className="error-message">{error}</p>}

      <IssueList
        issues={issues}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onEdit={handleEdit}
        onStatsUpdate={fetchStats}
      />

      {showForm && (
        <IssueForm
          issue={editIssue}
          onClose={handleCloseForm}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}