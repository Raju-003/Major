import { DailyCost, ServiceCost, MonthlyCost, Ec2Instance, Ec2UsageSummary, S3UsageSummary, CreditUsage, FreeTierUsage, ServiceUsageData, BillingAlertResponse } from '../types';

// ============================================================================
// API SERVICE
// This service communicates with the Flask backend to fetch real AWS data.
// ============================================================================

const API_BASE_URL = 'http://127.0.0.1:5000';

// --- Helper for handling API responses ---
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text();
    try {
        const errorJson = JSON.parse(errorText);
        throw new Error(errorJson.error || errorJson.message || 'An API error occurred');
    } catch {
        throw new Error(errorText || 'An unknown API error occurred');
    }
  }
  return response.json();
}

// --- Monthly Cost Data ---
export const getMonthlyCost = async (): Promise<MonthlyCost> => {
    const response = await fetch(`${API_BASE_URL}/cost/monthly`);
    return handleResponse<MonthlyCost>(response);
};

// --- Daily Cost Data (Last 7 days) ---
export const getWeeklyCost = async (): Promise<DailyCost[]> => {
  const response = await fetch(`${API_BASE_URL}/cost/weekly`);
  const data = await handleResponse<{ weekly_cost: DailyCost[] }>(response);
  return data.weekly_cost;
};

// --- Cost by Service ---
export const getCostByService = async (): Promise<ServiceCost[]> => {
  const response = await fetch(`${API_BASE_URL}/cost/by-service`);
  const data = await handleResponse<{ service_costs: {service: string, cost: number}[] }>(response);
  return data.service_costs.map(s => ({ name: s.service, value: s.cost }));
};

// --- Cost and Usage by Service ---
export const getServiceUsageData = async (): Promise<ServiceUsageData[]> => {
    const response = await fetch(`${API_BASE_URL}/cost/by-service`);
    const data = await handleResponse<{ service_costs: any[] }>(response);
    // FIX: Unpack the nested 'service_costs' array and map fields to match frontend types.
    return data.service_costs.map(s => ({
        service: s.service,
        total_cost: s.cost_usd,
        total_usage: s.usage_kb ?? s.usage ?? 0
    }));
};

// --- EC2 Instance Usage ---
export const getEc2Instances = async (): Promise<Ec2Instance[]> => {
    const response = await fetch(`${API_BASE_URL}/ec2/usage`);
    const data = await handleResponse<{ instances: Ec2Instance[] }>(response);
    return data.instances;
};

// --- EC2 Usage Summary ---
export const getEc2UsageSummary = async (): Promise<Ec2UsageSummary> => {
    const response = await fetch(`${API_BASE_URL}/usage/ec2`);
    return handleResponse<Ec2UsageSummary>(response);
};

// --- S3 Usage Summary ---
export const getS3UsageSummary = async (): Promise<S3UsageSummary> => {
    const response = await fetch(`${API_BASE_URL}/usage/s3`);
    return handleResponse<S3UsageSummary>(response);
};

// --- AWS Credit Usage ---
export const getCreditUsage = async (): Promise<CreditUsage> => {
    const response = await fetch(`${API_BASE_URL}/credits/usage`);
    return handleResponse<CreditUsage>(response);
};

// --- Free Tier Usage ---
export const getFreeTierUsage = async (): Promise<FreeTierUsage> => {
    const response = await fetch(`${API_BASE_URL}/usage/free-tier`);
    return handleResponse<FreeTierUsage>(response);
};

// --- Create Billing Alert ---
export const createBillingAlert = async (threshold: number, email: string): Promise<BillingAlertResponse> => {
    const response = await fetch(`${API_BASE_URL}/billing/alert`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ threshold, email }),
    });
    return handleResponse<BillingAlertResponse>(response);
};
