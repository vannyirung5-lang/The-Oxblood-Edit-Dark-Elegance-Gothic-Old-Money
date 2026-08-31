import React, { useState, useEffect } from 'react';
import { Users, Shield, ShieldCheck, UserCheck, RefreshCw } from 'lucide-react';
import { UserProfile } from '../../types';
import { fetchUsers, updateUserRole } from '../../services/db';
import { useAuth } from '../../context/AuthContext';

interface UsersManagerProps {
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const UsersManager: React.FC<UsersManagerProps> = ({ onError, onSuccess }) => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const list = await fetchUsers();
      // Ensure super-admin is always in the list even if Firestore collection has few docs
      const hasSuperAdmin = list.some((u) => u.email === 'vannyirung5@gmail.com');
      if (!hasSuperAdmin) {
        list.unshift({
          uid: 'super-admin-root',
          email: 'vannyirung5@gmail.com',
          displayName: 'Editorial Director (Super Admin)',
          photoURL: null,
          role: 'admin',
          createdAt: new Date().toISOString(),
        });
      }
      setUsers(list);
    } catch (err: any) {
      onError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (uid: string, newRole: 'admin' | 'editor' | 'reader') => {
    setUpdatingUid(uid);
    try {
      await updateUserRole(uid, newRole);
      await loadUsers();
      onSuccess(`User role updated to ${newRole.toUpperCase()}.`);
    } catch (err: any) {
      onError(err.message || 'Failed to update user role');
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <Users className="w-5 h-5 text-[#D4AF37]" />
            <span>EDITORIAL TEAM & ACCESS CONTROL (RBAC)</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            Enforce role-based access. Admin permissions govern Firestore write access and CMS mutations.
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#0A0A0A] text-[#9A9A9A] hover:text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-1.5 border border-[#1A1A1A] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="p-4 bg-[#1A1A1A] border border-[#3D0707] flex items-center gap-3">
        <ShieldCheck className="w-6 h-6 text-[#D4AF37] flex-shrink-0" />
        <div className="text-xs font-mono">
          <div className="text-[#F5F5F0] font-bold uppercase">Super-Admin Account: vannyirung5@gmail.com</div>
          <div className="text-[#9A9A9A] mt-0.5">
            Root authority hardcoded in Firestore security rules with full mutation rights.
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#1A1A1A] border border-[#1A1A1A] overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#0A0A0A] text-[#9A9A9A] uppercase border-b border-[#1A1A1A]">
            <tr>
              <th className="p-3">User Email & Identity</th>
              <th className="p-3">UID</th>
              <th className="p-3">Assigned Role</th>
              <th className="p-3 text-right">Update Permissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0A0A0A]">
            {users.map((u) => {
              const isSuperAdmin = u.email === 'vannyirung5@gmail.com';
              return (
                <tr key={u.uid} className="hover:bg-[#0A0A0A]/50">
                  <td className="p-3 font-medium text-[#F5F5F0]">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{u.email || 'Anonymous Reader'}</span>
                      {isSuperAdmin && (
                        <span className="px-1.5 py-0.5 bg-[#5C0A0A] text-[#D4AF37] text-[9px] uppercase border border-[#3D0707]">
                          Root Admin
                        </span>
                      )}
                    </div>
                    {u.displayName && <div className="text-[10px] text-[#9A9A9A]">{u.displayName}</div>}
                  </td>
                  <td className="p-3 text-[#9A9A9A] font-mono text-[10px] truncate max-w-xs">{u.uid}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[10px] uppercase font-mono border ${
                        u.role === 'admin'
                          ? 'bg-[#5C0A0A]/40 text-[#D4AF37] border-[#5C0A0A]'
                          : u.role === 'editor'
                          ? 'bg-[#1A1A1A] text-[#F5F5F0] border-[#3D0707]'
                          : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#1A1A1A]'
                      }`}
                    >
                      {u.role || 'reader'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {isSuperAdmin ? (
                      <span className="text-[10px] text-[#9A9A9A] italic">Locked (Root)</span>
                    ) : (
                      <select
                        disabled={updatingUid === u.uid}
                        value={u.role || 'reader'}
                        onChange={(e) =>
                          handleRoleChange(u.uid, e.target.value as 'admin' | 'editor' | 'reader')
                        }
                        className="bg-[#0A0A0A] border border-[#1A1A1A] px-2 py-1 text-[11px] text-[#F5F5F0]"
                      >
                        <option value="reader">Reader</option>
                        <option value="editor">Editor</option>
                        <option value="admin">Administrator</option>
                      </select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
