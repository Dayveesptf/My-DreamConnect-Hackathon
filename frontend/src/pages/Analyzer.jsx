import React, { useEffect, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

class KMeans {
  constructor(k = 5, maxIterations = 100) {
    this.k = k;
    this.maxIterations = maxIterations;
  }

  initializeCentroids(points) {
    const centroids = [points[Math.floor(Math.random() * points.length)]];
    
    for (let i = 1; i < this.k; i++) {
      const distances = points.map(point => 
        Math.min(...centroids.map(centroid => haversine(point, centroid)))
      );
      
      const totalDistance = distances.reduce((sum, d) => sum + d, 0);
      let random = Math.random() * totalDistance;
      
      for (let j = 0; j < points.length; j++) {
        random -= distances[j];
        if (random <= 0) {
          centroids.push(points[j]);
          break;
        }
      }
    }
    
    return centroids;
  }

  assignClusters(points, centroids) {
    const clusters = Array(this.k).fill().map(() => []);
    
    points.forEach(point => {
      let minDistance = Infinity;
      let clusterIndex = 0;
      
      centroids.forEach((centroid, index) => {
        const distance = haversine(point, centroid);
        if (distance < minDistance) {
          minDistance = distance;
          clusterIndex = index;
        }
      });
      
      clusters[clusterIndex].push(point);
    });
    
    return clusters;
  }

  updateCentroids(clusters) {
    return clusters.map(cluster => {
      if (cluster.length === 0) {
        const allPoints = clusters.flat();
        return allPoints[Math.floor(Math.random() * allPoints.length)];
      }
      
      const sumLat = cluster.reduce((sum, point) => sum + point[0], 0);
      const sumLng = cluster.reduce((sum, point) => sum + point[1], 0);
      
      return [sumLat / cluster.length, sumLng / cluster.length];
    });
  }

  run(points) {
    if (points.length <= this.k) {
      const clusters = [];
      for (let i = 0; i < this.k; i++) {
        clusters.push(points[i] ? [points[i]] : []);
      }
      return clusters.filter(cluster => cluster.length > 0);
    }

    let centroids = this.initializeCentroids(points);
    let clusters = [];
    
    for (let iteration = 0; iteration < this.maxIterations; iteration++) {
      clusters = this.assignClusters(points, centroids);
      const newCentroids = this.updateCentroids(clusters);
      
      let converged = true;
      for (let i = 0; i < centroids.length; i++) {
        if (haversine(centroids[i], newCentroids[i]) > 1) {
          converged = false;
          break;
        }
      }
      
      if (converged) break;
      centroids = newCentroids;
    }
    
    return clusters.filter(cluster => cluster.length > 0);
  }
}

// Business types for dropdown
const BUSINESS_TYPES = [
  "Restaurant/Cafe",
  "Retail Store", 
  "Supermarket/Grocery",
  "Clothing Boutique",
  "Electronics Store",
  "Pharmacy", 
  "Beauty Salon",
  "Hardware Store",
  "Book Store",
  "Furniture Store", 
  "Jewelry Store",
  "Shoe Store",
  "Bank/Financial Services",
  "Fast Food",
  "Bakery",
  "Convenience Store",
  "Health & Wellness", 
  "Automotive Services",
  "Education & Training", 
  "Entertainment & Leisure",
  "Professional Services",
  "Medical Services",
  "Home Services",
  "Travel & Hospitality"
];

const businessTypeMapping = {
      'Restaurant/Cafe': [
        'restaurant', 'cafe', 'food', 'meal_delivery', 'meal_takeaway',
        'bar', 'pub', 'night_club', 'lounge', 'bakery', 'food_court',
        'steak_house', 'pizza', 'burger', 'sandwich', 'sushi', 'seafood',
        'indian_restaurant', 'chinese_restaurant', 'mexican_restaurant',
        'italian_restaurant', 'breakfast_restaurant', 'buffet_restaurant'
      ],
      
      'Retail Store': [
        'clothing_store', 'shoe_store', 'jewelry_store', 'electronics_store',
        'book_store', 'convenience_store', 'department_store', 'furniture_store',
        'home_goods_store', 'gift_shop', 'sporting_goods_store', 'toy_store',
        'pet_store', 'florist', 'art_gallery', 'craft_store', 'music_store',
        'bicycle_store', 'hardware_store', 'liquor_store', 'cosmetics_store',
        'perfume_store', 'optician', 'watch_store', 'bag_store', 'mall'
      ],
      
      'Supermarket/Grocery': [
        'supermarket', 'grocery_or_supermarket', 'convenience_store',
        'food', 'market', 'wholesaler', 'organic_food_store', 'butcher_shop',
        'fish_market', 'farmers_market', 'health_food_store', 'wine_store',
        'beverage_store', 'dairy_store'
      ],
      
      'Clothing Boutique': [
        'clothing_store', 'boutique', 'fashion_store', 'lingerie_store',
        'bridal_shop', 'vintage_clothing_store', 'tailor', 'alterations_service',
        'uniform_store', 'costume_shop', 'hat_store', 'accessories_store'
      ],
      
      'Electronics Store': [
        'electronics_store', 'computer_store', 'mobile_phone_shop',
        'appliance_store', 'camera_store', 'video_game_store',
        'audio_visual_equipment_rental', 'it_services', 'computer_repair',
        'phone_repair', 'video_equipment_rental'
      ],
      
      'Pharmacy': [
        'pharmacy', 'drugstore', 'chemist', 'health_pharmacy',
        'beauty_pharmacy', 'cosmetics_pharmacy', 'medical_supply_store'
      ],
      
      'Beauty Salon': [
        'beauty_salon', 'hair_care', 'hair_salon', 'barber_shop',
        'spa', 'massage_salon', 'nail_salon', 'esthetics_salon',
        'cosmetology_school', 'makeup_artist', 'eyebrow_bar',
        'waxing_hair_removal', 'tanning_salon', 'piercing_shop'
      ],
      
      'Hardware Store': [
        'hardware_store', 'home_improvement_store', 'lumber_store',
        'paint_store', 'plumbing_supply_store', 'electrical_supply_store',
        'tool_rental', 'garden_center', 'nursery', 'lawn_and_garden_store',
        'building_materials_supplier'
      ],
      
      'Book Store': [
        'book_store', 'comic_book_store', 'magazine_store',
        'library', 'newsstand', 'stationery_store', 'office_supply_store',
        'university_bookstore', 'used_bookstore'
      ],
      
      'Furniture Store': [
        'furniture_store', 'home_furnishings_store', 'mattress_store',
        'office_furniture_store', 'outdoor_furniture_store',
        'antique_store', 'home_decor_store', 'carpet_store',
        'curtain_and_drapery_store', 'lighting_store'
      ],
      
      'Jewelry Store': [
        'jewelry_store', 'diamond_dealer', 'gold_dealer',
        'watch_repair', 'jewelry_repair', 'pawnbroker',
        'silver_dealer', 'gemstone_dealer', 'custom_jewelry'
      ],
      
      'Shoe Store': [
        'shoe_store', 'sneaker_store', 'boot_store', 'sandal_store',
        'shoe_repair', 'orthopedic_shoe_store', 'sports_shoes_store',
        'dancewear_store', 'safety_shoes_store'
      ],
      
      'Bank/Financial Services': [
        'bank', 'atm', 'credit_union', 'financial_consultant',
        'insurance_agency', 'investment_bank', 'mortgage_lender',
        'tax_preparation', 'accounting_firm', 'currency_exchange',
        'payday_lender', 'stock_broker'
      ],
      
      'Fast Food': [
        'fast_food_restaurant', 'food_court', 'burger_joint',
        'sandwich_shop', 'pizza_restaurant', 'fried_chicken_restaurant',
        'hot_dog_stand', 'taco_restaurant', 'donut_shop',
        'ice_cream_shop', 'coffee_shop', 'juice_bar', 'smoothie_bar'
      ],
      
      'Bakery': [
        'bakery', 'patisserie', 'cake_shop', 'bread_store',
        'cookie_shop', 'pie_shop', 'dessert_shop', 'chocolate_shop',
        'candy_store', 'pastry_shop', 'cupcake_shop'
      ],
      
      'Convenience Store': [
        'convenience_store', 'mini_mart', 'corner_store', 'deli',
        'newsagent', 'kiosk', 'general_store', 'variety_store',
        'party_store', 'tobacco_shop', 'lottery_retailer'
      ],
      
      // Additional business types for comprehensive coverage
      'Health & Wellness': [
        'gym', 'fitness_center', 'yoga_studio', 'pilates_studio',
        'health_club', 'dance_studio', 'martial_arts_school',
        'swimming_pool', 'sports_club', 'nutritionist',
        'dietitian', 'vitamin_supplement_store', 'health_coach'
      ],
      
      'Automotive Services': [
        'car_dealer', 'car_repair', 'car_wash', 'auto_parts_store',
        'tire_shop', 'oil_change_station', 'auto_body_shop',
        'car_rental', 'gas_station', 'motorcycle_shop',
        'auto_electrician', 'car_audio_store'
      ],
      
      'Education & Training': [
        'school', 'university', 'college', 'training_center',
        'tutoring_center', 'language_school', 'music_school',
        'art_school', 'driving_school', 'cooking_class',
        'computer_training_center', 'business_school'
      ],
      
      'Entertainment & Leisure': [
        'movie_theater', 'bowling_alley', 'amusement_park',
        'arcade', 'casino', 'pool_hall', 'karaoke',
        'escape_room', 'miniature_golf', 'theme_park',
        'concert_hall', 'theater', 'comedy_club'
      ],
      
      'Professional Services': [
        'lawyer', 'accountant', 'real_estate_agency',
        'architect', 'engineer', 'consultant', 'design_agency',
        'marketing_agency', 'printing_service', 'photographer',
        'translation_service', 'employment_agency'
      ],
      
      'Medical Services': [
        'hospital', 'doctor', 'dentist', 'veterinarian',
        'clinic', 'medical_center', 'optometrist',
        'physiotherapist', 'chiropractor', 'psychologist',
        'medical_lab', 'urgent_care_center'
      ],
      
      'Home Services': [
        'plumber', 'electrician', 'locksmith', 'painter',
        'carpenter', 'roofing_contractor', 'cleaning_service',
        'pest_control_service', 'moving_company', 'storage_facility',
        'appliance_repair_service', 'handyman'
      ],
      
      'Travel & Hospitality': [
        'hotel', 'motel', 'hostel', 'bed_and_breakfast',
        'resort', 'travel_agency', 'tour_operator',
        'airport', 'bus_station', 'train_station',
        'tourist_information_center', 'car_rental'
      ]
    };

// Function to get business type from Google Places types
  function getBusinessType(types) {
    if (!types) return "other";
    
    // Create a reverse mapping for quick lookup
    const reverseMapping = {};
    Object.entries(businessTypeMapping).forEach(([category, typeList]) => {
      typeList.forEach(type => {
        reverseMapping[type] = category;
      });
    });

    // Try to find a matching category
    for (const type of types) {
      if (reverseMapping[type]) {
        return reverseMapping[type].toLowerCase().replace(/\s+/g, '_');
      }
    }
    
    return "other";
  }

// Updated FINANCIAL_ESTIMATES with more accurate Nigerian market data (in Naira)
const FINANCIAL_ESTIMATES = {
  "Restaurant/Cafe": {
    startup: { min: 2500000, max: 8000000, average: 4500000 },
    monthly: { min: 350000, max: 1200000, average: 650000 },
    breakdown: {
      "Rent (3 months advance)": { min: 450000, max: 1500000 },
      "Kitchen Equipment": { min: 800000, max: 3000000 },
      "Furniture & Interior": { min: 500000, max: 1500000 },
      "Initial Food Inventory": { min: 300000, max: 800000 },
      "Licenses (LASEPA, LAWMA, LGA)": { min: 150000, max: 300000 },
      "POS System & Utilities": { min: 200000, max: 500000 },
      "Marketing & Branding": { min: 150000, max: 400000 },
      "Working Capital (3 months)": { min: 600000, max: 2000000 }
    }
  },
  "Retail Store": {
    startup: { min: 1200000, max: 5000000, average: 2500000 },
    monthly: { min: 250000, max: 800000, average: 400000 },
    breakdown: {
      "Rent (3 months advance)": { min: 300000, max: 1200000 },
      "Store Shelving & Display": { min: 400000, max: 1500000 },
      "Initial Inventory Stock": { min: 300000, max: 1500000 },
      "POS & Security System": { min: 150000, max: 400000 },
      "Business Registration & Licenses": { min: 80000, max: 200000 },
      "Store Branding & Signage": { min: 100000, max: 300000 },
      "Working Capital (3 months)": { min: 400000, max: 1200000 }
    }
  },
  "Clothing Boutique": {
    startup: { min: 1500000, max: 6000000, average: 3000000 },
    monthly: { min: 200000, max: 700000, average: 350000 },
    breakdown: {
      "Rent (3 months advance)": { min: 360000, max: 1200000 },
      "Boutique Furniture & Fittings": { min: 500000, max: 1500000 },
      "Initial Clothing Inventory": { min: 500000, max: 2500000 },
      "Fitting Rooms & Mirrors": { min: 200000, max: 500000 },
      "Business Registration": { min: 70000, max: 150000 },
      "Branding & Marketing": { min: 120000, max: 300000 },
      "Working Capital (3 months)": { min: 450000, max: 1500000 }
    }
  },
  "Electronics Store": {
    startup: { min: 5000000, max: 20000000, average: 10000000 },
    monthly: { min: 600000, max: 2000000, average: 1000000 },
    breakdown: {
      "Rent (3 months advance)": { min: 900000, max: 2400000 },
      "Security System & CCTV": { min: 600000, max: 2000000 },
      "Initial Electronics Inventory": { min: 3000000, max: 14000000 },
      "Display Shelving & Counters": { min: 400000, max: 1200000 },
      "Business Registration & Insurance": { min: 200000, max: 500000 },
      "POS & Payment Systems": { min: 150000, max: 400000 },
      "Working Capital (3 months)": { min: 750000, max: 2500000 }
    }
  },
  "Pharmacy": {
    startup: { min: 8000000, max: 25000000, average: 15000000 },
    monthly: { min: 800000, max: 2500000, average: 1400000 },
    breakdown: {
      "Rent (3 months advance)": { min: 1200000, max: 3000000 },
      "Pharmacy Equipment & Furniture": { min: 2000000, max: 6000000 },
      "Initial Drug Inventory": { min: 4000000, max: 14000000 },
      "PCN License & Certifications": { min: 500000, max: 1500000 },
      "Security & Surveillance": { min: 300000, max: 800000 },
      "Refrigeration Units": { min: 800000, max: 2000000 },
      "Working Capital (3 months)": { min: 1200000, max: 4000000 }
    }
  },
  "Beauty Salon": {
    startup: { min: 1200000, max: 4000000, average: 2200000 },
    monthly: { min: 180000, max: 600000, average: 320000 },
    breakdown: {
      "Rent (3 months advance)": { min: 300000, max: 900000 },
      "Salon Equipment & Chairs": { min: 500000, max: 1500000 },
      "Beauty Products Inventory": { min: 200000, max: 800000 },
      "Hair Dryers & Styling Tools": { min: 300000, max: 800000 },
      "Business Registration": { min: 60000, max: 150000 },
      "Salon Branding & Signage": { min: 100000, max: 300000 },
      "Working Capital (3 months)": { min: 300000, max: 900000 }
    }
  },
  "Fast Food": {
    startup: { min: 3500000, max: 10000000, average: 6000000 },
    monthly: { min: 450000, max: 1200000, average: 700000 },
    breakdown: {
      "Rent (3 months advance)": { min: 600000, max: 1800000 },
      "Kitchen Equipment & Grills": { min: 1500000, max: 4000000 },
      "Furniture & Seating": { min: 600000, max: 1500000 },
      "Initial Food Supplies": { min: 400000, max: 1000000 },
      "Food Safety Licenses (NAFDAC, LASG)": { min: 200000, max: 500000 },
      "POS & Ordering System": { min: 250000, max: 600000 },
      "Working Capital (3 months)": { min: 800000, max: 2200000 }
    }
  },
  "Bakery": {
    startup: { min: 2800000, max: 8000000, average: 4500000 },
    monthly: { min: 320000, max: 900000, average: 520000 },
    breakdown: {
      "Rent (3 months advance)": { min: 450000, max: 1200000 },
      "Baking Ovens & Equipment": { min: 1200000, max: 4000000 },
      "Display Counters & Shelving": { min: 400000, max: 1000000 },
      "Initial Ingredients Stock": { min: 300000, max: 800000 },
      "Food Safety Certifications": { min: 150000, max: 400000 },
      "Packaging & Branding": { min: 100000, max: 300000 },
      "Working Capital (3 months)": { min: 600000, max: 1800000 }
    }
  },
  "Convenience Store": {
    startup: { min: 800000, max: 3000000, average: 1600000 },
    monthly: { min: 120000, max: 400000, average: 220000 },
    breakdown: {
      "Rent (3 months advance)": { min: 180000, max: 600000 },
      "Shelving & Storage Units": { min: 300000, max: 800000 },
      "Initial Product Inventory": { min: 400000, max: 1200000 },
      "POS & Cash Register": { min: 80000, max: 200000 },
      "Business Registration": { min: 50000, max: 100000 },
      "Store Security": { min: 60000, max: 150000 },
      "Working Capital (3 months)": { min: 200000, max: 600000 }
    }
  },
  "Supermarket/Grocery": {
    startup: { min: 10000000, max: 50000000, average: 25000000 },
    monthly: { min: 1200000, max: 4000000, average: 2200000 },
    breakdown: {
      "Rent (3 months advance)": { min: 1500000, max: 6000000 },
      "Supermarket Shelving & Checkouts": { min: 3000000, max: 12000000 },
      "Initial Product Inventory": { min: 5000000, max: 30000000 },
      "Refrigeration & Freezing Units": { min: 1500000, max: 5000000 },
      "Business Licenses & Permits": { min: 300000, max: 800000 },
      "Security & Surveillance System": { min: 500000, max: 1500000 },
      "Working Capital (3 months)": { min: 2000000, max: 7000000 }
    }
  },
  "Hardware Store": {
    startup: { min: 4000000, max: 15000000, average: 8000000 },
    monthly: { min: 500000, max: 1500000, average: 850000 },
    breakdown: {
      "Rent (3 months advance)": { min: 600000, max: 1800000 },
      "Storage Racks & Display": { min: 800000, max: 2500000 },
      "Initial Hardware Inventory": { min: 2000000, max: 9000000 },
      "Business Registration": { min: 100000, max: 250000 },
      "Security & Theft Prevention": { min: 200000, max: 600000 },
      "Delivery Vehicle (optional)": { min: 1500000, max: 4000000 },
      "Working Capital (3 months)": { min: 800000, max: 2500000 }
    }
  },
  "Book Store": {
    startup: { min: 2000000, max: 6000000, average: 3500000 },
    monthly: { min: 180000, max: 500000, average: 280000 },
    breakdown: {
      "Rent (3 months advance)": { min: 450000, max: 1200000 },
      "Bookshelves & Display Units": { min: 500000, max: 1200000 },
      "Initial Book Inventory": { min: 800000, max: 3000000 },
      "Reading Area Furniture": { min: 200000, max: 600000 },
      "Business Registration": { min: 70000, max: 150000 },
      "POS & Inventory System": { min: 100000, max: 250000 },
      "Working Capital (3 months)": { min: 400000, max: 1200000 }
    }
  },
  "Furniture Store": {
    startup: { min: 8000000, max: 30000000, average: 15000000 },
    monthly: { min: 700000, max: 2000000, average: 1100000 },
    breakdown: {
      "Rent (3 months advance - large space)": { min: 1200000, max: 3600000 },
      "Display Setup & Lighting": { min: 1500000, max: 4000000 },
      "Initial Furniture Inventory": { min: 5000000, max: 20000000 },
      "Delivery Vehicle & Logistics": { min: 1000000, max: 3000000 },
      "Business Registration": { min: 150000, max: 350000 },
      "Showroom Branding": { min: 200000, max: 500000 },
      "Working Capital (3 months)": { min: 1500000, max: 4500000 }
    }
  },
  "Jewelry Store": {
    startup: { min: 5000000, max: 20000000, average: 10000000 },
    monthly: { min: 400000, max: 1200000, average: 700000 },
    breakdown: {
      "Rent (3 months advance)": { min: 750000, max: 1800000 },
      "Security Vault & Display Cases": { min: 1500000, max: 5000000 },
      "Initial Jewelry Inventory": { min: 2500000, max: 12000000 },
      "Security System & Alarm": { min: 500000, max: 1500000 },
      "Business Registration": { min: 100000, max: 250000 },
      "Store Branding & Lighting": { min: 150000, max: 400000 },
      "Working Capital (3 months)": { min: 1000000, max: 3000000 }
    }
  },
  "Shoe Store": {
    startup: { min: 3000000, max: 10000000, average: 5500000 },
    monthly: { min: 250000, max: 800000, average: 450000 },
    breakdown: {
      "Rent (3 months advance)": { min: 600000, max: 1500000 },
      "Display Shelving & Seating": { min: 500000, max: 1200000 },
      "Initial Shoe Inventory": { min: 1500000, max: 6000000 },
      "Storage & Stock Management": { min: 200000, max: 500000 },
      "Business Registration": { min: 80000, max: 180000 },
      "Store Branding": { min: 120000, max: 320000 },
      "Working Capital (3 months)": { min: 600000, max: 1800000 }
    }
  },
  "Bank/Financial Services": {
    startup: { min: 20000000, max: 100000000, average: 50000000 },
    monthly: { min: 2000000, max: 8000000, average: 4000000 },
    breakdown: {
      "Rent (3 months advance - premium location)": { min: 3000000, max: 12000000 },
      "Banking Hall Furniture & Counters": { min: 5000000, max: 20000000 },
      "Security & Vault Systems": { min: 3000000, max: 15000000 },
      "Banking Technology & Software": { min: 5000000, max: 30000000 },
      "CBN Licensing & Compliance": { min: 2000000, max: 10000000 },
      "Staff Recruitment & Training": { min: 3000000, max: 12000000 },
      "Working Capital (3 months)": { min: 8000000, max: 30000000 }
    }
  }
};

// Default estimates for other business types
const DEFAULT_ESTIMATES = {
  startup: { min: 3000000, max: 10000000, average: 5500000 },
  monthly: { min: 350000, max: 1000000, average: 600000 },
  breakdown: {
    "Rent (3 months advance)": { min: 600000, max: 1800000 },
    "Equipment & Setup": { min: 1000000, max: 4000000 },
    "Initial Inventory/Supplies": { min: 800000, max: 3000000 },
    "Business Registration & Licenses": { min: 150000, max: 400000 },
    "Marketing & Branding": { min: 200000, max: 500000 },
    "Utilities & Technology": { min: 150000, max: 400000 },
    "Working Capital (3 months)": { min: 1000000, max: 3000000 }
  }
};

function haversine(p1, p2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(p2[0] - p1[0]);
  const dLon = toRad(p2[1] - p1[1]);
  const lat1 = toRad(p1[0]);
  const lat2 = toRad(p2[0]);

  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function StoreDensityMap() {
  const mapRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState("");
  const [analysisMode, setAnalysisMode] = useState("location");
  const [status, setStatus] = useState("");
  const [aiInsight, setAiInsight] = useState(null);
  const [clustersMeta, setClustersMeta] = useState([]);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [circles, setCircles] = useState([]);
  const [clusterMarkers, setClusterMarkers] = useState([]);
  const [allStores, setAllStores] = useState([]);
  const [activeCluster, setActiveCluster] = useState(null);
  const [bestLocation, setBestLocation] = useState(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [financialEstimate, setFinancialEstimate] = useState(null);
  

  // Load Google Maps script with proper async pattern
  // Load Google Maps script with proper async pattern
  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      console.error('❌ Google Maps API key is missing. Please set VITE_GOOGLE_MAPS_API_KEY in your .env file');
      setStatus('Error: Google Maps API key is missing');
      return;
    }

    // Check if Google Maps is already loaded and fully initialized
    if (window.google && window.google.maps && window.google.maps.Map) {
      console.log('✅ Google Maps already loaded');
      setMapsLoaded(true);
      initializeMap();
      return;
    }

    // Check if script is already loading
    if (window.googleMapsLoading) {
      const checkLoaded = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.Map) {
          clearInterval(checkLoaded);
          setMapsLoaded(true);
          initializeMap();
        }
      }, 100);
      return;
    }

    console.log('🗺️ Loading Google Maps API...');
    setStatus("Loading Google Maps...");
    window.googleMapsLoading = true;

    // Create script element with proper async loading
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('✅ Google Maps API script loaded, waiting for initialization...');
      
      // Wait for Google Maps to be fully initialized
      const checkInitialization = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.Map) {
          clearInterval(checkInitialization);
          console.log('✅ Google Maps fully initialized');
          setMapsLoaded(true);
          window.googleMapsLoading = false;
          initializeMap();
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkInitialization);
        if (!window.google || !window.google.maps || !window.google.maps.Map) {
          console.error('❌ Google Maps failed to initialize within 10 seconds');
          setStatus('Error: Google Maps failed to load');
          window.googleMapsLoading = false;
        }
      }, 10000);
    };
    
    script.onerror = () => {
      console.error('❌ Failed to load Google Maps API script');
      setStatus('Error: Failed to load Google Maps');
      window.googleMapsLoading = false;
    };

    document.head.appendChild(script);

    return () => {
      // Clean up markers and circles
      markers.forEach(marker => marker.setMap && marker.setMap(null));
      circles.forEach(circle => circle.setMap && circle.setMap(null));
      clusterMarkers.forEach(marker => marker.setMap && marker.setMap(null));
    };
  }, []);

  const initializeMap = () => {
    if (!window.google || !window.google.maps) {
      console.error('Google Maps not available');
      return;
    }

    const mapOptions = {
      center: { lat: 6.5244, lng: 3.3792 },
      zoom: 12,
      mapTypeId: 'roadmap',
      styles: [
        {
          "featureType": "poi.business",
          "stylers": [{ "visibility": "on" }]
        },
        {
          "featureType": "transit",
          "elementType": "labels.icon",
          "stylers": [{ "visibility": "off" }]
        }
      ]
    };

    try {
      const googleMap = new window.google.maps.Map(document.getElementById("map"), mapOptions);
      setMap(googleMap);
      mapRef.current = googleMap;
      setStatus("Ready - Enter a location to analyze");
    } catch (error) {
      console.error('Error initializing map:', error);
      setStatus('Error initializing map');
    }
  };

  // Function to get financial estimates
  const getFinancialEstimates = (businessType, clusterData, location = "Lagos") => {
    const estimates = FINANCIAL_ESTIMATES[businessType] || DEFAULT_ESTIMATES;
    
    // Location-based cost multipliers (Lagos is most expensive)
    const locationMultipliers = {
      "Lagos": 1.1,
      "Abuja": 1.09,
      "Port Harcourt": 1.04,
      "Ibadan": 0.95,
      "Kano": 0.9,
      "Benin": 0.85,
      "default": 1.0
    };
    
    let locationMultiplier = locationMultipliers[location] || locationMultipliers.default;
    
    // Adjust based on cluster density (high-density = premium location = higher costs)
    if (clusterData) {
      if (clusterData.densityScore > 75) locationMultiplier *= 1.25; // Prime commercial area
      else if (clusterData.densityScore > 50) locationMultiplier *= 1.1; // Good commercial area
      else if (clusterData.densityScore > 25) locationMultiplier *= 0.95; // Average area
      else locationMultiplier *= 0.8; // Developing area
    }

    const adjustedEstimates = {
      startup: {
        min: Math.round(estimates.startup.min * locationMultiplier),
        max: Math.round(estimates.startup.max * locationMultiplier),
        average: Math.round(estimates.startup.average * locationMultiplier)
      },
      monthly: {
        min: Math.round(estimates.monthly.min * locationMultiplier),
        max: Math.round(estimates.monthly.max * locationMultiplier),
        average: Math.round(estimates.monthly.average * locationMultiplier)
      },
      breakdown: Object.fromEntries(
        Object.entries(estimates.breakdown).map(([key, value]) => [
          key,
          {
            min: Math.round(value.min * locationMultiplier),
            max: Math.round(value.max * locationMultiplier)
          }
        ])
      ),
      locationMultiplier: locationMultiplier.toFixed(2)
    };

    return adjustedEstimates;
  };

  // Format currency in Naira
  const formatNaira = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Function to hide all individual business markers
  const hideAllMarkers = () => {
    markers.forEach(marker => marker.setMap(null));
  };

  // Function to show markers for a specific cluster
  const showClusterMarkers = (clusterStores) => { 
    // First hide all markers
    hideAllMarkers();
    
    // Then show only markers for this cluster
    const newMarkers = clusterStores.map(store => {
      const marker = new window.google.maps.Marker({
        position: { lat: store.lat, lng: store.lng },
        map: map,
        title: store.name,
        icon: {
          url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
        }
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-3 bg-white rounded-lg border border-gray-200 max-w-xs">
            <strong class="text-blue-600 text-base">${store.name}</strong><br/>
            <span class="text-gray-700 text-sm">${store.type} • ${store.size}</span><br/>
            ${store.rating ? `<span class="text-yellow-500 text-sm">⭐ ${store.rating} (${store.user_ratings_total} reviews)</span><br/>` : ''}
            <span class="text-gray-500 text-xs">${store.vicinity}</span>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      return marker;
    });

    setMarkers(newMarkers);
  };

  // Function to reset to cluster view (hide individual markers)
  const resetToClusterView = () => {
    hideAllMarkers();
    setActiveCluster(null);
    setBestLocation(null);
    
    // Reset map to show all clusters
    if (allStores.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      allStores.forEach(store => {
        bounds.extend(new window.google.maps.LatLng(store.lat, store.lng));
      });
      map.fitBounds(bounds);
    }
  };


  // Function to estimate business size
  function estimateBusinessSize(place) {
    if (place.types?.includes('shopping_mall') || place.types?.includes('department_store')) {
      return 'large';
    }
    if (place.types?.includes('supermarket') || place.types?.includes('furniture_store')) {
      return 'medium';
    }
    return 'small';
  }

  // Function to search Google Places
  async function searchGooglePlaces(location, radius = 3000) {
    try {
      const response = await fetch(
        `${API_BASE}/api/google/places/search?` +
        `lat=${location.lat}&` +
        `lng=${location.lng}&` +
        `radius=${radius}`
      );

      if (!response.ok) {
        throw new Error('Places search failed');
      }

      const data = await response.json();

      if (data.status === 'OK' && data.results) {
        return data.results.map(place => ({
          id: place.place_id,
          name: place.name,
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng,
          type: getBusinessType(place.types),
          size: estimateBusinessSize(place),
          rating: place.rating,
          user_ratings_total: place.user_ratings_total,
          price_level: place.price_level,
          vicinity: place.vicinity,
          raw: place
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Google Places API error:', error);
      return [];
    }
  }

  // Function to geocode address
  async function geocodeAddress(address) {
    try {
      console.log(`📍 Geocoding address: ${address}`);
      const response = await fetch(
        `${API_BASE}/api/google/geocode?address=${encodeURIComponent(address)}`
      );

      if (!response.ok) {
        throw new Error(`Geocoding request failed: ${response.status}`);
      }

      const data = await response.json();
      console.log('Geocoding response:', data);

      if (data.status === 'OK' && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
          formatted_address: data.results[0].formatted_address
        };
      } else {
        throw new Error(`Geocoding failed: ${data.status} - ${data.error_message || 'No results'}`);
      }
    } catch (error) {
      console.error('Google Geocoding error:', error);
      throw error;
    }
  }

  // Function to extract location name from address
  const extractLocationName = (address) => {
    if (!address) return "Lagos";
    
    const majorCities = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Kano", "Benin"];
    for (const city of majorCities) {
      if (address.toLowerCase().includes(city.toLowerCase())) {
        return city;
      }
    }
    return "Lagos"; // default
  };

  // Function to find best location for specific business
  function findBestLocationForBusiness(clusters, targetBusinessType) {
    if (!clusters.length || !targetBusinessType) return null;

    const targetTypes = businessTypeMapping[targetBusinessType] || [];
    
    let bestCluster = null;
    let bestScore = -1;

    clusters.forEach(cluster => {
      let score = 0;
      
      // Check for complementary businesses (positive)
      const complementaryScore = Object.keys(cluster.types)
        .filter(type => !targetTypes.includes(type))
        .reduce((sum, type) => sum + cluster.types[type], 0);
      
      // Check for direct competitors (negative if too many)
      const competitorCount = targetTypes.reduce((sum, type) => 
        sum + (cluster.types[type] || 0), 0);
      
      // Good density but not oversaturated
      const densityScore = Math.min(cluster.densityScore, 70); // Cap at 70 to avoid oversaturation
      
      // Calculate final score
      score = (complementaryScore * 0.4) + (densityScore * 0.4) - (competitorCount * 0.2);
      
      if (score > bestScore) {
        bestScore = score;
        bestCluster = cluster;
      }
    });

    return bestCluster;
  }

  async function analyzeLocation(address) {
    if (!mapsLoaded) {
      setStatus("Google Maps still loading...");
      return;
    }

    setStatus("Geocoding address...");
    setAiInsight(null);
    setClustersMeta([]);
    setActiveCluster(null);
    setBestLocation(null);
    setFinancialEstimate(null);

    try {
      const geo = await geocodeAddress(address);

      if (!geo) {
        setStatus("Location not found.");
        return;
      }

      const center = { lat: geo.lat, lng: geo.lng };
      map.setCenter(center);
      map.setZoom(13);

      // Clear existing markers and circles
      markers.forEach(marker => marker.setMap(null));
      circles.forEach(circle => circle.setMap(null));
      clusterMarkers.forEach(marker => marker.setMap(null));
      setMarkers([]);
      setCircles([]);
      setClusterMarkers([]);

      // Search for businesses using Google Places
      setStatus("Searching for businesses...");
      const fetchedStores = await searchGooglePlaces(center, 3000);
      setAllStores(fetchedStores);

      if (fetchedStores.length === 0) {
        setStatus("No businesses found in that area.");
        return;
      }

      setStatus(`Found ${fetchedStores.length} businesses. Analyzing...`);

      // NEW: Improved clustering with K-means
      const points = fetchedStores.map(store => [store.lat, store.lng]);

      // Determine optimal number of clusters (aim for 5, but adjust based on data)
      const targetClusters = Math.min(5, Math.max(2, Math.ceil(fetchedStores.length / 10)));
      const kmeans = new KMeans(targetClusters, 50);
      const clusters = kmeans.run(points);

      // Create store assignments
      const storeAssignments = new Array(fetchedStores.length).fill(-1);
      clusters.forEach((cluster, clusterIndex) => {
        cluster.forEach(point => {
          const storeIndex = points.findIndex(p => p[0] === point[0] && p[1] === point[1]);
          if (storeIndex !== -1) {
            storeAssignments[storeIndex] = clusterIndex;
          }
        });
      });

      // Handle any unassigned stores (assign to nearest cluster)
      for (let i = 0; i < storeAssignments.length; i++) {
        if (storeAssignments[i] === -1) {
          let minDistance = Infinity;
          let nearestCluster = 0;
          
          clusters.forEach((cluster, clusterIndex) => {
            if (cluster.length > 0) {
              const centroid = cluster.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]);
              centroid[0] /= cluster.length;
              centroid[1] /= cluster.length;
              
              const distance = haversine(points[i], centroid);
              if (distance < minDistance) {
                minDistance = distance;
                nearestCluster = clusterIndex;
              }
            }
          });
          
          storeAssignments[i] = nearestCluster;
          clusters[nearestCluster].push(points[i]);
        }
      }

      // Create clusters summary
      const clustersSummary = clusters.map((clusterPoints, idx) => {
        const clusterStores = fetchedStores.filter((store, storeIndex) => 
          storeAssignments[storeIndex] === idx
        );

        if (clusterStores.length === 0) {
          return null;
        }

        // Calculate centroid
        const latSum = clusterStores.reduce((sum, store) => sum + store.lat, 0);
        const lngSum = clusterStores.reduce((sum, store) => sum + store.lng, 0);
        const centroid = { 
          lat: latSum / clusterStores.length, 
          lng: lngSum / clusterStores.length 
        };

        // Calculate cluster radius
        const maxDist = Math.max(...clusterStores.map(store => 
          haversine([centroid.lat, centroid.lng], [store.lat, store.lng])
        ));
        const radiusMeters = Math.max(maxDist, 100);
        const areaKm2 = Math.PI * (radiusMeters / 1000) ** 2;
        const densityPerKm2 = clusterStores.length / Math.max(areaKm2, 0.0001);

        // Analyze store types and sizes
        const types = {};
        const sizes = {};
        clusterStores.forEach(store => {
          types[store.type] = (types[store.type] || 0) + 1;
          sizes[store.size] = (sizes[store.size] || 0) + 1;
        });

        return {
          id: idx + 1,
          centroid,
          radiusMeters,
          storeCount: clusterStores.length,
          densityPerKm2,
          densityScore: Math.round(Math.min(100, densityPerKm2 * 10)),
          types,
          sizes,
          stores: clusterStores,
        };
      }).filter(cluster => cluster !== null);

      // Sort clusters by store count (descending)
      clustersSummary.sort((a, b) => b.storeCount - a.storeCount);

      // Find best location if in business mode
      if (analysisMode === 'business' && selectedBusiness) {
        const bestCluster = findBestLocationForBusiness(clustersSummary, selectedBusiness);
        setBestLocation(bestCluster);
        
        if (bestCluster) {
          // Extract location name for cost calculation
          const locationName = extractLocationName(geo.formatted_address);
          const financialData = getFinancialEstimates(selectedBusiness, bestCluster, locationName);
          setFinancialEstimate(financialData);
          
          map.setCenter(bestCluster.centroid);
          map.setZoom(15);
          
          const bestLocationMarker = new window.google.maps.Marker({
            position: bestCluster.centroid,
            map: map,
            icon: {
              url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
              scaledSize: new window.google.maps.Size(32, 32),
              anchor: new window.google.maps.Point(16, 16)
            },
            title: `Best Location for ${selectedBusiness}`
          });
          
          setClusterMarkers(prev => [...prev, bestLocationMarker]);
        }
      }

      // Draw cluster circles and markers
      const newCircles = [];
      const newClusterMarkers = [];

      clustersSummary.forEach(cluster => {
        const isBestLocation = bestLocation && cluster.id === bestLocation.id;
        const circleColor = isBestLocation ? '#10B981' : '#3B82F6';
        const fillOpacity = isBestLocation ? 0.2 : 0.12;

        const circle = new window.google.maps.Circle({
          strokeColor: circleColor,
          strokeOpacity: 0.8,
          strokeWeight: isBestLocation ? 3 : 2,
          fillColor: circleColor,
          fillOpacity: fillOpacity,
          map: map,
          center: cluster.centroid,
          radius: cluster.radiusMeters,
        });

        newCircles.push(circle);

        // Cluster center marker
        const clusterMarker = new window.google.maps.Marker({
          position: cluster.centroid,
          map: map,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            fillColor: isBestLocation ? '#10B981' : '#3B82F6',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
            scale: 15
          },
          label: {
            text: cluster.id.toString(),
            color: '#FFFFFF',
            fontSize: '12px',
            fontWeight: 'bold'
          }
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div class="p-3 bg-white rounded-lg border border-gray-200">
              <strong class="text-blue-600 text-base">Cluster ${cluster.id}${isBestLocation ? ' ★ Recommended' : ''}</strong><br/>
              <span class="text-gray-700">Stores: ${cluster.storeCount}</span><br/>
              <span class="text-green-600">Density score: ${cluster.densityScore}</span><br/>
              <button onclick="window.showClusterDetails(${cluster.id})" class="mt-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm">
                View Stores
              </button>
            </div>
          `
        });

        window.clustersData = clustersSummary;

        clusterMarker.addListener('click', () => {
          infoWindow.open(map, clusterMarker);
          setClustersMeta([cluster]);
          
          map.setCenter(cluster.centroid);
          map.setZoom(15);
          showClusterMarkers(cluster.stores);
          setActiveCluster(cluster.id);
        });

        newClusterMarkers.push(clusterMarker);
      });

      setCircles(newCircles);
      setClusterMarkers(newClusterMarkers);

      if (!bestLocation) {
        const bounds = new window.google.maps.LatLngBounds();
        clustersSummary.forEach(cluster => {
          bounds.extend(new window.google.maps.LatLng(cluster.centroid.lat, cluster.centroid.lng));
        });
        map.fitBounds(bounds);
      }

      // AI Analysis
      try {
        setStatus("Requesting AI analysis...");
        const resp = await fetch(`${API_BASE}/api/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: { address, center, radiusMeters: 3000 },
            clusters: clustersSummary.map(c => ({
              id: c.id,
              centroid: c.centroid,
              storeCount: c.storeCount,
              types: c.types,
              sizes: c.sizes,
            })),
            analysisMode,
            businessType: selectedBusiness,
            bestLocation: bestLocation ? {
              id: bestLocation.id,
              centroid: bestLocation.centroid,
              score: bestLocation.densityScore
            } : null
          }),
        });

        if (resp.ok) {
          const body = await resp.json();
          setAiInsight(body.insight);
          setStatus("Analysis complete");
        } else {
          setStatus("AI request failed");
        }
      } catch (err) {
        console.error(err);
        setStatus("AI request error");
      }
    } catch (error) {
      console.error('Location analysis error:', error);
      setStatus(`Error: ${error.message}`);
    }
  }

  useEffect(() => {
    window.showClusterDetails = (clusterId) => {
      const cluster = window.clustersData?.find(c => c.id === clusterId);
      if (cluster && map) {
        map.setCenter(cluster.centroid);
        map.setZoom(15);
        showClusterMarkers(cluster.stores);
        setActiveCluster(clusterId);
        setClustersMeta([cluster]);
      }
    };

    return () => {
      delete window.showClusterDetails;
      delete window.clustersData;
    };
  }, [map]);

  const formatAiInsight = (raw) => {
    if (!raw) return "<p>No insight available.</p>";

    let html = "";
    const lines = raw.split('\n');
    let currentSection = '';
    let inSubsection = false;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      
      if (!line) {
        if (inSubsection) {
          inSubsection = false;
        }
        continue;
      }

      line = line.replace(/\*\*/g, '')
                .replace(/##/g, '')
                .replace(/\*/g, '')
                .replace(/\(ID:\s*\d+\)/g, '')
                .trim();

      // Skip instruction lines
      if (line.toLowerCase().includes('provide analysis') || 
          line.toLowerCase().includes('list') && line.toLowerCase().includes('advantages') ||
          line.toLowerCase().includes('rate the risk level') ||
          line.toLowerCase().includes('analyze retail concentration') ||
          line.toLowerCase().includes('identify') && line.toLowerCase().includes('traffic areas') ||
          line.toLowerCase().includes('highlight commercial corridors') ||
          line.length < 10) {
        continue;
      }

      // Handle MAIN SECTION HEADERS
      const mainSections = {
        'overall store density': 'Overall Store Density',
        'competitive intelligence': 'Competitive Intelligence', 
        'cluster highlights': 'Cluster Highlights',
        'store type and size breakdown': 'Store Type and Size Breakdown',
        'advantages and disadvantages': 'Advantages and Disadvantages',
        'risk assessment': 'Risk Assessment',
        'suggestions for market opportunities': 'Market Opportunities'
      };

      let isMainHeader = false;
      for (const [key, value] of Object.entries(mainSections)) {
        if (line.toLowerCase().includes(key) && line.length < 50) {
          html += `<h3 class="md:text-lg text-base font-bold mb-6 mt-8 text-primary border-b-2 border-primary pb-2">${value}</h3>`;
          currentSection = key;
          isMainHeader = true;
          break;
        }
      }
      if (isMainHeader) continue;

      // Handle SUBHEADINGS within sections
      const subheadings = {
        'competitive intelligence': [
          'dominant competitors',
          'competitive gaps',
          'differentiation strategies',
          'market positioning',
          'competitor analysis'
        ],
        'cluster highlights': [
          'cluster \\d+',
          'suitability analysis',
          'complementary businesses',
          'market gaps'
        ],
        'advantages and disadvantages': [
          'advantages',
          'disadvantages',
          'key benefits',
          'potential challenges'
        ],
        'risk assessment': [
          'risk factors',
          'mitigation strategies',
          'risk level'
        ],
        'suggestions for market opportunities': [
          'recommendations',
          'strategic suggestions',
          'actionable insights'
        ]
      };

      let isSubheading = false;
      if (currentSection && subheadings[currentSection]) {
        for (const pattern of subheadings[currentSection]) {
          const regex = new RegExp(pattern, 'i');
          if (regex.test(line) && line.length < 100) {
            html += `<h4 class="md:text-base text-sm font-semibold mb-4 mt-6 text-primary">${line}</h4>`;
            isSubheading = true;
            inSubsection = true;
            break;
          }
        }
      }
      if (isSubheading) continue;

      // Handle CLUSTER subheadings specifically
      if (currentSection === 'cluster highlights' && line.match(/cluster\s+\d+/i)) {
        html += `<h4 class="md:text-sm text-xs mb-4 mt-6 text-gray-400 px-3 py-2 rounded-lg">${line}</h4>`;
        continue;
      }

      // Handle bullet points
      if (line.startsWith('•') || line.startsWith('-')) {
        const bulletText = line.substring(1).trim();
        if (bulletText) {
          html += `<div class="flex items-start mb-3 ml-4">
            <span class="text-primary mr-3 mt-1 flex-shrink-0 text-lg">•</span>
            <span class="text-foreground md:text-sm text-xs leading-relaxed flex-1">${bulletText}</span>
          </div>`;
        }
        continue;
      }

      // Handle numbered lists
      if (/^\d+\./.test(line)) {
        const number = line.match(/^\d+/)[0];
        const listText = line.replace(/^\d+\.\s*/, '');
        html += `<div class="flex items-start mb-4 bp-3 rounded-lg border-[1px] px-2 py-3 border-blue-600">
          <span class="text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-1 flex-shrink-0">${number}</span>
          <span class="text-foreground md:text-sm text-xs leading-relaxed flex-1">${listText}</span>
        </div>`;
        continue;
      }

      // Handle regular paragraphs
      if (line.length > 40 && !line.match(/^\d+\./) && !line.startsWith('•') && !line.startsWith('-')) {
        html += `<p class="md:text-sm text-xs leading-relaxed mb-4 text-gray-400">${line}</p>`;
        continue;
      }
    }

    return html;
  };

  const handleAnalyze = () => {
    if (!mapsLoaded) {
      setStatus("Google Maps still loading...");
      return;
    }
    
    if (analysisMode === 'business' && !selectedBusiness) {
      setStatus("Please select a business type");
      return;
    }
    analyzeLocation(query || "Lagos, Nigeria");
  };

  // Financial Estimates Component
  const FinancialEstimates = ({ estimates, businessType, location }) => {
    if (!estimates) return null;

    return (
      <div className="mb-6 p-4 bg-gray-950 border-[1px] border-gray-700 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm">💰</span>
          </div>
          <h3 className="text-lg font-semibold text-blue-600">
            Financial Estimates for {businessType} in {location}
          </h3>
        </div>
        
        {/* Location Cost Indicator */}
        <div className="mb-4 p-2 bg-white rounded-lg border border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Location Cost Factor:</span>
            <span className={`font-semibold ${
              estimates.locationMultiplier > 1.2 ? 'text-red-600' : 
              estimates.locationMultiplier > 1 ? 'text-orange-600' : 'text-green-600'
            }`}>
              {estimates.locationMultiplier}x {estimates.locationMultiplier > 1 ? 'Above Average' : 'Below Average'}
            </span>
          </div>
        </div>
        
        {/* Startup Costs Summary */}
        <div className="mb-4">
          <h4 className="font-semibold text-blue-600 mb-2">Startup Investment Required</h4>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Minimum</div>
              <div className="font-bold text-green-600">{formatNaira(estimates.startup.min)}</div>
            </div>
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Recommended</div>
              <div className="font-bold text-blue-600">{formatNaira(estimates.startup.average)}</div>
            </div>
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Premium Setup</div>
              <div className="font-bold text-orange-600">{formatNaira(estimates.startup.max)}</div>
            </div>
          </div>
        </div>

        {/* Monthly Operating Costs */}
        <div className="mb-4">
          <h4 className="font-semibold text-blue-600 mb-2">Monthly Operating Costs</h4>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Basic</div>
              <div className="font-bold text-green-600">{formatNaira(estimates.monthly.min)}</div>
            </div>
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Standard</div>
              <div className="font-bold text-blue-600">{formatNaira(estimates.monthly.average)}</div>
            </div>
            <div className="text-center p-2 bg-white rounded border border-gray-200">
              <div className="text-xs text-gray-600">Premium</div>
              <div className="font-bold text-orange-600">{formatNaira(estimates.monthly.max)}</div>
            </div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="mb-4">
          <h4 className="font-semibold text-blue-600 mb-2">Detailed Cost Breakdown</h4>
          <div className="space-y-2 text-sm">
            {Object.entries(estimates.breakdown).map(([category, range]) => (
              <div key={category} className="flex justify-between items-center bg-white p-2 rounded border border-gray-200">
                <span className="text-gray-700 flex-1">{category}</span>
                <span className="font-medium text-blue-600 text-right">
                  {formatNaira(range.min)} - {formatNaira(range.max)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="analytics-container flex flex-col lg:flex-row min-h-screen">
      {/* Main Content Area */}
      <div className="flex flex-col w-full lg:w-3/5 lg:fixed lg:left-0 lg:top-0 lg:h-screen">
        {/* Controls Panel */}
        <div className="analytics-panel m-4 md:p-6 p-3 fade-in">
          {/* Mode Toggle */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2 w-4/6 mx-auto">
              <div className="flex bg-gray-200 rounded-xl p-2 w-full">
                <button
                  onClick={() => {
                    setAnalysisMode('location');
                    setSelectedBusiness('');
                    setBestLocation(null);
                    setFinancialEstimate(null);
                  }}
                  className={`px-3 py-2 text-sm rounded-xl transition-colors w-1/2 ${
                    analysisMode === 'location' 
                      ? 'bg-white text-[#009DFF] shadow-sm' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Location Only
                </button>
                <button
                  onClick={() => setAnalysisMode('business')}
                  className={`px-3 py-2 text-sm rounded-xl transition-colors w-1/2 ${
                    analysisMode === 'business' 
                      ? 'bg-white text-[#009DFF] shadow-sm' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Location + Business
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-center flex-col sm:flex-row gap-4 items-center">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter location (e.g., Yaba, Lagos)"
              className="analytics-input flex-1 max-w-md"
              disabled={!mapsLoaded}
            />
            
            {analysisMode === 'business' && (
              <select
                value={selectedBusiness}
                onChange={(e) => setSelectedBusiness(e.target.value)}
                className="analytics-input flex-1 max-w-md"
                disabled={!mapsLoaded}
              >
                <option value="">Select business type</option>
                {BUSINESS_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            )}
            
            <button
              onClick={handleAnalyze}
              className="bg-[#009DFF] rounded-xl md:px-6 md:py-3 md:text-base text-sm px-3 py-2"
              disabled={!mapsLoaded}
            >
              {!mapsLoaded ? "Loading Maps..." : "Analyze Location"}
            </button>
            {activeCluster && (
              <button
                onClick={resetToClusterView}
                className="analytics-button bg-gray-500 hover:bg-gray-600 md:px-4 md:py-3 md:text-base text-sm px-3 py-2"
              >
                Back to Clusters
              </button>
            )}
          </div>
          {status && (
            <div className="analytics-status mt-4 text-center">
              <div className="inline-flex items-center gap-2">
                {status.includes("...") && (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                )}
                {status}
              </div>
            </div>
          )}
        </div>

        {/* Map Container */}
        <div className="p-4 pb-6 md:w-5/6 mx-auto w-11/12">
          <div id="map" className="h-full min-h-[300px] md:min-h-[500px] slide-up" />
          {!mapsLoaded && (
            <div className="absolute inset-0 bg-gray-100 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-gray-600">Loading Google Maps...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:hidden h-4"></div>

      {/* Sidebar */}
      <div className="lg:w-2/5 w-full lg:ml-auto bg-surface lg:border-l border-border lg:custom-scrollbar lg:overflow-y-auto lg:h-screen">
        <button className="bg-[#212121] border-b text-[#009DFF] border-l border-[#009DFF] text-center w-[35%] py-2 ml-[65%] mt-2 rounded-sm">
          <a href="/generate-business-plan">Generate Business Plan</a>
        </button>
        <div className="p-6">
          {/* Best Location Recommendation */}
          {bestLocation && analysisMode === 'business' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">★</span>
                </div>
                <h3 className="text-lg font-semibold text-green-800">Recommended Location</h3>
              </div>
              <p className="text-green-700 text-sm mb-2">
                Cluster {bestLocation.id} is the best area for your <strong>{selectedBusiness}</strong>
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-green-600 font-medium">Density Score:</span>
                  <span className="ml-1">{bestLocation.densityScore}/100</span>
                </div>
                <div>
                  <span className="text-green-600 font-medium">Total Stores:</span>
                  <span className="ml-1">{bestLocation.storeCount}</span>
                </div>
              </div>
            </div>
          )}

          {/* AI Insights Section */}
          <div className="mb-8">
            <h2 className="heading-xl mb-6 fade-in">
              {analysisMode === 'business' && selectedBusiness 
                ? `AI Analysis: ${selectedBusiness}` 
                : 'AI Market Insights'
              }
            </h2>
            {aiInsight ? (
              <div className="insight-panel fade-in">
                <div 
                  className="text-body prose prose-sm max-w-none" 
                  dangerouslySetInnerHTML={{ __html: formatAiInsight(aiInsight) }} 
                />
              </div>
            ) : (
              <div className="insight-card fade-in">
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-elevated flex items-center justify-center">
                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-caption">
                    {analysisMode === 'business' 
                      ? 'Select a business type and location to get AI-powered insights' 
                      : 'Enter a location and click "Analyze Location" to get AI-powered market insights'
                    }
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Financial Estimates */}
          {financialEstimate && analysisMode === 'business' && (
            <FinancialEstimates 
              estimates={financialEstimate} 
              businessType={selectedBusiness}
              location={query || "Lagos"}
            />
          )}

          {/* Cluster Analysis Section */}
          <div className="">
            <h3 className="heading-lg mb-6 fade-in">Cluster Analysis</h3>
            {clustersMeta.length === 0 ? (
              <div className="insight-card fade-in">
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-elevated flex items-center justify-center">
                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-caption">Click on cluster markers in the map to view detailed analysis here.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {clustersMeta.map((c) => (
                  <div key={c.id} className="cluster-card slide-up">
                    <div className="flex items-center justify-between mb-4">
                      <div className="data-label text-lg">Cluster {c.id}</div>
                      <div className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                        {c.storeCount} Stores
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-foreground text-sm">Density Score</span>
                          <span className="data-metric text-lg">{c.densityScore}/100</span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill" 
                            style={{width: `${c.densityScore}%`}}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="data-label mb-3">Store Categories</div>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(c.types).map(([k, v]) => (
                            <span key={k} className="store-tag">
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="data-label mb-3">Size Distribution</div>
                        <div className="grid grid-cols-3 gap-2">
                          {Object.entries(c.sizes).map(([size, count]) => (
                            <div key={size} className="text-center p-2 bg-surface rounded-lg">
                              <div className="text-xs text-muted-foreground capitalize">{size}</div>
                              <div className="text-lg font-bold text-foreground">{count}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => window.showClusterDetails(c.id)}
                        className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                      >
                        View {c.storeCount} Stores in this Cluster
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}