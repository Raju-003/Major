import React from 'react';
import Card from '../components/ui/Card';
import { ServerIcon, DatabaseIcon, CheckCircleIcon, TrendingUpIcon, AlertTriangleIcon } from '../components/icons/IconComponents';

const OptimizationCard: React.FC<{ title: string; icon: React.ReactElement; children: React.ReactNode }> = ({ title, icon, children }) => (
  <Card title={title} icon={icon}>
    <div className="space-y-4 text-gray-700">{children}</div>
  </Card>
);

const OptimizationStep: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <h4 className="font-semibold text-gray-900 text-md mb-2">{title}</h4>
    <div className="pl-4 border-l-2 border-gray-200 space-y-2 text-sm">{children}</div>
  </div>
);

const Optimizations: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-gray-900">AWS Cost Optimization Techniques</h2>
        <p className="text-gray-600">Apply these AWS-native cost optimization methods to reduce your cloud spending.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1 */}
        <div className="space-y-6">
          <OptimizationCard title="Compute Optimization" icon={<ServerIcon />}>
            <ul className="list-disc list-inside space-y-2 text-sm">
              <li>Use <strong>AWS Compute Optimizer</strong> to downsize underutilized EC2 instances.</li>
              <li>Switch an EC2 workload to a <strong>Spot Instance</strong> to measure significant savings.</li>
              <li>Implement an <strong>Auto Scaling Group</strong> for EC2 to handle demand spikes efficiently.</li>
              <li>Stop non-production EC2 instances at night/weekends using <strong>AWS Instance Scheduler</strong> or CloudWatch Scheduled Actions.</li>
            </ul>
          </OptimizationCard>
          
          <OptimizationCard title="Storage Optimization" icon={<DatabaseIcon />}>
             <ul className="list-disc list-inside space-y-2 text-sm">
              <li>Apply <strong>S3 Lifecycle Policies</strong> to move older objects to S3 Infrequent Access or Glacier.</li>
              <li>Enable <strong>S3 Intelligent-Tiering</strong> for automatic cost optimization based on access patterns.</li>
              <li>Delete unused <strong>EBS volumes</strong> and old snapshots, potentially automated via AWS Systems Manager.</li>
            </ul>
          </OptimizationCard>

          <OptimizationCard title="Database & Networking" icon={<TrendingUpIcon />}>
            <OptimizationStep title="Database Optimization">
                <ul className="list-disc list-inside space-y-1">
                    <li>Change RDS instance to <strong>Aurora Serverless</strong> to pay per request for intermittent workloads.</li>
                    <li>Use <strong>RDS Auto Scaling</strong> for read replicas to match read traffic.</li>
                </ul>
            </OptimizationStep>
             <OptimizationStep title="Networking Optimization">
                <ul className="list-disc list-inside space-y-1">
                    <li>Replace NAT Gateway with <strong>VPC Endpoints (PrivateLink)</strong> for S3/DynamoDB to reduce data transfer costs.</li>
                    <li>Enable <strong>CloudFront CDN</strong> for content delivery instead of direct S3 access to lower egress costs.</li>
                </ul>
            </OptimizationStep>
          </OptimizationCard>
        </div>

        {/* Column 2 */}
        <div className="space-y-6">
          <OptimizationCard title="Monitoring & Governance" icon={<CheckCircleIcon />}>
            <ul className="list-disc list-inside space-y-2 text-sm">
              <li>Set up <strong>AWS Budgets</strong> with email or SNS alerts to proactively monitor spending.</li>
              <li>Use <strong>AWS Trusted Advisor</strong> to identify unused load balancers, idle resources, and other opportunities.</li>
              <li><strong>Tag all resources</strong> with cost-center labels (e.g., "Project=CostOptimization") for clear financial reporting.</li>
            </ul>
          </OptimizationCard>

          <OptimizationCard title="Hands-On Recommendations" icon={<AlertTriangleIcon />}>
            <OptimizationStep title="Rightsizing EC2">
              <p>Analyze CPU/Memory usage via CloudWatch Metrics. If an instance is underutilized, downgrade its size (e.g., from t2.micro to t2.nano). Use AWS Trusted Advisor for recommendations.</p>
            </OptimizationStep>
             <OptimizationStep title="Auto Start/Stop Scheduling">
              <p>Implement AWS Instance Scheduler or a Boto3 script to stop instances during idle hours (e.g., 10 PM to 9 AM).</p>
            </OptimizationStep>
             <OptimizationStep title="EBS & Elastic IP Optimization">
               <ul className="list-disc list-inside space-y-1">
                  <li>Delete unused snapshots/volumes.</li>
                  <li>Convert EBS volumes from gp2 to <strong>gp3</strong>, which are often cheaper and more performant.</li>
                  <li>Release unused Elastic IPs, as they incur costs when not attached to a running instance.</li>
                </ul>
            </OptimizationStep>
          </OptimizationCard>
        </div>
      </div>
    </div>
  );
};

export default Optimizations;