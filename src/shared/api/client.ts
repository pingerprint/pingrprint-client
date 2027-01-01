import ky, { type KyInstance } from "ky";

let apiClient: KyInstance | undefined;

export const getApiClient = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL을 설정해 주세요.");
  }

  apiClient ??= ky.create({
    prefix: baseUrl,
    retry: 0,
  });

  return apiClient;
};
