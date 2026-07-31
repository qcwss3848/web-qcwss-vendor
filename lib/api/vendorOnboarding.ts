import { api } from "./client";

export interface AcceptVendorInviteResponse {
  status: "success";
  message: string;
  vendor_registration_token: string;
  vendor_name: string;
  email: string;
}

export function acceptVendorInvite(token: string) {
  return api.post<AcceptVendorInviteResponse>(
    "/vendor/accept-invite",
    { token },
    { timeoutMs: 15_000 }
  );
}
