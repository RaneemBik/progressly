import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { ProjectInvitation } from '../../types';
import { Mail, Trash2, Check, Clock } from 'lucide-react';

const ProjectInvitations: React.FC = () => {
  const { id: projectId } = useParams<{ id: string }>();
  const [invitations, setInvitations] = useState<ProjectInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInvitations();
  }, [projectId]);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      if (!projectId) throw new Error('Project ID is required');
      const response = await api.invitations.getByProject(projectId);
      setInvitations(response);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load invitations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelInvitation = async (inviteId: string) => {
    try {
      if (!projectId) throw new Error('Project ID is required');
      await api.invitations.cancel(projectId, inviteId);
      setInvitations(invitations.filter(i => i.id !== inviteId));
    } catch (err: any) {
      alert('Failed to cancel invitation: ' + (err.message || 'Unknown error'));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-brand-success/15 text-brand-success border border-brand-success/40';
      case 'pending':
        return 'bg-brand-warning/15 text-brand-warning border border-brand-warning/40';
      case 'cancelled':
        return 'bg-brand-danger/15 text-brand-danger border border-brand-danger/40';
      default:
        return 'bg-brand-border/30 text-brand-muted border border-brand-border';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Check className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96 text-brand-muted">Loading invitations...</div>;
  }

  return (
    <div className="glass-panel rounded-lg border border-brand-border p-6">
      <h2 className="text-xl font-bold text-brand-text mb-6 flex items-center gap-2">
        <Mail className="w-6 h-6" />
        Invitation History
      </h2>

      {error && (
        <div className="bg-brand-danger/15 border border-brand-danger/40 text-brand-danger px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {invitations.length === 0 ? (
        <p className="text-brand-muted text-center py-8">No invitations sent yet</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-brand-surface/60 border-b border-brand-border">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Role</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Invited By</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Sent Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-brand-text">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {invitations.map((invite) => (
                <tr key={invite.id} className="hover:bg-brand-surface/40">
                  <td className="px-4 py-3 text-sm text-brand-text">{invite.email}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="inline-block px-3 py-1 bg-brand-accent/20 text-brand-highlight border border-brand-accent/40 rounded-full text-xs font-medium">
                      {invite.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        invite.status
                      )}`}
                    >
                      {getStatusIcon(invite.status)}
                      {invite.status.charAt(0).toUpperCase() + invite.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-brand-muted">
                    {invite.invitedBy.name}
                    <div className="text-xs text-brand-muted/80">{invite.invitedBy.email}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-brand-muted">
                    {new Date(invite.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {invite.status === 'pending' && (
                      <button
                        onClick={() => handleCancelInvitation(invite.id)}
                        className="text-brand-danger hover:text-brand-danger hover:bg-brand-danger/15 p-2 rounded transition-colors"
                        title="Cancel invitation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {invite.acceptedAt && (
                      <span className="text-xs text-brand-muted">
                        Accepted on {new Date(invite.acceptedAt).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invitations.length > 0 && (
        <div className="mt-4 text-sm text-brand-muted">
          Showing {invitations.length} {invitations.length === 1 ? 'invitation' : 'invitations'}
        </div>
      )}
    </div>
  );
};

export default ProjectInvitations;
