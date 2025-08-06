import React from 'react';

const DashboardPage: React.FC = () => {
  return (
    <div className="container-padding section-spacing">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-800 mb-8">Dashboard</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Recent Consultations</h3>
            <p className="text-neutral-600">Your consultation history will appear here...</p>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Messages</h3>
            <p className="text-neutral-600">Recent messages from lawyers...</p>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-neutral-800 mb-2">Quick Actions</h3>
            <p className="text-neutral-600">Start a new consultation or find lawyers...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;