import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search } from "lucide-react";
import { fetchAllUsersThunk } from "../../redux/user/userThunk";

const UserLists = ({ user, selectedUser, onSelectUser }) => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");

  const { users = [], loading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(fetchAllUsersThunk());
  }, [dispatch]);

  const otherUsers = users.filter(
    (item) =>
      String(item._id) !== String(user?._id || user?.id) &&
      item.role !== "admin",
  );
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredUsers = otherUsers.filter(
    (item) =>
      item.username?.toLowerCase().includes(normalizedSearch) ||
      item.email?.toLowerCase().includes(normalizedSearch),
  );

  return (
    <aside className="flex min-h-0 flex-col border-r border-slate-100 bg-white">
      <header className="border-b border-slate-100 px-5 py-5">
        <h2 className="text-xl font-bold text-slate-900">Messages</h2>

        <p className="mt-1 text-sm text-slate-500">
          Welcome, {user?.username || "User"}
        </p>
      </header>

      <div className="border-b border-slate-100 px-5 py-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          All users
        </h3>
      </div>

      <div className="px-3 py-3">
        <label className="relative block">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search users"
            aria-label="Search users"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-green-400 focus:bg-white focus:ring-4 focus:ring-green-50"
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {loading && (
          <p className="p-4 text-sm text-slate-500">Loading users...</p>
        )}

        {!loading && filteredUsers.length === 0 && (
          <p className="p-4 text-sm text-slate-500">
            {normalizedSearch
              ? "No users match your search."
              : "No other users available."}
          </p>
        )}

        {filteredUsers.map((item) => {
          const isSelected = String(selectedUser?._id) === String(item._id);

          return (
            <button
              key={item._id}
              type="button"
              onClick={() => onSelectUser(item)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                isSelected
                  ? "bg-green-50 ring-1 ring-green-100"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-lg font-bold text-white">
                {item.username?.charAt(0).toUpperCase() || "U"}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-slate-900">
                  {item.username}
                </h3>

                <p className="truncate text-xs text-slate-500">{item.email}</p>
              </div>

              {isSelected && (
                <span className="size-2 rounded-full bg-green-500" />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default UserLists;
