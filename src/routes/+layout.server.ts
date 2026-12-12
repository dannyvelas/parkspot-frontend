import type { LayoutServerLoad } from "./$types";
import { parse } from "cookie";
import { isOk } from "$lib/functional";
import { sessionDecoder } from "$lib/auth";
import { Request } from "$lib/api";
import { PUBLIC_ENV, PUBLIC_COOKIEDOMAIN } from "$env/static/public";

export const load: LayoutServerLoad = async (loadInput) => {
  const cookies = parse(loadInput.request.headers.get("cookie") || "");
  if (!cookies.refresh) {
    return {};
  }

  const refreshRequest = new Request(sessionDecoder).setHeaders([["cookie", `refresh=${cookies.refresh}`]]);
  const sessionRes = await refreshRequest.post("api/refresh-tokens");
  if (!isOk(sessionRes)) {
    return {};
  }

  const refreshCookie = refreshRequest.getSetCookies().find((c) => c.startsWith("refresh="));
  const refreshValue = refreshCookie && parse(refreshCookie).refresh;
  if (refreshValue) {
    loadInput.cookies.set("refresh", refreshValue, {
      sameSite: "strict",
      secure: PUBLIC_ENV == "prod",
      domain: PUBLIC_COOKIEDOMAIN,
      path: "/",
    });
  }

  return {
    session: {
      accessToken: sessionRes.data.accessToken,
      user: sessionRes.data.user,
    },
  };
};
