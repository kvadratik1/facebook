"use client";

import { useActionState, useId, useState } from "react";
import { createComment } from "../../../actions/comments";
import type { CommentWithAuthor } from "../../../services/comments";
import styles from "./comments.module.css";

export default function CommentForm({ postId, parentCommentId, onCommentPosted }: {
  postId: number;
  parentCommentId?: number;
  onCommentPosted: (comment: CommentWithAuthor) => void;
}) {
  const id = useId();
  const isReply = parentCommentId !== undefined;
  const [text, setText] = useState("");
  const [state, action, pending] = useActionState(
    async (previous: { error: string; success: boolean }, data: FormData) => {
      const result = await createComment(previous, data);
      if (result.success) {
        setText("");
        if (result.comment) onCommentPosted({
          ...result.comment,
          createdAt: new Date(result.comment.createdAt),
        });
      }
      return result;
    },
    { error: "", success: false },
  );

  return (
    <form action={action} className={styles.form} aria-busy={pending}>
      <input type="hidden" name="postId" value={postId} />
      {isReply && <input type="hidden" name="parentCommentId" value={parentCommentId} />}
      <label htmlFor={`${id}-text`}>{isReply ? "Write a reply" : "Add a comment"}</label>
      <textarea id={`${id}-text`} name="text" rows={3} required maxLength={1000}
        value={text} onChange={event => setText(event.target.value)} disabled={pending}
        placeholder={isReply ? undefined : "Join the conversation…"} aria-describedby={`${id}-count ${id}-status`} />
      <div className={styles.controls}>
        <span id={`${id}-count`}>{text.length}/1,000 characters</span>
        <button type="submit" disabled={pending || !text.trim()}>
          {pending ? "Posting…" : isReply ? "Post reply" : "Post comment"}
        </button>
      </div>
      <p id={`${id}-status`} role="status" className={state.error ? styles.error : styles.status}>
        {pending ? "" : state.error || (state.success ? (isReply ? "Reply posted." : "Comment posted.") : "")}
      </p>
    </form>
  );
}
