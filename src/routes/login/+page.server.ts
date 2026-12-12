import type { Actions } from "./$types";
import { sessionDecoder } from "$lib/auth";
import { fail } from "@sveltejs/kit";
import { isOk } from "$lib/functional";
import { Request } from "$lib/api";
import { PUBLIC_ENV, PUBLIC_COOKIEDOMAIN } from "$env/static/public";
import { parse } from "cookie";

export const actions: Actions = {
  default: async (event) => {
    const formData = await event.request.formData();
    const formObject = Object.fromEntries(formData.entries());

    const loginRequest = new Request(sessionDecoder);
    const result = await loginRequest.post("api/login", formObject);
    if (!isOk(result)) {
      let error = "Unhandled error. Please notify the administration or try again later.";
      if (result.message.includes("Unauthorized")) {
        error = "Wrong username or password. Please try again.";
      } else if (result.message.includes("Failed to fetch")) {
        error = "Couldn't connect to server. Please notify the administration or try again later.";
      } else if (result.message.includes("500")) {
        error = "Server error. Please notify the administration or try again later.";
      }
      return fail(400, { error });
    }

    const refreshCookie = loginRequest.getSetCookies().find((c) => c.startsWith("refresh="));
    const refreshValue = refreshCookie && parse(refreshCookie).refresh;
    if (refreshValue) {
      event.cookies.set("refresh", refreshValue, {
        sameSite: "strict",
        secure: PUBLIC_ENV == "prod",
        domain: PUBLIC_COOKIEDOMAIN,
        path: "/",
      });
    }

    return { user: result.data.user, accessToken: result.data.accessToken };
    // success causes sveltekit to run invalidateAll() which causes +layout.server.ts to re-run
    // when it does, it will see the refresh cookie and initialize a session. the login page load
    // function will see this session and redirect the user to their dashboard
  },
};
