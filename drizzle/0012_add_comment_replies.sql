ALTER TABLE "comments" ADD COLUMN "parent_comment_id" integer;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_post_id_id_unique" UNIQUE("post_id","id");--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_on_same_post_fk" FOREIGN KEY ("post_id","parent_comment_id") REFERENCES "public"."comments"("post_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comments_post_parent_created_at_id_idx" ON "comments" USING btree ("post_id","parent_comment_id","created_at","id");--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_no_self_parent" CHECK ("comments"."parent_comment_id" <> "comments"."id");
