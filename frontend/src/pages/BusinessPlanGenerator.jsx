import React, { useState } from 'react';
import logo from '../assets/logo.svg'
import logoutImg from "../assets/logout.svg"

const BusinessPlanGenerator = ({user, onLogout}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = (e) => {
    e.preventDefault();
    if (onLogout) {
        onLogout();
    }
  }

  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    // Step 1
    businessName: '',
    businessConcept: '',
    location: '',
    fundingAmount: '',
    uniqueSellingPoint: '',
    
    // Step 2
    legalStructure: '',
    cacStatus: '',
    missionStatement: '',
    visionStatement: '',
    businessObjectives: '',
    
    // Step 3
    productDescription: '',
    pricingStrategy: '',
    uniqueSellingProposition: '',
    futureExpansionPlans: '',
    additionalInfoStep3: '',
    
    // Step 4
    targetCustomerDescription: '',
    localCompetitors: '',
    marketSizeEstimate: '',
    marketingChannels: '',
    additionalInfoStep4: '',
    
    // Step 5
    startupCosts: {
      rent: '',
      equipment: '',
      renovation: '',
      licenses: '',
      initialInventory: ''
    },
    monthlyExpenses: {
      rent: '',
      staff: '',
      utilities: '',
      inventory: '',
      marketing: ''
    },
    revenueProjections: {
      months1to3: '',
      months4to6: '',
      months7to12: ''
    },
    fundingStrategy: {
      personalSavings: '',
      loan: '',
      repaymentPlan: ''
    }
  });

  const handleInputChange = (section, field, value) => {
    if (section.includes('.')) {
      const [mainSection, subSection] = section.split('.');
      setFormData(prev => ({
        ...prev,
        [mainSection]: {
          ...prev[mainSection],
          [subSection]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [section]: value
      }));
    }
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 5));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const generateBusinessPlan = async () => {
    setIsGenerating(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.businessName || !formData.businessConcept) {
        setError('Business name and concept are required');
        setIsGenerating(false);
        return;
      }

      const response = await fetch('/api/business-plan/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate business plan');
      }

      // Convert response to blob and trigger download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${formData.businessName.replace(/\s+/g, '_')}_Business_Plan.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      console.error('Error generating business plan:', err);
      setError(err.message || 'Failed to generate business plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };


  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-blue-900 font-medium mb-2">Business Name</label>
        <input
          type="text"
          value={formData.businessName}
          onChange={(e) => handleInputChange('businessName', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your business name"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Business Concept</label>
        <input
          type="text"
          value={formData.businessConcept}
          onChange={(e) => handleInputChange('businessConcept', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="What is your business about?"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Location</label>
        <input
          type="text"
          value={formData.location}
          onChange={(e) => handleInputChange('location', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter target location"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Funding Amount</label>
        <input
          type="text"
          value={formData.fundingAmount}
          onChange={(e) => handleInputChange('fundingAmount', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g NGN 2,500,000"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Unique Selling Point</label>
        <textarea
          value={formData.uniqueSellingPoint}
          onChange={(e) => handleInputChange('uniqueSellingPoint', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
          placeholder="What makes your business special?"
          rows="3"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-blue-900 font-medium mb-2">Legal Structure</label>
        <select
          value={formData.legalStructure}
          onChange={(e) => handleInputChange('legalStructure', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select legal structure</option>
          <option value="sole-proprietorship">Sole Proprietorship</option>
          <option value="partnership">Partnership</option>
          <option value="llc">LLC</option>
        </select>
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">CAC Registration Status</label>
        <select
          value={formData.cacStatus}
          onChange={(e) => handleInputChange('cacStatus', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select status</option>
          <option value="registered">Registered</option>
          <option value="in-progress">In Progress</option>
          <option value="not-registered">Not Registered</option>
        </select>
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Mission Statement</label>
        <textarea
          value={formData.missionStatement}
          onChange={(e) => handleInputChange('missionStatement', '', e.target.value)}
          className="w-full px-4 border border-gray-300 py-3 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your mission statement"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Vision Statement</label>
        <textarea
          value={formData.visionStatement}
          onChange={(e) => handleInputChange('visionStatement', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your vision statement"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Business Objectives</label>
        <textarea
          value={formData.businessObjectives}
          onChange={(e) => handleInputChange('businessObjectives', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your business objectives"
          rows="4"
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-blue-900 font-medium mb-2">Detailed Description</label>
        <textarea
          value={formData.productDescription}
          onChange={(e) => handleInputChange('productDescription', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Explain the product or service being offered"
          rows="4"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Pricing Strategy</label>
        <textarea
          value={formData.pricingStrategy}
          onChange={(e) => handleInputChange('pricingStrategy', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Explain your pricing strategy"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Unique Selling Proposition</label>
        <textarea
          value={formData.uniqueSellingProposition}
          onChange={(e) => handleInputChange('uniqueSellingProposition', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="What makes your business unique?"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Future Expansion Plans</label>
        <textarea
          value={formData.futureExpansionPlans}
          onChange={(e) => handleInputChange('futureExpansionPlans', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Describe your future expansion plans"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Additional Information</label>
        <textarea
          value={formData.additionalInfoStep3}
          onChange={(e) => handleInputChange('additionalInfoStep3', '', e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Any additional information"
          rows="2"
        />
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-blue-900 font-medium mb-2">Target Customer Description</label>
        <textarea
          value={formData.targetCustomerDescription}
          onChange={(e) => handleInputChange('targetCustomerDescription', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Age, Customer Income, Location, behavior"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Local Competitors</label>
        <textarea
          value={formData.localCompetitors}
          onChange={(e) => handleInputChange('localCompetitors', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your competitors"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Market Size Estimate</label>
        <textarea
          value={formData.marketSizeEstimate}
          onChange={(e) => handleInputChange('marketSizeEstimate', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Estimate your market size"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Marketing Channels</label>
        <textarea
          value={formData.marketingChannels}
          onChange={(e) => handleInputChange('marketingChannels', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Describe your marketing channels"
          rows="3"
        />
      </div>
      
      <div>
        <label className="block text-blue-900 font-medium mb-2">Additional Information</label>
        <textarea
          value={formData.additionalInfoStep4}
          onChange={(e) => handleInputChange('additionalInfoStep4', '', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Any additional information"
          rows="2"
        />
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-8">
      {/* Startup Costs */}
      <div>
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Startup Costs</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-blue-900 font-medium mb-2">Rent & Location</label>
            <input
              type="text"
              value={formData.startupCosts.rent}
              onChange={(e) => handleInputChange('startupCosts', 'rent', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 500,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Equipment & Tools</label>
            <input
              type="text"
              value={formData.startupCosts.equipment}
              onChange={(e) => handleInputChange('startupCosts', 'equipment', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 300,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Renovation & Setup</label>
            <input
              type="text"
              value={formData.startupCosts.renovation}
              onChange={(e) => handleInputChange('startupCosts', 'renovation', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 200,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Licenses & Permits</label>
            <input
              type="text"
              value={formData.startupCosts.licenses}
              onChange={(e) => handleInputChange('startupCosts', 'licenses', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 50,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Initial Inventory</label>
            <input
              type="text"
              value={formData.startupCosts.initialInventory}
              onChange={(e) => handleInputChange('startupCosts', 'initialInventory', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 1,000,000"
            />
          </div>
        </div>
      </div>

      {/* Monthly Expenses */}
      <div>
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Monthly Expenses</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-blue-900 font-medium mb-2">Monthly Rent</label>
            <input
              type="text"
              value={formData.monthlyExpenses.rent}
              onChange={(e) => handleInputChange('monthlyExpenses', 'rent', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 100,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Staff Salaries</label>
            <input
              type="text"
              value={formData.monthlyExpenses.staff}
              onChange={(e) => handleInputChange('monthlyExpenses', 'staff', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 150,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Utilities</label>
            <input
              type="text"
              value={formData.monthlyExpenses.utilities}
              onChange={(e) => handleInputChange('monthlyExpenses', 'utilities', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 30,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Inventory Restocking</label>
            <input
              type="text"
              value={formData.monthlyExpenses.inventory}
              onChange={(e) => handleInputChange('monthlyExpenses', 'inventory', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 200,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Marketing</label>
            <input
              type="text"
              value={formData.monthlyExpenses.marketing}
              onChange={(e) => handleInputChange('monthlyExpenses', 'marketing', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 50,000"
            />
          </div>
        </div>
      </div>

      {/* Revenue Projections */}
      <div>
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Revenue Projections</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-blue-900 font-medium mb-2">Months 1-3 Revenue</label>
            <input
              type="text"
              value={formData.revenueProjections.months1to3}
              onChange={(e) => handleInputChange('revenueProjections', 'months1to3', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 500,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Months 4-6 Revenue</label>
            <input
              type="text"
              value={formData.revenueProjections.months4to6}
              onChange={(e) => handleInputChange('revenueProjections', 'months4to6', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 800,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Months 7-12 Revenue</label>
            <input
              type="text"
              value={formData.revenueProjections.months7to12}
              onChange={(e) => handleInputChange('revenueProjections', 'months7to12', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 1,200,000"
            />
          </div>
        </div>
      </div>

      {/* Funding Strategy */}
      <div>
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Funding Strategy</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-blue-900 font-medium mb-2">Personal Savings</label>
            <input
              type="text"
              value={formData.fundingStrategy.personalSavings}
              onChange={(e) => handleInputChange('fundingStrategy', 'personalSavings', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 500,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Loan Amount</label>
            <input
              type="text"
              value={formData.fundingStrategy.loan}
              onChange={(e) => handleInputChange('fundingStrategy', 'loan', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., NGN 2,000,000"
            />
          </div>
          <div>
            <label className="block text-blue-900 font-medium mb-2">Repayment Plan</label>
            <input
              type="text"
              value={formData.fundingStrategy.repaymentPlan}
              onChange={(e) => handleInputChange('fundingStrategy', 'repaymentPlan', e.target.value)}
              className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., 24 months"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return renderStep1();
    }
  };

  const getStepTitle = () => {
    const titles = {
      1: "Executive Summary",
      2: "Company and Legal Structure",
      3: "Products and Services",
      4: "Market and Competition",
      5: "Financial Projections"
    };
    return titles[currentStep];
  };

  return (
    <div className="min-h-screen w-full bg-gray-50">
        {/* Navigation */}
        <div className='fixed bg-white/80 backdrop-blur-sm w-full lg:w-[86%] md:w-[94%] lg:mx-auto md:ml-[3%] lg:ml-[7%] mt-4 z-50 flex justify-between px-4 lg:px-8 items-center py-2.5 rounded-full'>
            {/* Logo */}
            <div className='flex-shrink-0'>
            <img src={logo} alt="Retail Radar" className='h-8 w-auto lg:h-10' />
            </div>

            {/* Desktop Navigation */}
            <div className='hidden lg:flex justify-between lg:w-[47%] px-3'>
            <div className='flex items-center justify-between gap-10'>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer'>
                <h1 className='font-medium'>Pricing</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer'>
                <h1 className='font-medium'>Product</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer'>
                <h1 className='font-medium'>Impact</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer'>
                <h1 className='font-medium'>About Us</h1>
                </div>
            </div>

            {user ? (
                <div className="flex items-center gap-3">
                <span className="bg-gradient-to-tr px-3 py-1 rounded-sm text-[#009DFF] font-medium">
                    Hello, {user.firstName}
                </span>
                <button 
                    onClick={handleLogout}
                    className="hover:text-blue-600 transition-colors"
                >
                    <img src={logoutImg} alt="Logout" className='w-7 h-7' />
                </button>
                </div>
            ) : (
                <div className='bg-[#212121] px-6 py-2 rounded-full hover:bg-[#333] transition-colors'>
                <a href='/register' className='text-[#009DFF] font-semibold'>Get Started</a>
                </div>
            )}
            </div>

            {/* Mobile Menu Button */}
            <div className='lg:hidden flex items-center gap-4'>
            {user ? (
                <div className="flex items-center gap-3">
                <span className="bg-gradient-to-tr px-2 py-1 rounded-sm text-[#009DFF] text-sm font-medium hidden sm:block">
                    Hi, {user.firstName}
                </span>
                <button 
                    onClick={handleLogout}
                    className="hover:text-blue-600 transition-colors"
                >
                    <img src={logoutImg} alt="Logout" className='w-6 h-6' />
                </button>
                </div>
            ) : (
                <div className='bg-[#212121] px-4 py-1.5 rounded-full hover:bg-[#333] transition-colors sm:hidden'>
                <a href='/register' className='text-[#009DFF] font-semibold text-sm'>Start</a>
                </div>
            )}
            
            <button 
                className="text-black focus:outline-none"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
                </svg>
            </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
            <div className='absolute top-full left-0 right-0 bg-white/95 backdrop-blur-sm mt-2 rounded-2xl shadow-lg border border-gray-200 lg:hidden'>
                <div className='px-6 py-4 space-y-4'>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer py-2 border-b border-gray-100'>
                    <h1 className='font-medium'>Pricing</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer py-2 border-b border-gray-100'>
                    <h1 className='font-medium'>Product</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer py-2 border-b border-gray-100'>
                    <h1 className='font-medium'>Impact</h1>
                </div>
                <div className='text-black hover:text-[#009DFF] transition-colors cursor-pointer py-2 border-b border-gray-100'>
                    <h1 className='font-medium'>About Us</h1>
                </div>
                
                {!user && (
                    <div className='pt-2'>
                    <div className='bg-[#212121] px-6 py-3 rounded-full hover:bg-[#333] transition-colors text-center'>
                        <a href='/register' className='text-[#009DFF] font-semibold block'>Get Started</a>
                    </div>
                    </div>
                )}
                </div>
            </div>
            )}
        </div>

        {/* Main Content */}
        <div className="mx-auto pb-20 pt-8 lg:pt-0">
            {/* Header */}
            <div className="background-generator-page pt-32 lg:pt-72 pb-32 lg:pb-56 text-center mb-16 lg:mb-24 px-4">
            <div className='bg-linear-to-t from-blue-300 to-purple-400 bg-clip-text'>
                <h1 className="text-3xl lg:text-5xl font-bold mb-6 lg:mb-8 text-white leading-tight lg:leading-normal">
                NIGERIA <span className='text-[#009DFF]'>BUSINESS PLAN GENERATOR</span>
                </h1>
            </div>
            <p className="text-base lg:text-lg text-gray-100 mb-6 lg:mb-8 max-w-2xl mx-auto">
                Create an investor-ready business plan in few minutes
            </p>
            </div>
        
            <div className='max-w-8xl mx-auto flex flex-col lg:flex-row justify-between px-4 lg:px-0 gap-8 lg:gap-0'>

            {/* Progress Steps - Mobile Horizontal / Desktop Vertical */}
            <div className="flex justify-center lg:justify-center mb-8 lg:mb-16 w-full lg:w-1/3">
                <div className="flex lg:flex-col items-center gap-4 lg:gap-4">
                {[1, 2, 3, 4, 5].map((step) => (
                    <React.Fragment key={step}>
                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                        step === currentStep
                            ? 'bg-white border-[#009DFF] border-2 text-[#009DFF]'
                            : step < currentStep
                            ? 'bg-[#009DFF] text-white'
                            : 'bg-gray-300 text-gray-600'
                        }`}
                    >
                        {step}
                    </div>
                    {step < 5 && (
                        <div
                        className={`lg:w-0.5 lg:h-7 w-7 h-0.5 ${
                            step < currentStep ? 'bg-blue-300' : 'bg-gray-300'
                        }`}
                        />
                    )}
                    </React.Fragment>
                ))}
                </div>
            </div>

            {/* Form Content */}
            <div className='w-full lg:w-2/3'>
                {/* Step Title */}
                <div className="text-center lg:text-left mb-6 lg:mb-4">
                <h2 className="text-xl lg:text-2xl font-bold text-blue-600">{getStepTitle()}</h2>
                </div>

                {/* Form Container */}
                <div className="bg-white w-full lg:w-5/6 rounded-2xl shadow-lg p-6 lg:p-8">
                {renderStepContent()}
                </div>

                {/* Navigation Buttons */}
                <div className="flex w-full lg:w-5/6 justify-between items-center mt-6 lg:mt-6 gap-4 lg:gap-0">
                <button
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className={`px-4 lg:px-5 py-2 rounded-sm font-medium flex-1 lg:flex-none text-center ${
                    currentStep === 1
                        ? 'bg-white-300 text-gray-400 border border-gray-300 cursor-not-allowed'
                        : 'bg-gray-200 text-gray-500 border border-gray-300 hover:bg-gray-600 transition-colors'
                    }`}
                >
                    Previous
                </button>

                {currentStep < 5 ? (
                    <button
                    onClick={nextStep}
                    className="px-4 lg:px-5 py-2 bg-[#009DFF] text-white rounded-sm font-medium flex-1 lg:flex-none text-center hover:bg-blue-600 transition-colors"
                    >
                    Next
                    </button>
                ) : (
                    <button
                    onClick={generateBusinessPlan}
                    disabled={isGenerating}
                    className="px-4 lg:px-6 py-3 bg-[#009DFF] text-white rounded-lg font-medium hover:bg-blue-600 transition-colors w-full lg:w-auto flex items-center justify-center gap-2"
                    >
                    {isGenerating ? (
                        <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Generating...
                        </>
                    ) : (
                        'Generate Business Plan'
                    )}
                    </button>
                )}
                </div>
            </div>
            </div>
        </div>
        </div>
  );
};

export default BusinessPlanGenerator;