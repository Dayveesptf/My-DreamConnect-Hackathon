import React from 'react';

export const ComingSoonPage = ({ title, description }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto p-8">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-2xl">🚧</span>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{title}</h1>
        <p className="text-xl text-gray-600 mb-8">{description}</p>
        
        <div className="space-y-4">
          <p className="text-gray-500">
            This feature is coming soon as we continue to build out RetailRadar!
          </p>
          
          <div className="flex gap-4 justify-center">
            <a 
              href="/analyzer"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Our Analyzer
            </a>
            <a 
              href="/"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-white transition-colors"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Specific page components
export const PricingPage = () => (
  <ComingSoonPage 
    title="Pricing Plans"
    description="Affordable plans for Nigerian businesses of all sizes"
  />
);

export const CaseStudiesPage = () => (
  <ComingSoonPage 
    title="Success Stories" 
    description="Real Nigerian businesses that succeeded with RetailRadar"
  />
);

export const ResourcesPage = () => (
  <ComingSoonPage 
    title="Resources & Guides"
    description="Expert insights and market intelligence for Nigerian retailers"
  />
);