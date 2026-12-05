import Avatar from "../components/avatar";
import Link from "next/link";
import LikeButton from "../components/like-button";
import PostPhoto from "../components/post-photo";
import { type PostWithLike as Post } from "../../db/schema";
import CreatePost from "./components/create-post";
import styles from "./stream.module.css";

function PostMedia({ type }: { type: NonNullable<Post["media"]> }) {
  const mediaStyle =
    type === "travel"
      ? styles.travel
      : type === "design"
      ? styles.design
      : styles.genericMedia;

  return (
    <div className={`${styles.media} ${mediaStyle}`} aria-hidden="true">
      <span>
        {type === "travel"
          ? "Coastline study"
          : type === "design"
          ? "Weekly prompt"
          : type}
      </span>
    </div>
  );
}

function FeedPost({ post }: { post: Post }) {
  return (
    <article className={styles.post}>
      <header className={styles.postHeader}>
        <Avatar src={post.authorAvatarUrl} name={post.author} className={styles.avatar} />
        <div>
          <h2>{post.author}</h2>
          <p>{post.time}</p>
        </div>
      </header>

      <p className={styles.postText}>{post.text}</p>
      <PostPhoto photoKey={post.photoKey} author={post.author} />
      {!post.photoKey && post.media && <PostMedia type={post.media} />}

      <footer className={styles.postFooter}>
        <LikeButton postId={post.id} likes={post.likes} author={post.author} likedByUser={post.likedByUser} />
        <Link className={styles.postLink} href={`/posts/${post.id}`}>
          Open post <span aria-hidden="true">→</span>
        </Link>
      </footer>
    </article>
  );
}

export default function Stream({ posts, feed, signedIn }: {
  posts: Post[];
  feed: "all" | "following";
  signedIn: boolean;
}) {
  const following = feed === "following";

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.intro}>
          <p className={styles.eyebrow}>Shared thoughts</p>
          <h1>{following ? "Your feed" : "What’s on your mind?"}</h1>
          <p>
            {following
              ? "Posts from people you follow."
              : "Write something down, or take a quiet look through recent posts."}
          </p>
        </section>

        {signedIn && (
          <nav className={styles.feedNav} aria-label="Stream feeds">
            <Link href="/stream" aria-current={!following ? "page" : undefined} scroll={false}>
              All posts
            </Link>
            <Link
              href="/stream?feed=following"
              aria-current={following ? "page" : undefined}
              prefetch={false}
              scroll={false}
            >
              Following
            </Link>
          </nav>
        )}

        {!following && <CreatePost />}

        <section className={styles.posts} aria-label="Recent posts">
          <div className={styles.sectionHeading}>
            <h2>Recent posts</h2>
            <span>{posts.length}</span>
          </div>
          {posts.map((post) => (
            <FeedPost post={post} key={post.id} />
          ))}
          {following && posts.length === 0 && (
            <div className={styles.emptyFeed}>
              <p>No posts from people you follow yet.</p>
              <Link href="/users" className={styles.postLink}>
                Browse People <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>Made for simple thoughts.</footer>
    </div>
  );
}
