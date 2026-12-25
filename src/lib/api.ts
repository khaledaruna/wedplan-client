const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface Service {
  _id: string;
  vendorId?: string;
  vendor?: {
    name: string;
    image: string | null;
  };
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[] | string;
  status: string;
  isActive: boolean;
  createdAt?: string | { $date: string };
}

interface ServicesResponse {
  success: boolean;
  message: string;
  data: Service[];
}

interface ServiceResponse {
  success: boolean;
  message: string;
  data: Service;
}

// 1. Keep getServices exported for /services page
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

// 2. Export getServiceById for /services/[id] page
export const getServiceById = async (id: string): Promise<Service> => {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/services/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Wedding service not found.");
    }
    throw new Error("Failed to fetch service details.");
  }

  const result: ServiceResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to retrieve service.");
  }

  return result.data;
};