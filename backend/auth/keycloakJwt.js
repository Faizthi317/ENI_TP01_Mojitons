const { createRemoteJWKSet, jwtVerify } = require("jose");

const REALM = process.env.KEYCLOAK_REALM;
const KEYCLOAK_URL = process.env.KEYCLOAK_URL;
const AUDIENCE = process.env.KEYCLOAK_AUDIENCE || process.env.KEYCLOAK_CLIENT_ID;

if (!KEYCLOAK_URL || !REALM) {
  throw new Error("Missing KEYCLOAK_URL or KEYCLOAK_REALM environment variables");
}

const ISSUER = `${KEYCLOAK_URL}/realms/${REALM}`;
const JWKS = createRemoteJWKSet(new URL(`${ISSUER}/protocol/openid-connect/certs`));

async function verifyToken(token) {
  const verifyOptions = { issuer: ISSUER };
  if (AUDIENCE) {
    verifyOptions.audience = AUDIENCE;
  }

  const { payload } = await jwtVerify(token, JWKS, verifyOptions);
  return payload;
}

function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const [type, token] = h.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  verifyToken(token)
    .then((payload) => {
      req.user = payload;
      next();
    })
    .catch(() => res.status(401).json({ error: "Invalid token" }));
}

module.exports = { requireAuth };