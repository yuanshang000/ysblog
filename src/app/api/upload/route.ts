import { put } from "@vercel/blob";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return apiError(
      "未配置 BLOB_READ_WRITE_TOKEN，请先在 Vercel 控制台创建 Blob Store，或直接填写图片 URL"
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return apiError("请选择要上传的图片");
  if (file.size > 8 * 1024 * 1024) return apiError("图片不能超过 8MB");
  if (!file.type.startsWith("image/")) return apiError("只支持图片文件");

  const safeName = file.name.replace(/[^\w.\-]+/g, "-");
  const blob = await put(`yuanshang/${Date.now()}-${safeName}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return apiSuccess({ url: blob.url });
}
