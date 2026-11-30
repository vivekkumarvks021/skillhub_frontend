import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminUsers } from "@/hooks/useAdminUsers";

export default function AdminUsersPage() {
  const [params, setParams] = useSearchParams();

  const search = params.get("search") ?? "";
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const { data, isPending, isError, refetch } = useAdminUsers({ page, search });

  function updateList(nextSearch, nextPage = 1) {
    const next = new URLSearchParams();
    if (nextSearch) next.set("search", nextSearch);
    if (nextPage > 1) next.set("page", String(nextPage));
    setParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    updateList(form.get("search").trim());
  }

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-semibold">Users</h1>

      <form
        key={search}
        role="search"
        onSubmit={handleSearch}
        className="flex max-w-lg gap-2"
      >
        <Input
          name="search"
          aria-label="Search users by name or email"
          placeholder="Search by name or email"
          defaultValue={search}
          maxLength={100}
        />
        <Button type="submit">Search</Button>
        {search && (
          <Button
            type="button"
            variant="outline"
            onClick={() => updateList("")}
          >
            Clear
          </Button>
        )}
      </form>

      {isPending && <p role="status">Loading users…</p>}

      {isError && (
        <div role="alert" className="space-y-2">
          <p>Unable to load users.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      {data && !isError && (
        <>
          {data.users.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">SkillHub users</caption>
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Email
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Role
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => (
                    <tr key={user.id} className="border-t">
                      <td className="px-4 py-3">{user.name}</td>
                      <td className="px-4 py-3">{user.email}</td>
                      <td className="px-4 py-3 capitalize">{user.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>{page > 1 ? "No users on this page." : "No users found."}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <p className="mr-auto text-sm text-slate-600">
              {data.pagination.total} users
              {data.pagination.totalPages > 0 &&
              page <= data.pagination.totalPages
                ? ` · Page ${page} of ${data.pagination.totalPages}`
                : ""}
            </p>

            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() =>
                updateList(
                  search,
                  Math.max(1, Math.min(page - 1, data.pagination.totalPages)),
                )
              }
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page >= data.pagination.totalPages}
              onClick={() => updateList(search, page + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
