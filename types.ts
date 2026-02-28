export interface DailyCost {
  date: string;
  cost: number;
}

export interface ServiceCost {
  name: string;
  value: number;
}

export interface ServiceUsageData {
  service: string;
  total_cost: number;
  total_usage: number;
}

export interface MonthlyCost {
  month: string;
  total_cost: number;
  currency: string;
}

export interface Ec2Instance {
  InstanceId: string;
  Type: string;
  State: string;
  LaunchTime: string;
  PublicIP: string;
}

export interface Ec2UsageSummary {
  total_running_instances: number;
  instance_type_distribution: { [key: string]: number };
}

export interface S3UsageSummary {
  total_buckets: number;
  total_storage_kb: number;
}

export interface CreditUsage {
  credits_used_usd: number;
  billable_cost_usd: number;
  covered_by_credits: boolean;
}

export interface FreeTierUsage {
  currency: string;
  total_credits_used: number;
  monthly_breakdown: { month: string; credits_used: number }[];
}

export interface BillingAlertResponse {
  message: string;
  threshold_usd: number;
  email: string;
}
