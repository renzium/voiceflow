// Keep Metro (the native bundler) out of the separate web app in ./web.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const webDir = path.join(__dirname, "web").replace(/[/\\]/g, "[/\\\\]");
config.resolver.blockList = [new RegExp(`^${webDir}[/\\\\].*`)];

module.exports = config;
