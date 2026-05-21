
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const crypto = require('crypto'); // Native Node Module
const https = require('https');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data', 'database.json');
const DATA_DIR = path.join(__dirname, 'data');

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Allow large payloads

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure database file exists
if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
        sessions: [],
        settings: {},
        users: [],
        logs: []
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

// --- HELPER: GOOGLE TOKEN GENERATOR (Native Node) ---
function base64url(source) {
    let encodedSource = Buffer.from(source).toString('base64');
    encodedSource = encodedSource.replace(/=+$/, '');
    encodedSource = encodedSource.replace(/\+/g, '-');
    encodedSource = encodedSource.replace(/\//g, '_');
    return encodedSource;
}

async function getGoogleAccessToken(serviceAccountJson) {
    try {
        const credentials = typeof serviceAccountJson === 'string' 
            ? JSON.parse(serviceAccountJson) 
            : serviceAccountJson;

        const now = Math.floor(Date.now() / 1000);
        const expiry = now + 3600; // 1 hour

        const header = {
            alg: 'RS256',
            typ: 'JWT'
        };

        const claimSet = {
            iss: credentials.client_email,
            scope: 'https://www.googleapis.com/auth/cloud-platform',
            aud: 'https://oauth2.googleapis.com/token',
            exp: expiry,
            iat: now
        };

        const encodedHeader = base64url(JSON.stringify(header));
        const encodedClaimSet = base64url(JSON.stringify(claimSet));
        const signatureInput = `${encodedHeader}.${encodedClaimSet}`;

        const signer = crypto.createSign('RSA-SHA256');
        signer.update(signatureInput);
        const signature = base64url(signer.sign(credentials.private_key));
        const jwt = `${signatureInput}.${signature}`;

        // Exchange JWT for Access Token
        return new Promise((resolve, reject) => {
            const postData = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`;
            
            const req = https.request({
                hostname: 'oauth2.googleapis.com',
                port: 443,
                path: '/token',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': postData.length
                }
            }, (res) => {
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        const result = JSON.parse(data);
                        resolve(result.access_token);
                    } else {
                        reject(new Error(`Google Auth Failed: ${data}`));
                    }
                });
            });

            req.on('error', (e) => reject(e));
            req.write(postData);
            req.end();
        });

    } catch (e) {
        throw new Error(`Token Generation Error: ${e.message}`);
    }
}

// --- API ENDPOINTS ---

// GET: Retrieve all data
app.get('/api/storage', (req, res) => {
    try {
        const rawData = fs.readFileSync(DATA_FILE, 'utf8');
        const jsonData = JSON.parse(rawData);
        res.json(jsonData);
    } catch (err) {
        console.error("Read Error:", err);
        res.status(500).json({ error: "Failed to read database" });
    }
});

// POST: Save data
app.post('/api/storage', (req, res) => {
    try {
        const { key, value } = req.body;
        const rawData = fs.readFileSync(DATA_FILE, 'utf8');
        let db = JSON.parse(rawData);

        if (key && value !== undefined) {
            db[key] = value;
        } else {
            db = { ...db, ...req.body };
        }

        fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
        console.log(`[SERVER] Saved data for key: ${key || 'FULL_DB'}`);
        res.json({ success: true });
    } catch (err) {
        console.error("Write Error:", err);
        res.status(500).json({ error: "Failed to save database" });
    }
});

// POST: Generate Vertex Token (NEW)
app.post('/api/auth/vertex', async (req, res) => {
    try {
        const { serviceAccountJson } = req.body;
        if (!serviceAccountJson) {
            return res.status(400).json({ error: "Missing Service Account JSON" });
        }
        
        console.log("[AUTH] Generating Google Access Token...");
        const token = await getGoogleAccessToken(serviceAccountJson);
        console.log("[AUTH] Token Generated Successfully.");
        
        res.json({ access_token: token });
    } catch (e) {
        console.error("[AUTH] Error:", e.message);
        res.status(500).json({ error: e.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`-----------------------------------------------`);
    console.log(`MYND CORE PERSISTENCE SERVER RUNNING ON PORT ${PORT}`);
    console.log(`- Storage: ${DATA_FILE}`);
    console.log(`- Auth: /api/auth/vertex endpoint active`);
    console.log(`-----------------------------------------------`);
});
