export interface PhishingFeatures {
  urlLength: number;
  numDots: number;
  numHyphens: number;
  numSlashes: number;
  hasAtSymbol: number;
  isHttps: number;
  hasSuspiciousKeyword: number;
  hasIpInUrl: number;
  isShortened: number;
  isSafeDomain: number;
}

export interface PredictionResult {
  url: string;
  status: 'safe' | 'suspicious' | 'phishing';
  confidence: number;
  riskScore: number; // 0 - 100
  warnings: string[];
  features: PhishingFeatures;
}

/**
 * Extracts raw features directly from the user's URL.
 */
export function extractFeatures(url: string): PhishingFeatures {
  const lowerUrl = url.toLowerCase();
  
  // Expanded keywords targeting financial and credential theft
  const suspiciousKeywords = [
    'login', 'secure', 'bank', 'verify', 'account', 'update', 
    'auth', 'admin', 'service', 'support', 'recovery', 'password', 'wallet',
    'confirm', 'billing', 'invoice', 'payment', 'security', 'signin', 'verification'
  ];
  
  const brandNames = ['apple', 'microsoft', 'google', 'amazon', 'facebook', 'netflix', 'chase', 'wellsfargo', 'paypal', 'stripe', 'instagram', 'github'];
  
  let hostname = lowerUrl;
  try {
     const parsed = new URL(lowerUrl.startsWith('http') ? lowerUrl : `http://${lowerUrl}`);
     hostname = parsed.hostname;
  } catch (e) {
     // fallback
  }

  // Whitelist of common safe domains to reduce false positives
  const safeDomains = [
    'google.com', 'youtube.com', 'facebook.com', 'twitter.com', 'instagram.com',
    'linkedin.com', 'apple.com', 'microsoft.com', 'github.com', 'amazon.com',
    'netflix.com', 'chase.com', 'wellsfargo.com', 'paypal.com', 'stripe.com',
    'gmail.com', 'yahoo.com', 'outlook.com', 'office.com', 'wikipedia.org',
    'reddit.com', 'bing.com', 'weather.com', 'docs.stripe.com', 'vscode.dev'
  ];
  const isSafeDomain = safeDomains.some(safe => hostname === safe || hostname.endsWith('.' + safe)) ? 1 : 0;

  // Keyword flags
  let hasSuspiciousKeyword = 0;
  if (!isSafeDomain) {
     // Target keywords mimicking brands or auth flows directly in the domain
     const hasKeywordInHostname = suspiciousKeywords.some(kw => hostname.includes(kw));
     const hasBrandInHostname = brandNames.some(b => hostname.includes(b));
     
     if (hasKeywordInHostname || hasBrandInHostname) {
         hasSuspiciousKeyword = 1;
     } else {
         // Heavy auth keywords in the path
         const heavyKeywords = ['login', 'verify', 'update-account', 'auth', 'billing'];
         if (heavyKeywords.some(kw => lowerUrl.includes(kw))) {
             hasSuspiciousKeyword = 1;
         }
     }
  }
  
  const ipPattern = /(?:[0-9]{1,3}\.){3}[0-9]{1,3}/;
  const hasIpInUrl = ipPattern.test(hostname) ? 1 : 0;
  
  const shorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd', 'buff.ly', 't.me', 'cutt.ly', 'rebrand.ly'];
  const isShortened = shorteners.some(short => hostname.includes(short)) ? 1 : 0;

  return {
    urlLength: url.length,
    numDots: (hostname.match(/\./g) || []).length, // Only count dots in hostname
    numHyphens: (hostname.match(/-/g) || []).length, // Only count hyphens in hostname
    numSlashes: (url.match(/\//g) || []).length,
    hasAtSymbol: url.includes('@') ? 1 : 0,
    isHttps: lowerUrl.startsWith('https://') ? 1 : 0,
    hasSuspiciousKeyword: hasSuspiciousKeyword,
    hasIpInUrl: hasIpInUrl,
    isShortened: isShortened,
    isSafeDomain: isSafeDomain
  };
}

/**
 * Simulates an ML Model pipeline using a weighted heuristic function.
 */
export function predictPhishing(url: string): PredictionResult {
  const features = extractFeatures(url);
  const warnings: string[] = [];
  
  let riskScore = 0; // Starts at 0, max 100

  if (features.isSafeDomain) {
    // Highly trusted domains bypass most heuristic checks
    riskScore = 0;
  } else {
    // 1. URL Length Base Risk (Longer URLs mask domains)
    if (features.urlLength > 75) {
      riskScore += 15;
      warnings.push("URL is very long (often used to hide the real website name)");
    } else if (features.urlLength > 50) {
      riskScore += 5;
    }

    if (features.isHttps === 0) {
      riskScore += 15;
      warnings.push("Not secure (missing HTTPS). Data can be easily intercepted.");
    }

    if (features.numHyphens >= 2) {
      riskScore += 30;
      warnings.push("Multiple hyphens in domain (scammers use these to fake real names like 'paypal-secure-login')");
    } else if (features.numHyphens === 1) {
      riskScore += 10;
    }
    
    if (features.numDots >= 3) {
      riskScore += 30;
      warnings.push("Multiple subdomains (often used to fake a trusted website address)");
    } else if (features.numDots === 2) {
      riskScore += 10;
    }

    if (features.hasAtSymbol === 1) {
      riskScore += 50;
      warnings.push("Contains an '@' symbol (often used to secretly redirect you to a scam site)");
    }

    if (features.hasIpInUrl === 1) {
      riskScore += 70;
      warnings.push("Uses an IP address instead of a real name (highly suspicious)");
    }

    if (features.isShortened === 1) {
      riskScore += 50;
      warnings.push("Uses a URL shortener (hides where the link actually goes)");
    }

    if (features.hasSuspiciousKeyword === 1) {
      riskScore += 55;
      warnings.push("Contains words or brand names often used in scams (e.g., 'login', 'verify', or 'paypal')");
    }
  }

  // Baseline adjustment and bounds
  riskScore = Math.min(100, Math.max(0, riskScore));
  
  let status: 'safe' | 'suspicious' | 'phishing' = 'safe';
  if (riskScore >= 60) {
    status = 'phishing';
  } else if (riskScore >= 35) {
    status = 'suspicious';
  }
  
  const distanceFromThreshold = Math.abs(riskScore - 50);
  const confidence = 0.5 + (distanceFromThreshold / 100);

  return {
    url,
    status,
    confidence,
    riskScore,
    warnings,
    features,
  };
}
