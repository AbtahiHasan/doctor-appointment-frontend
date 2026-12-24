"use client";

import { useMutation } from "@tanstack/react-query";
import { API_URL, parseApiResponse } from "@/lib/api";
import { authFetch } from "@/lib/auth-fetch";

export interface InitiatePaymentResult {
  gateway_url: string;
  tran_id: string;
  payment_id: string;
}

export function useInitiatePayment() {
  return useMutation({
    mutationFn: async (appointmentId: string) =>
      parseApiResponse<InitiatePaymentResult>(
        await authFetch(`${API_URL}/payments/initiate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appointment_id: appointmentId }),
        }),
      ),
    onSuccess: (data) => {
      window.location.assign(data.gateway_url);
    },
  });
}
