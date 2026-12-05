import Link from "next/link";
import { connection } from "next/server";
import Avatar from "../components/avatar";
import { getUsers } from "../services/users";

export default async function Users() {
  await connection();
  const users = await getUsers();

  return (
    <main className="mx-auto w-full max-w-[900px] px-5 pt-8 pb-16 md:pt-12">
      <h1 className="mb-4 font-serif text-4xl md:mb-6 md:text-5xl">People</h1>
      <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
        {users.map((user) => (
          <li key={user.id} className="border-t border-[#dedbd2] first:border-t-0 md:nth-2:border-t-0">
            <Link
              href={`/users/${user.id}`}
              className="flex h-full items-center gap-3 px-2 py-3 hover:bg-[#f1f2ea] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#344b3d]"
            >
              <Avatar
                src={user.avatarUrl}
                name={user.name}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e7ebdf] text-xs font-semibold text-[#344b3d]"
              />
              <span className="min-w-0 wrap-anywhere">
                <span className="block text-sm font-semibold">{user.name}</span>
                <span className="block text-xs text-[#69665e]">@{user.username}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
