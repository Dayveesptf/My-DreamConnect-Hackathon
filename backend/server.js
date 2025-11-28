/* eslint-disable no-undef */
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";

// Load environment variables first
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const populationData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data/population.json"), "utf-8")
);

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// CORS configuration
app.use(
  cors({
    origin: [
      "https://retail-radar-dd.vercel.app", 
      "http://localhost:5173",
      "http://localhost:3000",
      "https://retail-radar.onrender.com"
    ],
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));

// Passport middleware
app.use(passport.initialize());

const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/retail-radar";
const JWT_SECRET = process.env.JWT_SECRET || "your-fallback-jwt-secret";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

// Validate required environment variables
const requiredEnvVars = {
  GEMINI_API_KEY,
  GOOGLE_API_KEY,
  MONGODB_URI,
  JWT_SECRET
};

if (process.env.NODE_ENV === 'production') {
  requiredEnvVars.GOOGLE_CLIENT_ID = GOOGLE_CLIENT_ID;
  requiredEnvVars.GOOGLE_CLIENT_SECRET = GOOGLE_CLIENT_SECRET;
}

for (const [key, value] of Object.entries(requiredEnvVars)) {
  if (!value) {
    console.error(`❌ ${key} is required in .env file`);
    process.exit(1);
  }
}

// MongoDB Connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// User Schema
const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId; // Password not required for Google OAuth users
    }
  },
  googleId: {
    type: String,
    sparse: true
  },
  avatar: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Passport Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.NODE_ENV === 'production' 
    ? "https://retail-radar.onrender.com/api/auth/google/callback"
    : "http://localhost:5000/api/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Check if user already exists
    let user = await User.findOne({ googleId: profile.id });
    
    if (user) {
      return done(null, user);
    }

    // Check if user exists with same email
    user = await User.findOne({ email: profile.emails[0].value });
    
    if (user) {
      // Link Google account to existing user
      user.googleId = profile.id;
      user.avatar = profile.photos[0].value;
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.emails[0].value,
        googleId: profile.id,
        avatar: profile.photos[0].value
      });
    }

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// JWT middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Google OAuth routes
app.get('/api/auth/google', 
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/api/auth/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    // Generate JWT token for Google OAuth user
    const token = jwt.sign(
      { userId: req.user._id, email: req.user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Redirect to frontend with token
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/success?token=${token}`);
  }
);

// Protected route example
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Business Plan Generation Route ---
app.post('/api/business-plan/generate', async (req, res) => {
  try {
    const formData = req.body;

    // Validate required fields
    if (!formData.businessName || !formData.businessConcept) {
      return res.status(400).json({ 
        error: 'Business name and concept are required' 
      });
    }

    console.log('📝 Generating business plan for:', formData.businessName);

    // Generate business plan content using AI
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash-lite",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
        topP: 0.8,
        topK: 40,
      }
    });
    
    const prompt = `
Create a comprehensive, professional business plan using ALL the following information. Provide detailed explanations and analysis for each section:

BUSINESS INFORMATION:
- Business Name: ${formData.businessName}
- Business Concept: ${formData.businessConcept}
- Location: ${formData.location}
- Funding Needed: ${formData.fundingAmount}

COMPANY DETAILS:
- Legal Structure: ${formData.legalStructure}
- CAC Status: ${formData.cacStatus}
- Mission: ${formData.missionStatement}
- Vision: ${formData.visionStatement}
- Objectives: ${formData.businessObjectives}
- Unique Selling Points: ${formData.uniqueSellingProposition || formData.uniqueSellingPoint}

PRODUCTS & SERVICES:
- Description: ${formData.productDescription}
- Pricing: ${formData.pricingStrategy}
- Future Plans: ${formData.futureExpansionPlans}

MARKET ANALYSIS:
- Target Customers: ${formData.targetCustomerDescription}
- Competitors: ${formData.localCompetitors}
- Market Size: ${formData.marketSizeEstimate}
- Marketing: ${formData.marketingChannels}

FINANCIALS:
- Startup Costs: ${JSON.stringify(formData.startupCosts || {})}
- Monthly Expenses: ${JSON.stringify(formData.monthlyExpenses || {})}
- Revenue Projections: ${JSON.stringify(formData.revenueProjections || {})}
- Funding Strategy: ${JSON.stringify(formData.fundingStrategy || {})}

Additional Context:
${formData.additionalInfoStep3 || ''}
${formData.additionalInfoStep4 || ''}

Create a detailed, professional business plan with comprehensive analysis. Focus on Nigerian market context and provide actionable insights.

CRITICAL: You have 4096 tokens available. Distribute content appropriately across ALL sections.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiContent = response.text();

    // Create Word document with MANUAL formatting
    const doc = new Document({
      sections: [{
        properties: {},
        children: formatBusinessPlanManually(aiContent, formData)
      }]
    });

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);
    
    // Generate filename
    const filename = `${formData.businessName.replace(/[^a-zA-Z0-9]/g, '_')}_Business_Plan.docx`;
    
    // Set headers for download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    console.log('✅ Business plan generated successfully:', filename);
    res.send(buffer);

  } catch (error) {
    console.error('❌ Error generating business plan:', error);
    
    // Handle specific Gemini API errors
    if (error.message?.includes('429') || error.message?.includes('quota')) {
      return res.status(429).json({ 
        error: 'Free tier limit reached. Please try again in a minute.',
        details: 'Rate limit: 30 requests per minute'
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to generate business plan',
      details: error.message 
    });
  }
});

