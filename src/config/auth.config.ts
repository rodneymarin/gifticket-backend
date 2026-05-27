const authConfig = {
	jwtKey: process.env.JWT_KEY || "",
	jwtExpiration: process.env.JWT_EXPIRATION || "24h",
	jwtRefreshKey: process.env.JWT_REFRESH_KEY || "",
	jwtRefreshExpiration: process.env.JWT_REFRESH_EXPIRATION || "72h"
};

export default authConfig;