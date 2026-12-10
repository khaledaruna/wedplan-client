
export interface Service {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
  createdAt: string;
}

interface ServicesResponse {
  success: boolean;
  message: string;
  data: Service[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getServices = async (): Promise<Service[]> => {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/services`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch wedding services.");
  }

  const result: ServicesResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to retrieve services.");
  }

  return result.data;
};
