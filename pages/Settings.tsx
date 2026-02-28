import React from 'react';
import Card from '../components/ui/Card';

const Settings: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card title="AWS Integration">
        <div className="mb-4">
            <p className="text-gray-700 font-medium text-lg">Connecting Your AWS Account</p>
            <p className="text-gray-600 mt-2">
                This application connects to your AWS account using credentials provided on the backend server. To enable data fetching, you must configure a `.env` file in the `backend` directory of this project.
            </p>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-200">
            <p className="font-semibold text-gray-800">Instructions:</p>
            <ol className="list-decimal list-inside space-y-2 text-gray-600">
                <li>Locate the `backend` folder in your project directory.</li>
                <li>Create a new file named `.env` inside the `backend` folder.</li>
                <li>Open the `.env` file and add the following lines, replacing the placeholder values with your actual AWS credentials:</li>
            </ol>
            
            <div className="bg-gray-900 p-4 rounded-lg my-4 font-mono text-sm text-yellow-300 overflow-x-auto">
                <pre>
                    <code>
                        AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY_ID<br />
                        AWS_SECRET_ACCESS_KEY=YOUR_SECRET_ACCESS_KEY<br />
                        AWS_REGION=ap-south-1
                    </code>
                </pre>
            </div>

            <p className="text-gray-600">
                After creating and saving the `.env` file, you must restart the backend server for the changes to take effect. If the server is running, stop it (Ctrl+C in the terminal) and start it again with `python app.py`.
            </p>
        </div>
      </Card>
      
      <Card title="Account Settings">
        <form className="space-y-4">
          <div>
            <label htmlFor="name" className="text-sm font-medium text-gray-700 block mb-2">Full Name</label>
            <input type="text" id="name" defaultValue="Demo User" className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-primary focus:border-primary focus:outline-none shadow-sm" />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700 block mb-2">Email Address</label>
            <input type="email" id="email" defaultValue="user@example.com" readOnly className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-500 cursor-not-allowed" />
          </div>
          <div className="pt-2">
            <button type="submit" onClick={(e) => { e.preventDefault(); alert('Settings saved!'); }} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-blue-600 transition-colors shadow-sm">
              Save Changes
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Settings;