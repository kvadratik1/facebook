"use client";

import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import Avatar from "../../../components/avatar";
import type { CommentBatch, CommentWithAuthor } from "../../../services/comments";
import styles from "./comments.module.css";

type CommentBatchJson = Omit<CommentBatch, "comments"> & {
  comments: (Omit<CommentWithAuthor, "createdAt"> & { createdAt: string })[];
};

function uniqueComments(comments: CommentWithAuthor[]) {
  return [...new Map(comments.map(comment => [comment.id, comment])).values()];
}

async function fetchCommentBatch(postId: number, params: URLSearchParams): Promise<CommentBatch> {
  const response = await fetch(`/api/posts/${postId}/comments?${params}`);
  if (!response.ok) throw new Error("Could not load comments.");
  const batch: CommentBatchJson = await response.json();
  return {
    ...batch,
    comments: batch.comments.map(comment => ({ ...comment, createdAt: new Date(comment.createdAt) })),
  };
}

function CommentItem({ comment, children }: { comment: CommentWithAuthor; children?: ReactNode }) {
  return (
    <li className={styles.comment}>
      <Avatar src={comment.authorAvatarUrl} name={comment.author} className={styles.avatar} />
      <div className={styles.content}>
        <div className={styles.meta}>
          <Link href={`/users/${comment.userId}`}>{comment.author}</Link>
          <time dateTime={comment.createdAt.toISOString()}>
            {comment.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC
          </time>
        </div>
        <p className={styles.text}>{comment.text}</p>
        {children}
      </div>
    </li>
  );
}

function ReplyThread({ postId, parentCommentId }: { postId: number; parentCommentId: number }) {
  const [expanded, setExpanded] = useState(false);
  const [batch, setBatch] = useState<CommentBatch | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const inFlight = useRef(false);
  const threadId = `comment-replies-${parentCommentId}`;

  async function loadReplies(cursor?: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(false);

    try {
      const params = new URLSearchParams({ parentCommentId: String(parentCommentId) });
      if (cursor) params.set("cursor", cursor);
      const next = await fetchCommentBatch(postId, params);
      setBatch(current => ({
        comments: uniqueComments([...(current?.comments ?? []), ...next.comments]),
        nextCursor: next.nextCursor,
      }));
    } catch {
      setError(true);
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  function toggleReplies() {
    setExpanded(!expanded);
    if (!expanded && !batch) void loadReplies();
  }

  return (
    <div className={styles.replyThread}>
      <button className={styles.replyButton} type="button" aria-expanded={expanded}
        aria-controls={threadId} onClick={toggleReplies}>
        {expanded ? "Hide replies" : "View replies"}
      </button>
      <div id={threadId} hidden={!expanded}>
        {batch && (batch.comments.length > 0 ? (
          <ul className={styles.replyList} role="list">
            {batch.comments.map(reply => <CommentItem key={reply.id} comment={reply} />)}
          </ul>
        ) : <p className={styles.status}>No replies yet.</p>)}
        {loading && <p className={styles.status} role="status">Loading replies…</p>}
        {error && <p className={styles.error} role="alert">Could not load replies.</p>}
        {(error || batch?.nextCursor) && (
          <button className={styles.replyButton} type="button" disabled={loading}
            onClick={() => void loadReplies(batch?.nextCursor ?? undefined)}>
            {error ? "Retry loading replies" : "Load more replies"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function CommentList({ initialBatch, newComments, postId }: {
  initialBatch: CommentBatch;
  newComments: CommentWithAuthor[];
  postId: number;
}) {
  const [loadedComments, setComments] = useState(initialBatch.comments);
  const comments = uniqueComments([...newComments, ...loadedComments]);
  const [cursor, setCursor] = useState(initialBatch.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sentinel = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);

  const loadMore = useCallback(async () => {
    if (!cursor || inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      const batch = await fetchCommentBatch(postId, new URLSearchParams({ cursor }));
      setComments(current => uniqueComments([...current, ...batch.comments]));
      setCursor(batch.nextCursor);
      setError("");
    } catch {
      setError("Could not load more comments.");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [cursor, postId]);

  useEffect(() => {
    if (!sentinel.current || !cursor || error) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) void loadMore();
    }, { rootMargin: "200px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [cursor, error, loadMore]);

  return (
    <>
      {comments.length === 0 ? <p className={styles.empty}>No comments yet. Start the conversation.</p> : (
        <ul className={styles.list}>
          {comments.map(comment => (
            <CommentItem key={comment.id} comment={comment}>
              {comment.hasReplies && <ReplyThread postId={postId} parentCommentId={comment.id} />}
            </CommentItem>
          ))}
        </ul>
      )}
      {cursor && <div ref={sentinel} className={styles.sentinel} aria-hidden="true" />}
      {loading ? (
        <p className={styles.status} role="status">Loading more comments…</p>
      ) : error && <p className={styles.error} role="alert">{error}</p>}
      {error && (
        <button className={styles.retry} type="button" onClick={() => void loadMore()} disabled={loading}>
          Retry
        </button>
      )}
    </>
  );
}
