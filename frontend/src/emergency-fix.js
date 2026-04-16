// Emergency fix for service worker issues
console.log('🚨 EMERGENCY SERVICE WORKER FIX ACTIVATED');

// 1. Immediately block ALL service workers
if ('serviceWorker' in navigator) {
  // Replace the register function immediately
  navigator.serviceWorker.register = () => {
    console.error('🚫 EMERGENCY BLOCK: Service worker registration prevented');
    return Promise.reject(new Error('SERVICE WORKERS DISABLED'));
  };
  
  // Force unregister any that exist
  navigator.serviceWorker.getRegistrations().then(regs => {
    regs.forEach(reg => {
      console.log('🗑️ EMERGENCY Unregister:', reg.scope);
      reg.unregister();
    });
  });
  
  // Disable controller
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({command: 'terminate'});
  }
}

// 2. Override fetch to bypass service worker
const originalFetch = window.fetch;
window.fetch = function(url, options) {
  // Force no-cors for localhost API calls
  if (typeof url === 'string' && url.includes('localhost:5000')) {
    const newOptions = {
      ...options,
      mode: 'cors',
      credentials: 'omit'
    };
    console.log('🔧 Fetch override for:', url);
    return originalFetch.call(window, url, newOptions);
  }
  return originalFetch.call(window, url, options);
};

console.log('✅ Emergency fix applied');