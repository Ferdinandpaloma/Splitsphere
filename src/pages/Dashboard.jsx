import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUserGroups, createGroup } from '../services/groupService';
import { logOut } from '../services/authService';

export default function Dashboard() {
  const { currentUser, userData } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      loadGroups();
    }
  }, [currentUser]);

  const loadGroups = async () => {
    setLoading(true);
    const { data } = await getUserGroups(currentUser.uid);
    setGroups(data);
    setLoading(false);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!groupName.trim()) {
      setError('Group name is required');
      return;
    }

    setCreating(true);
    const { id, error: createError } = await createGroup(
      { name: groupName.trim(), description: groupDescription.trim() },
      currentUser.uid
    );

    if (createError) {
      setError(createError);
      setCreating(false);
    } else {
      setShowCreateModal(false);
      setGroupName('');
      setGroupDescription('');
      setCreating(false);
      loadGroups();
    }
  };

  const handleLogout = async () => {
    await logOut();
    navigate('/');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>SplitSphere</h1>
          <p>Welcome back, {userData?.displayName || currentUser?.email}!</p>
        </div>
        <button className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        <div className="section-header">
          <h2>Your Groups</h2>
          <button
            className="btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={20} />
            Create Group
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <p>No groups yet. Create your first group to start tracking expenses!</p>
          </div>
        ) : (
          <div className="groups-grid">
            {groups.map((group) => (
              <div
                key={group.id}
                className="group-card"
                onClick={() => navigate(`/group/${group.id}`)}
              >
                <h3>{group.name}</h3>
                {group.description && <p>{group.description}</p>}
                <div className="group-meta">
                  <Users size={16} />
                  <span>{group.members?.length || 0} members</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Group</h3>
              <button
                className="close-button"
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleCreateGroup}>
              <div className="form-group">
                <label htmlFor="groupName">Group Name</label>
                <input
                  type="text"
                  id="groupName"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                  placeholder="e.g., Roommates 2024"
                />
              </div>

              <div className="form-group">
                <label htmlFor="groupDescription">Description (optional)</label>
                <textarea
                  id="groupDescription"
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  placeholder="Brief description of the group"
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={creating}
                >
                  {creating ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
