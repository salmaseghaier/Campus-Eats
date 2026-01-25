const fs = require('fs');
const path = require('path');

// Read .env file
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

if (!fs.existsSync(envPath)) {
  console.error('.env file not found!');
  console.log('Please copy .env.example to .env and fill in your Firebase credentials.');
  process.exit(1);
}

// Parse .env file
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const [key, ...valueParts] = trimmed.split('=');
    if (key && valueParts.length > 0) {
      envVars[key.trim()] = valueParts.join('=').trim();
    }
  }
});

// Validate required variables
const requiredVars = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
  'FIREBASE_MEASUREMENT_ID'
];

const missingVars = requiredVars.filter(v => !envVars[v] || envVars[v].includes('your-'));
if (missingVars.length > 0) {
  console.error('Missing or incomplete environment variables:');
  missingVars.forEach(v => console.error(`   - ${v}`));
  process.exit(1);
}

// Generate environment.ts
const envTsContent = `export const environment = {
  production: false,
  firebaseConfig: {
    apiKey: "${envVars.FIREBASE_API_KEY}",
    authDomain: "${envVars.FIREBASE_AUTH_DOMAIN}",
    projectId: "${envVars.FIREBASE_PROJECT_ID}",
    storageBucket: "${envVars.FIREBASE_STORAGE_BUCKET}",
    messagingSenderId: "${envVars.FIREBASE_MESSAGING_SENDER_ID}",
    appId: "${envVars.FIREBASE_APP_ID}",
    measurementId: "${envVars.FIREBASE_MEASUREMENT_ID}"
  }
};
`;

// Generate environment.prod.ts
const envProdTsContent = `export const environment = {
  production: true,
  firebaseConfig: {
    apiKey: "${envVars.FIREBASE_API_KEY}",
    authDomain: "${envVars.FIREBASE_AUTH_DOMAIN}",
    projectId: "${envVars.FIREBASE_PROJECT_ID}",
    storageBucket: "${envVars.FIREBASE_STORAGE_BUCKET}",
    messagingSenderId: "${envVars.FIREBASE_MESSAGING_SENDER_ID}",
    appId: "${envVars.FIREBASE_APP_ID}",
    measurementId: "${envVars.FIREBASE_MEASUREMENT_ID}"
  }
};
`;

// Write files
const envTsPath = path.join(__dirname, '..', 'src', 'environments', 'environment.ts');
const envProdTsPath = path.join(__dirname, '..', 'src', 'environments', 'environment.prod.ts');

fs.writeFileSync(envTsPath, envTsContent, 'utf8');
fs.writeFileSync(envProdTsPath, envProdTsContent, 'utf8');

console.log('Environment files generated successfully!');
console.log('   - src/environments/environment.ts');
console.log('   - src/environments/environment.prod.ts');
