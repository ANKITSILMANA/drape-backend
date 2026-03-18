import React, { useEffect, useState } from 'react';
import { TrashIcon } from '@heroicons/react/24/outline';
import AdminLayout from './AdminLayout';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const { user: currentUser } = useAuth();

  const fetchUsers = () => {
    setLoading(true);
    adminService.getAllUsers()
      .then(d => setUsers(d.users || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id) => {
    try {
      await adminService.deleteUser(id);
      toast.success('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  return (
    <AdminLayout>
      <div className="animate-fade-in">
        <h1 className="text-xl font-medium text-stone-800 mb-1">Users</h1>
        <p className="text-sm text-stone-400 mb-6">{users.length} registered users</p>

        <div className="bg-white border border-stone-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-stone-400 text-sm">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Joined</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-stone-800">{u.name}</td>
                      <td className="px-4 py-3 text-stone-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 font-medium uppercase tracking-wide ${
                          u.role === 'admin'
                            ? 'bg-stone-900 text-white'
                            : 'bg-stone-100 text-stone-600'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-400 text-xs">
                        {new Date(u.created_at).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          {u.id !== currentUser?.id && u.role !== 'admin' && (
                            <button
                              onClick={() => setDeleteId(u.id)}
                              className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && (
                <div className="py-12 text-center text-stone-400 text-sm">No users found</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white p-6 max-w-sm w-full shadow-xl animate-slide-up">
            <h3 className="text-sm font-medium text-stone-800 mb-2">Delete User?</h3>
            <p className="text-sm text-stone-500 mb-6">This will permanently remove the user. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1 text-xs">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-600 text-white py-3 text-xs tracking-widest uppercase hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