// MANUAL FORMATTING FUNCTION - Takes AI content and applies perfect formatting
function formatBusinessPlanManually(aiContent, formData) {
  const paragraphs = [];
  
  // Business Name
  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: formData.businessName || "Business Plan",
          bold: true,
          size: 48,
          color: "000000",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // "COMPREHENSIVE BUSINESS PLAN"
  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "COMPREHENSIVE BUSINESS PLAN",
          bold: true,
          size: 28,
          color: "000000",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 800 },
    })
  );

  // Process AI content and apply manual formatting
  const lines = aiContent.split('\n').filter(line => line.trim());
  let currentSection = '';

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    
    if (!line) {
      // Empty line for spacing
      paragraphs.push(new Paragraph({ children: [] }));
      continue;
    }

    // AGGRESSIVE MARKDOWN CLEANING
    line = line.replace(/\*\*/g, '') // Remove bold markers
               .replace(/#{1,6}\s?/g, '') // Remove markdown headers
               .replace(/\*/g, '') // Remove asterisks
               .replace(/\_/g, '') // Remove underscores
               .replace(/\[.*?\]/g, '') // Remove brackets
               .replace(/\(.*?\)/g, '') // Remove parentheses content
               .replace(/\s+/g, ' ') // Normalize spaces
               .trim();

    // DETECT SECTION HEADERS (based on common patterns in AI output)
    const sectionPatterns = [
      /executive summary/i,
      /company description/i,
      /products and services/i,
      /market analysis/i,
      /financial projections/i,
      /financial plan/i,
      /implementation timeline/i,
      /risk analysis/i,
      /conclusion/i
    ];

    const isSectionHeader = sectionPatterns.some(pattern => pattern.test(line)) && 
                           line.length < 100 && // Likely a header if short
                           !line.includes(':') && // Not a field: value line
                           !line.startsWith('•'); // Not a bullet point

    if (isSectionHeader) {
      currentSection = line.toUpperCase();
      
      // Main section heading - Black, Bold, Bigger
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: currentSection,
              bold: true,
              size: 32,
              color: "000000",
            }),
          ],
          spacing: { before: 600, after: 300 },
        })
      );
      continue;
    }

    // DETECT SUBSECTIONS (common financial subsections)
    const subsectionPatterns = [
      /startup costs/i,
      /monthly operating expenses/i,
      /revenue projections/i,
      /funding strategy/i,
      /break-even analysis/i,
      /profitability timeline/i,
      /swot analysis/i,
      /competitive advantages/i,
      /core values/i
    ];

    const isSubsection = subsectionPatterns.some(pattern => pattern.test(line)) && 
                        line.length < 100 &&
                        !line.includes(':') &&
                        !line.startsWith('•');

    if (isSubsection) {
      // Subsection - Black, Bold, Smaller than main section
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line.toUpperCase(),
              bold: true,
              size: 26,
              color: "000000",
            }),
          ],
          spacing: { before: 400, after: 200 },
        })
      );
      continue;
    }

    // Handle field-value pairs (lines with colons)
    if (line.includes(':') && !line.startsWith('•')) {
      const colonIndex = line.indexOf(':');
      const field = line.substring(0, colonIndex + 1).trim();
      const value = line.substring(colonIndex + 1).trim();
      
      // Only format as field-value if field is reasonably short (not a full sentence)
      if (field.length < 50 && value.length > 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              // Field part - Black, Bold
              new TextRun({
                text: field + " ",
                bold: true,
                size: 24,
                color: "000000",
              }),
              // Value part - Black, Normal
              new TextRun({
                text: value,
                bold: false,
                size: 24,
                color: "000000",
              }),
            ],
            spacing: { after: 120 },
          })
        );
        continue;
      }
    }

    // Handle bullet points (clean any format)
    const bulletFormats = ['•', '-', '*', '◦', '‣'];
    const hasBullet = bulletFormats.some(bullet => line.startsWith(bullet));
    
    if (hasBullet) {
      const bulletText = line.substring(1).trim();
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: "• " + bulletText,
              size: 24,
              color: "000000",
            }),
          ],
          indent: { left: 720, hanging: 360 },
          spacing: { after: 80 },
        })
      );
      continue;
    }

    // Handle numbered lists
    if (/^\d+\./.test(line)) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line,
              size: 24,
              color: "000000",
            }),
          ],
          indent: { left: 720, hanging: 360 },
          spacing: { after: 80 },
        })
      );
      continue;
    }

    // Handle regular paragraphs (final cleanup)
    if (line.length > 0) {
      // Final aggressive cleanup
      const cleanLine = line.replace(/[#*_\[\]\(\)]/g, '')
                           .replace(/\s+/g, ' ')
                           .trim();

      if (cleanLine.length > 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: cleanLine,
                size: 24,
                color: "000000",
                bold: false,
              }),
            ],
            spacing: { after: 150 },
          })
        );
      }
    }
  }

  return paragraphs;
}


