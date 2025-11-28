import React from 'react'
import { useState } from 'react'
import logo from '../assets/logo.svg'
import logoutImg from "../assets/logout.svg"
import '../index.css'

const LandingPage = ( {user, onLogout} ) => {
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = (e) => {
    e.preventDefault();
    if (onLogout) {
      onLogout();
    }
  }

  return (
    <div className='h-screen'>
      {/* Navbar */}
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

      {/* Hero Section */}
      <div className='bgimg w-full h-full flex items-center justify-center flex-col pt-20 lg:pt-0 px-4'>
        <div className='text-center'>
          <h1 className='hero-header text-white tracking-wide text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight lg:leading-none'>
            <span className='text-[#009DFF]'>AI</span> POWERED <br className='hidden sm:block' />
            LOCATION <span className='text-[#009DFF]'>INTELLIGENCE</span> IN NIGERIA
          </h1>
        </div>
        <div className='mt-6 lg:mt-8'>
          <p className='text-white text-center tracking-wide text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl'>
            Enter a location in Nigeria. Retail Radar's AI reviews nearby stores, demand patterns, 
            and gaps in the market to identify high-potential business opportunities.
          </p>
        </div>
        <div className='flex flex-col sm:flex-row gap-4 lg:gap-10 mt-8 lg:mt-10 justify-center items-center'>
          <div>
            <button className='bg-white text-black text-base lg:text-lg rounded-full font-semibold px-6 lg:px-8 py-2.5 lg:py-3 hover:bg-gray-100 transition-colors w-full sm:w-auto'>
              REQUEST A DEMO
            </button>
          </div>
          <div>
            <a href='/analyzer' className='bg-transparent text-white border border-[#009DFF] rounded-full text-base lg:text-lg font-semibold px-6 lg:px-8 py-2.5 lg:py-3 hover:bg-[#009DFF]/10 transition-colors inline-block text-center w-full sm:w-auto'>
              TRY FOR FREE
            </a>
          </div>
        </div>
      </div>

      {/* Market Section */}
      <div className='bg-[#009DFF] py-16 lg:py-24'>
        <h1 className='text-white text-center lg:text-4xl md:text-2xl text-xl font-semibold px-4 md:px-0 md:w-full max-w-4xl mx-auto'>
          See the market. Spot competitive gaps. Reduce risk
        </h1>
      </div>

      {/* Why Retail Radar Section */}
      <div className='md:h-[700px] h-auto flex flex-col md:flex-row justify-between'>
        <div className='md:w-1/2 w-full h-full flex flex-col justify-center gap-6 lg:px-36 md:px-14 px-8 py-16 md:py-0'>
          <h1 className='lg:text-2xl md:text-xl text-lg font-bold'>Why <span className='text-[#009DFF]'>Retail Radar?</span></h1>
          <h1 className='lg:text-4xl md:text-2xl text-xl font-extrabold leading-tight'>
            Entrepreneurs deserve clarity, not guesswork.
          </h1>
          <p className='text-sm md:text-base leading-relaxed'>
            Retail Radar is built for the realities of Nigerian cities fast growth, informal markets, scattered data, and unpredictable competition. While others rely on guesswork, we transforms all of this chaos into simple, reliable intelligence. Our mission is simple: to empower entrepreneurs with the insight they need to build businesses that actually thrive. With every analysis and every recommendation, we help founders make the right decision, again and again.
          </p>
        </div>
        <div className='why-background md:w-1/2 h-64 md:h-full md:block'>
        </div>
      </div>

      <div className='bg-gray-100 pt-16 lg:pt-24 pb-16 lg:pb-1'>
        <h1 className='text-black text-center md:text-4xl text-2xl font-semibold px-4'>What you get</h1>
        <div className='h-auto lg:h-[450px] flex flex-col bg-transparent pb-1'>
          <div className='w-full lg:w-4/6 flex flex-col lg:flex-row justify-center mx-auto gap-6 lg:gap-8 px-4 lg:px-0'>
            <div className='w-full lg:w-1/3 mt-10 flex flex-col lg:flex-col gap-6 lg:gap-8'>
              <div className='h-48 lg:h-1/3 w-full grid-1 rounded-3xl flex flex-col justify-end p-6'>
                <h1 className='text-black lg:text-right text-lg lg:text-xl font-medium'>Live Market Data</h1>
              </div>
              <div className='h-48 lg:h-2/3 w-full grid-2 rounded-3xl flex flex-col justify-end p-6'>
                <h1 className='text-white lg:text-right text-lg lg:text-xl font-medium'>AI Insights</h1>
              </div>
            </div>
            
            {/* Right Column - Mobile: full width, Desktop: 2/3 */}
            <div className='w-full lg:w-2/3 mt-6 lg:mt-10 flex flex-col gap-6 lg:gap-8'>
              {/* Top Row */}
              <div className='w-full h-auto lg:h-2/3 flex flex-col lg:flex-row gap-6 lg:gap-8'>
                <div className='h-48 lg:h-[90%] w-full lg:w-3/5 grid-3 rounded-3xl flex flex-col justify-end p-6'>
                  <h1 className='text-black lg:text-right text-lg lg:text-xl font-medium'>Interactive Maps</h1>
                </div>
                <div className='w-full lg:w-2/5 h-auto lg:h-[90%] flex flex-col lg:flex-col gap-6 lg:gap-8'>
                  <div className='h-48 lg:h-1/2 w-full grid-4 rounded-3xl flex flex-col justify-end p-6'>
                    <h1 className='text-black lg:text-right text-lg lg:text-xl font-medium'>Smart Plans</h1>
                  </div>
                  <div className='h-48 lg:h-1/2 w-full grid-5 rounded-3xl flex flex-col justify-end p-6'>
                    <h1 className='text-black lg:text-right text-lg lg:text-xl font-medium'>Startup Cost Estimator</h1>
                  </div>
                </div>
              </div>
              
              {/* Bottom Row */}
              <div className='w-full h-48 lg:h-1/3 rounded-3xl'>
                <div className='w-full rounded-3xl h-full grid-6 flex flex-col justify-end p-6'>
                  <h1 className='text-black lg:text-right text-lg lg:text-xl font-medium'>Competition Scans</h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className='bg-white py-16 lg:py-24'>
        <h1 className='text-black text-center text-3xl lg:text-4xl font-semibold px-4'>How <span className='text-[#009DFF]'>Retail Radar </span>works</h1>
        <p className='text-gray-700 text-center mt-2 px-4'>Location in, Insights out</p>
        <div className='w-full lg:w-4/6 flex flex-col lg:flex-row gap-6 lg:gap-8 mx-auto py-8 lg:py-5 px-4 lg:px-0'>
          <div className='w-full lg:w-1/3 flex flex-col gap-5 shadow-lg pb-8 lg:pb-14 border border-gray-300 rounded-xl'>
            <div className='how-it-works-1 w-full h-48 lg:h-[200px] rounded-t-xl'>
            </div>
            <h1 className='text-black text-lg lg:text-lg px-6 lg:px-7 font-semibold'>1. Location + Idea</h1>
            <p className='text-gray-700 text-sm lg:text-sm px-6 lg:px-7 leading-relaxed'>
              Input your preferred business location or idea. We see everything within a 3km radius
            </p>
          </div>
          <div className='w-full lg:w-1/3 flex flex-col gap-5 shadow-lg pb-8 lg:pb-14 border border-gray-300 rounded-xl'>
            <div className='how-it-works-2 w-full h-48 lg:h-[200px] rounded-t-xl'>
            </div>
            <h1 className='text-black text-lg lg:text-lg px-6 lg:px-7 font-semibold'>2. We map and analyze</h1>
            <p className='text-gray-700 text-sm lg:text-sm px-6 lg:px-7 leading-relaxed'>
              AI Scans all stores, identifies clusters and analyzes competition density
            </p>
          </div>
          <div className='w-full lg:w-1/3 border border-gray-300 rounded-xl flex flex-col gap-5 shadow-lg pb-8 lg:pb-14'>
            <div className='how-it-works-3 w-full h-48 lg:h-[200px] rounded-t-xl'>
            </div>
            <h1 className='text-black text-lg lg:text-lg px-6 lg:px-7 font-semibold'>3. You get recommendations</h1>
            <p className='text-gray-700 text-sm lg:text-sm px-6 lg:px-7 leading-relaxed'>
              Specific business ideas and how to get started, along with competition alerts and market opportunities
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className='py-20 lg:py-32 bg-gradient-to-br from-gray-900 to-black'>
        <h1 className='text-center text-2xl lg:text-4xl font-bold text-white px-4 leading-tight lg:leading-normal'>
          READY TO FIND YOUR PERFECT<br className='hidden lg:block' />BUSINESS?
        </h1>
        <p className='text-center text-gray-400 text-base lg:text-lg mt-4 lg:mt-6 px-4'>
          Turn uncertainty into clarity. Make your next move a smart move
        </p>
        <div className='flex items-center justify-center gap-6 lg:gap-10 mt-6 lg:mt-8'>
          <a href="#" className='text-white hover:text-[#009DFF] transition-colors text-sm lg:text-base'>
            Get Early Access
          </a>
          <div className='w-0.5 h-6 bg-gray-400'></div>
          <a href="#" className='text-white hover:text-[#009DFF] transition-colors text-sm lg:text-base'>
            View Demo
          </a>
        </div>
      </div>
    </div>
  )
}

export default LandingPage