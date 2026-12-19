"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PostStatus, PostType } from "@repo/db";
import { Copy, Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deletePostAction,
  duplicatePostAction,
  togglePublishPostAction,
} from "@/app/(admin)/admin/actions/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface AdminPostRow {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  type: PostType;
  publishedAt: string | null;
  updatedAt: string;
  categoryName: string;
}

interface PostsTableProps {
  posts: AdminPostRow[];
}

export function PostsTable({ posts }: PostsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AdminPostRow | null>(null);

  function handleDuplicate(id: string): void {
    startTransition(async () => {
      const res = await duplicatePostAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to duplicate post.");
        return;
      }
      toast.success("Post duplicated as draft.");
      router.refresh();
    });
  }

  function handleTogglePublish(id: string): void {
    startTransition(async () => {
      const res = await togglePublishPostAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to update status.");
        return;
      }
      toast.success(
        res.data?.status === PostStatus.PUBLISHED
          ? "Post published."
          : "Post moved to drafts."
      );
      router.refresh();
    });
  }

  function confirmDelete(): void {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    startTransition(async () => {
      const res = await deletePostAction(targetId);
      setDeleteTarget(null);
      if (!res.success) {
        toast.error(res.error || "Failed to delete post.");
        return;
      }
      toast.success("Post deleted.");
      router.refresh();
    });
  }

  return (
    <>
      <div className="rounded-md border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-[70px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No posts match your filters.
                </TableCell>
              </TableRow>
            ) : (
              posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="hover:underline"
                    >
                      {post.title}
                    </Link>
                  </TableCell>
                  <TableCell>{post.categoryName}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {post.type.replace("_", " ")}
                  </TableCell>
                  <TableCell>
                    {post.status === PostStatus.PUBLISHED &&
                    post.publishedAt &&
                    new Date(post.publishedAt) > new Date() ? (
                      <Badge variant="outline">Scheduled</Badge>
                    ) : (
                      <Badge
                        variant={
                          post.status === PostStatus.PUBLISHED
                            ? "default"
                            : "secondary"
                        }
                      >
                        {post.status}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(post.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isPending}
                          aria-label={`Actions for ${post.title}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/posts/${post.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/preview/${post.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleTogglePublish(post.id)}>
                          {post.status === PostStatus.PUBLISHED
                            ? "Unpublish"
                            : "Publish"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(post.id)}>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeleteTarget(post)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete post?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{deleteTarget?.title}&rdquo;.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