// --- Google Places API Endpoints ---
app.get("/api/google/geocode", async (req, res) => {
  const { address } = req.query;
  
  if (!address) {
    return res.status(400).json({ error: "Address is required" });
  }

  try {
    console.log(`📍 Geocoding address: ${address}`);
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_API_KEY}`
    );
    const data = await response.json();
    
    console.log(`✅ Geocoding result: ${data.status}`);
    res.json(data);
  } catch (err) {
    console.error("Google Geocoding error:", err);
    res.status(500).json({ error: "Geocoding failed", details: err.message });
  }
});

app.get("/api/google/places", async (req, res) => {
  const { lat, lng, radius = 3000, type } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({ error: "Latitude and longitude are required" });
  }

  try {
    let url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?` +
      `location=${lat},${lng}&` +
      `radius=${radius}&` +
      `key=${GOOGLE_API_KEY}`;

    if (type && type !== 'all') {
      url += `&type=${type}`;
    }

    console.log(`🔍 Searching Google Places for ${type} at ${lat},${lng}`);
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status !== 'OK') {
      console.warn(`Google Places API warning: ${data.status}`, data.error_message);
    }
    
    res.json(data);
  } catch (err) {
    console.error("Google Places API error:", err);
    res.status(500).json({ error: "Places search failed", details: err.message });
  }
});

