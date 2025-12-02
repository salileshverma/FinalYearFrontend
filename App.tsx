import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DetectForm from './components/DetectForm';
import PredictForm from './components/PredictForm';
import CreateAlertForm from './components/CreateAlertForm';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'detect':
        return <DetectForm />;
      case 'predict':
        return <PredictForm />;
      case 'create-alert':
        return <CreateAlertForm />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;