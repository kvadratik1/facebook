import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../services/session";
import Stream from "./stream";
import { getPosts } from "../services/posts";

export const metadata: Metadata = {
  title: "Recent posts",
  description: "Write and read posts in a simple shared space.",
};

export default async function StreamPage({ searchParams }: PageProps<"/stream">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const feed = params.feed === "following" ? "following" : "all";
  if (feed === "following" && !user) redirect("/stream");

  const posts = await getPosts(user?.id, feed);
  return <Stream posts={posts} feed={feed} signedIn={Boolean(user)} />;
}
