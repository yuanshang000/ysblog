import { apiSuccess, apiError } from "@/lib/response";
import { getAboutAdmin } from "@/lib/queries";
import { getWebConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;

  if (action === "getContact") {
    return apiSuccess(await getWebConfig());
  }

  if (action === "getMe") {
    const admin = await getAboutAdmin();
    if (!admin) {
      return apiSuccess({
        uid: "about",
        nickName: "源殇",
        avatar: "/static/images/defaultAvatar.png",
        occupation: "热爱分享的程序员",
        summary: "一个热爱技术、喜欢记录与分享的开发者。",
        personResume: "",
        photoList: [],
      });
    }
    const { passWord, ...safe } = admin;
    return apiSuccess({
      ...safe,
      photoList: safe.avatar ? [safe.avatar] : [],
    });
  }

  return apiError("未知接口");
}
