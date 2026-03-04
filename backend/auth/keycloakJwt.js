const { createRemoteJWKSet, jwtVerify } = require("jose");

const REALM = process.env.KEYCLOAK_REALM;
const ISSUER = `${process.env.KEYCLOAK_URL}/realms/${REALM}`;
const JWKS = createRemoteJWKSet(new URL(`${ISSUER}/protocol/openid-connect/certs`));

async function verifyToken(token) {
  const { payload } = await jwtVerify(token, JWKS, { issuer: ISSUER });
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