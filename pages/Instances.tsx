import React, { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import Table, { Column } from '../components/ui/Table';
import { getEc2Instances } from '../services/awsCostService';
import { Ec2Instance } from '../types';
import { ServerIcon } from '../components/icons/IconComponents';

const Instances: React.FC = () => {
  const [instances, setInstances] = useState<Ec2Instance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInstances = async () => {
      try {
        setLoading(true);
        const data = await getEc2Instances();
        setInstances(data);
      } catch (err: any) {
        console.error("Failed to fetch instances", err);
        setError(err.message || 'Failed to fetch instances');
      } finally {
        setLoading(false);
      }
    };
    fetchInstances();
  }, []);

  const columns: Column<Ec2Instance>[] = [
    { header: 'Instance ID', accessor: 'InstanceId' },
    { header: 'Type', accessor: 'Type' },
    {
      header: 'State',
      accessor: 'State',
      render: (item) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
          item.State === 'running' ? 'bg-green-100 text-green-800' : 
          item.State === 'stopped' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {item.State}
        </span>
      )
    },
    { header: 'Launch Time', accessor: 'LaunchTime' },
    { header: 'Public IP', accessor: 'PublicIP' },
  ];

  if (loading) {
    return <div className="flex justify-center p-8 text-gray-500">Loading instances...</div>;
  }

  return (
    <div className="space-y-6">
      <Card title="EC2 Instances" icon={<ServerIcon />}>
        {error ? (
             <div className="text-red-500 p-4 bg-red-50 rounded border border-red-200">
                 Error: {error}
             </div>
        ) : (
             <Table columns={columns} data={instances} />
        )}
      </Card>
    </div>
  );
};

export default Instances;