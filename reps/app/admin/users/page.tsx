"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo, formatSubscribers } from "@/lib/utils";
import { getRoleColor } from "@/lib/admin";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Search, CheckCircle, Star, UserX, UserCheck, Film,
  Users, ChevronDown, MoreHorizontal, ShieldCheck, ShieldOff,
  KeyRound, Trash2, LogOut, Eye
} from "lucide-react";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users,  setUsers]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search, limit: "50" });
      if (roleFilter) params.set("role", roleFilter);
      const res  = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || []);
    } finally { setLoading(false); }
  }, [search, roleFilter]);

  useEffect(() => { loadUsers(); }, [roleFilter]);
  useEffect(() => { const t = setTimeout(loadUsers, 400); return () => clearTimeout(t); }, [search]);

  async function handleAction(userId: string, action: string, extra?: Record<string, string>) {
    setActionLoading(userId + action);
    setOpenMenu(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, ...extra }),
      });
      const data = await res.json();
      if (res.ok) { toast.success("Done!"); loadUsers(); }
      else toast.error(data.error || "Action failed");
    } finally { setActionLoading(null); }
  }

  const isSelf = (id: string) => id === user?.id;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">User Management</h2>
          <p className="text-[11px] text-zinc-600">{users.length} users shown</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or username…"
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 text-sm"
          />
        </div>
        <select
          value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="text-sm bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-400 focus:outline-none focus:border-zinc-600"
        >
          <option value="">All Roles</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="ADMIN">Admin</option>
          <option value="MODERATOR">Moderator</option>
          <option value="CREATOR">Creator</option>
          <option value="USER">User</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 skeleton rounded-lg" />)}</div>
      ) : (
        <div className="bg-zinc-950 rounded-xl border border-zinc-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800/60">
                  {["User", "Role", "Stats", "Status", "Joined", "Actions"].map(h => (
                    <th key={h} className={`text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-3 ${["Stats","Joined"].includes(h) ? "hidden md:table-cell" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-zinc-900/50 transition-colors group">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 text-xs font-bold overflow-hidden shrink-0">
                          {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(u.displayName)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-medium text-zinc-200 text-sm">{u.displayName}</span>
                            {u.isVerified && <CheckCircle className="w-3 h-3 text-blue-400" />}
                          </div>
                          <p className="text-[11px] text-zinc-600">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm tracking-wide ${getRoleColor(u.role)}`}>{u.role.replace("_"," ")}</span>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div className="text-[11px] text-zinc-600 space-y-0.5">
                        <p className="flex items-center gap-1"><Film className="w-3 h-3" />{u._count.videos} videos</p>
                        <p className="flex items-center gap-1"><Users className="w-3 h-3" />{formatSubscribers(u._count.subscribers)} subs</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm ${
                        u.isBanned  ? "bg-red-900/40 text-red-400 border border-red-800/40" :
                        u.isActive  ? "bg-emerald-900/30 text-emerald-500 border border-emerald-800/30" :
                                      "bg-zinc-800 text-zinc-500 border border-zinc-700"
                      }`}>
                        {u.isBanned ? "Banned" : u.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <span className="text-[11px] text-zinc-600">{timeAgo(u.createdAt)}</span>
                    </td>
                    <td className="p-3">
                      <div className="relative flex items-center gap-1">
                        <Link href={`/channel/${u.username}`} title="View profile"
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => setOpenMenu(openMenu === u.id ? null : u.id)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                        {openMenu === u.id && (
                          <div className="absolute right-0 top-8 w-52 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-50 py-1 overflow-hidden">
                            <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 py-1.5">Account</p>
                            {!u.isVerified && (
                              <button onClick={() => handleAction(u.id, "verify")}
                                className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2">
                                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Grant Verification
                              </button>
                            )}
                            {u.isVerified && (
                              <button onClick={() => handleAction(u.id, "unverify")}
                                className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2">
                                <ShieldOff className="w-3.5 h-3.5 text-zinc-400" /> Remove Verification
                              </button>
                            )}
                            {!isSelf(u.id) && !u.isBanned && (
                              <button onClick={() => {
                                const reason = prompt("Ban reason:");
                                if (reason !== null) handleAction(u.id, "ban", { reason });
                              }} className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-red-400 flex items-center gap-2">
                                <UserX className="w-3.5 h-3.5" /> Ban User
                              </button>
                            )}
                            {u.isBanned && !isSelf(u.id) && (
                              <button onClick={() => handleAction(u.id, "unban")}
                                className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-emerald-400 flex items-center gap-2">
                                <UserCheck className="w-3.5 h-3.5" /> Unban User
                              </button>
                            )}
                            {!isSelf(u.id) && (
                              <button onClick={() => {
                                const pwd = prompt("New password (min 8 chars):");
                                if (pwd && pwd.length >= 8) handleAction(u.id, "reset_password", { password: pwd });
                                else if (pwd) toast.error("Password too short");
                              }} className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2">
                                <KeyRound className="w-3.5 h-3.5 text-yellow-400" /> Reset Password
                              </button>
                            )}
                            <button onClick={() => handleAction(u.id, "force_logout")}
                              className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2">
                              <LogOut className="w-3.5 h-3.5 text-orange-400" /> Force Logout
                            </button>
                            {!isSelf(u.id) && u.role !== "SUPER_ADMIN" && (
                              <>
                                <div className="border-t border-zinc-800/60 my-1" />
                                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 py-1.5">Role</p>
                                {["USER","CREATOR","MODERATOR","ADMIN"].map(r => (
                                  <button key={r} onClick={() => handleAction(u.id, "set_role", { role: r })}
                                    className={`w-full text-left text-sm px-3 py-1.5 hover:bg-zinc-800 flex items-center gap-2 ${u.role === r ? "text-zinc-200 font-semibold" : "text-zinc-500"}`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0" />
                                    {r}
                                  </button>
                                ))}
                                <div className="border-t border-zinc-800/60 my-1" />
                                <button onClick={() => { if (confirm(`Delete @${u.username}? This cannot be undone.`)) handleAction(u.id, "delete"); }}
                                  className="w-full text-left text-sm px-3 py-2 hover:bg-red-900/30 text-red-400 flex items-center gap-2">
                                  <Trash2 className="w-3.5 h-3.5" /> Delete Account
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
