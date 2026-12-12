import { createClient } from "@aws-amplifygen3/backend-client-js";

// One client for the page: it handles sign-in and data, and sends the
// signed-in user's token with every query so the RLS policies apply.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- no generated DB types yet
let client: ReturnType<typeof createClient<any>> | undefined;

export function backend() {
  if (!client) {
    client = createClient(
      import.meta.env.AMPLIFY_BACKEND_URL,
      import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
    );
  }
  return client;
}