// --- Enhanced Places Search with Multiple Types ---
app.get("/api/google/places/search", async (req, res) => {
  const { lat, lng, radius = 3000 } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({ error: "Latitude and longitude are required" });
  }

  try {
    const placeTypes = [
      'restaurant', 'cafe', 'bar', 'bakery', 'food', 'meal_delivery', 
      'meal_takeaway', 'night_club', 'liquor_store', 'grocery_or_supermarket',
      'clothing_store', 'shoe_store', 'jewelry_store', 'electronics_store',
      'book_store', 'convenience_store', 'department_store', 'furniture_store',
      'home_goods_store', 'gift_shop', 'florist', 'hardware_store',
      'pet_store', 'bicycle_store', 'sporting_goods_store', 'art_gallery',
      'bank', 'atm', 'pharmacy', 'beauty_salon', 'hair_care', 'spa',
      'car_repair', 'car_wash', 'gas_station', 'laundry', 'movie_theater',
      'gym', 'dentist', 'doctor', 'hospital', 'veterinary_care',
      'lawyer', 'accounting', 'real_estate_agency', 'insurance_agency',
      'moving_company', 'plumber', 'electrician', 'roofing_contractor',
      'store', 'shopping_mall', 'point_of_interest', 'establishment'
    ];

    let allPlaces = [];

    // Search for each type
    for (const type of placeTypes) {
      try {
        let url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?` +
          `location=${lat},${lng}&` +
          `radius=${radius}&` +
          `type=${type}&` +
          `key=${GOOGLE_API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.status === 'OK') {
          // Add places and remove duplicates
          data.results.forEach(place => {
            if (!allPlaces.find(p => p.place_id === place.place_id)) {
              allPlaces.push(place);
            }
          });
        }

        // Respect API rate limits
        await new Promise(resolve => setTimeout(resolve, 200));
        
      } catch (error) {
        console.error(`Error searching for ${type}:`, error);
        // Continue with next type
      }
    }

    console.log(`✅ Found ${allPlaces.length} unique places`);
    res.json({
      status: 'OK',
      results: allPlaces,
      total: allPlaces.length
    });

  } catch (err) {
    console.error("Comprehensive Places search error:", err);
    res.status(500).json({ error: "Comprehensive search failed", details: err.message });
  }
});

