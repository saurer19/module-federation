// Bootstrap the Angular application
// Remote modules are loaded dynamically via script tags in components using Webpack Module Federation
import('./bootstrap')
  .catch(err => console.error(err));
