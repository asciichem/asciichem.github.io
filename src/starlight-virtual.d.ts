// Starlight 0.43 no longer ships the ambient declarations for its
// virtual modules (virtual.d.ts was dropped from the package while the
// modules are still served by the integration); declare the one the
// Header override imports.
declare module "virtual:starlight/user-config" {
  const config: import("@astrojs/starlight/types").StarlightConfig;
  export default config;
}