app.post("/api/analyze", async (req, res) => {
  const { location, clusters, analysisMode, businessType, bestLocation } = req.body;

  if (!location || !clusters) {
    return res.status(400).json({ error: "Missing location or clusters" });
  }

  try {
    const minimalClusters = clusters.map((c) => ({
      id: c.id,
      storeCount: c.storeCount,
      types: c.types,
      sizes: c.sizes,
    }));

    // Match state in population data
    let popInfo = "";
    if (location.address) {
      const addr = location.address.toLowerCase();
      const matchedState = Object.keys(populationData).find((state) =>
        addr.includes(state.toLowerCase())
      );
      if (matchedState) {
        popInfo = `Population data for ${matchedState}: ${JSON.stringify(
          populationData[matchedState]
        )}`;
      }
    }

    // Enhanced prompt for business mode
    let prompt = `You are a retail analyst AI. Analyze the following clusters for ${location.address}: ${JSON.stringify(minimalClusters, null, 2)}. You have 8192 tokens available, use it efficiently to cover every section below`;

    // Enhanced prompt for business mode - FIXED VERSION
    // Enhanced prompt for business mode - STRUCTURED VERSION
    if (analysisMode === 'business' && businessType) {
      prompt += `\n\nSPECIFIC BUSINESS ANALYSIS FOR: ${businessType}`;
      
      if (bestLocation) {
        prompt += `\nRECOMMENDED LOCATION: Cluster ${bestLocation.id}`;
      }

      prompt += `\n\nProvide structured analysis with clear subheadings:

    OVERALL STORE DENSITY
    Analyze the retail landscape and commercial patterns.

    COMPETITIVE INTELLIGENCE
    Dominant Competitors: Identify 2-3 main competitors in each cluster
    Competitive Gaps: Highlight underserved customer needs and market gaps  
    Differentiation Strategies: Suggest ways to stand out from competitors

    CLUSTER HIGHLIGHTS
    Cluster 1 Analysis: Evaluate suitability and specific opportunities
    Cluster 2 Analysis: Evaluate suitability and specific opportunities  
    Cluster 3 Analysis: Evaluate suitability and specific opportunities
    Cluster 4 Analysis: Evaluate suitability and specific opportunities
    Cluster 5 Analysis: Evaluate suitability and specific opportunities

    STORE TYPE AND SIZE BREAKDOWN
    Analyze business categories and market segments.

    ADVANTAGES AND DISADVANTAGES
    Advantages: List 3-4 key benefits and opportunities
    Disadvantages: List 3-4 challenges and risks

    RISK ASSESSMENT
    Risk Level: Provide overall risk rating
    Risk Factors: Identify specific risks and challenges
    Mitigation Strategies: Suggest actionable risk management

    MARKET OPPORTUNITIES
    Recommendations: Provide 3-4 specific, actionable strategies

    FORMATTING REQUIREMENTS:
    - Use clear subheadings like "Dominant Competitors:", "Competitive Gaps:", etc.
    - Provide actual analysis, not instruction repetition
    - Use bullet points for lists
    - Include specific data from the clusters
    - Focus on Nigerian market context`;
    } else {
            prompt += `\n\nFocus only on these 4 sections and provide detailed analysis for each:

      Overall Store Density
      - Analyze the distribution and concentration of stores across clusters
      - Identify high-density and low-density areas

      Cluster Highlights  
      - Analyze each cluster individually (Cluster 1, Cluster 2, etc.)
      - Describe the main characteristics and dominant store types for each cluster

      Store Type and Size Breakdown
      - Analyze the distribution of different store types across all clusters
      - Analyze the size distribution (small, medium, large stores)
      - Identify dominant categories and gaps

      Suggestions for Market Opportunities
      - Provide concrete, specific retail business opportunities
      - Suggest actual business types that would work well
      - Base recommendations on the cluster analysis above

      Important:
      1. Start directly with the analysis, no greetings or introductions
      2. Use clear section headers exactly as specified above
      3. For Cluster Highlights, analyze EACH cluster individually with specific opportunities
      4. Provide actionable business recommendations in Suggestions for Market Opportunities
      5. Do not use markdown symbols like ## or *
      6. Do not mention data limitations or need for further analysis`;
    }

    prompt += `\n\nPopulation context: ${popInfo || "No population data available"}`;

    console.log("📝 Sending prompt to Gemini 2.0 Flash Lite...");
    
    // Use gemini-2.0-flash-lite model
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
          topP: 0.8,
          topK: 40,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Gemini API failed:", response.status, data);
      
      // Provide more specific error messages
      if (response.status === 429) {
        return res.status(429).json({ 
          error: "Rate limit exceeded. Please try again in a minute.",
          details: "Free tier limit: 30 requests per minute"
        });
      } else if (response.status === 403) {
        return res.status(403).json({ 
          error: "API key issue. Please check your Gemini API key configuration.",
          details: data.error?.message 
        });
      }
      
      return res.status(500).json({
        error: "Gemini API request failed",
        status: response.status,
        details: data,
      });
    }

    let insight = "<p>No insight returned.</p>";
    
    // Extract insight from response
    if (data?.candidates?.length > 0) {
      const candidate = data.candidates[0];
      if (candidate?.content?.parts?.length > 0) {
        insight = candidate.content.parts[0].text;
      } else if (candidate?.content?.text) {
        insight = candidate.content.text;
      }
    } 
    // New structure for Gemini 2.0+
    else if (data?.text) {
      insight = data.text;
    }
    // Alternative structure
    else if (data?.response?.text) {
      insight = data.response.text;
    }
    // Another common structure
    else if (data?.result?.text) {
      insight = data.result.text;
    }

    console.log("📊 AI analysis completed successfully with gemini-2.0-flash-lite");
    res.json({ insight });

  } catch (err) {
    console.error("🔥 AI analyze error:", err);
    res.status(500).json({
      error: "AI request failed",
      details: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
});

// --- Geocode endpoint ---
app.get("/api/geocode", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Query missing" });

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      q
    )}&limit=1`;
    const response = await fetch(url, {
      headers: { "User-Agent": "retail-radar-app" },
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Geocode error:", err);
    res
      .status(500)
      .json({ error: "Failed to fetch geocode", details: err.message });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Retail Radar API is running",
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 CORS enabled for: localhost:5173, localhost:3000, retail-radar-dd.vercel.app`);
  console.log(`🔐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 Business Plan Generator: /api/business-plan/generate`);
});

// Example helper: get LGA population
function getPopulation(state, lga) {
  if (populationData[state] && populationData[state][lga]) {
    return populationData[state][lga];
  }
  return null;
}