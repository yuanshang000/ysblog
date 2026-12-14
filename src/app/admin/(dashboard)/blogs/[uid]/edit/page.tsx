import BlogForm from "@/components/admin/BlogForm";

export const metadata = { title: "编辑文章" };

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ uid: string }>;
}) {
  const { uid } = await params;
  return <BlogForm uid={uid} />;
}
