import { initFederation } from '@angular-architects/native-federation';

// Initialize federation without declaring Webpack remotes
// Webpack remotes are loaded dynamically via script tags in components
initFederation({
  // No remotes declared here - using dynamic script loading for Webpack MF
})
  .catch(err => console.error(err))
  .then(_ => import('./bootstrap'))
  .catch(err => console.error(err));
