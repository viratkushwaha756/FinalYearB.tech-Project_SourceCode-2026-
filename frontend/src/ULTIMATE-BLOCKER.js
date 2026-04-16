// ULTIMATE-BLOCKER.js - Blocks EVERYTHING
console.log("🔒 ULTIMATE BLOCKER ACTIVATED - NO API CALLS WILL WORK");

// 1. Block ALL fetch
const originalFetch = window.fetch;
window.fetch = function(url, options) {
  console.log("🔒 fetch attempted:", url);
  
  if (url && (url.toString().includes('/api/properties') || url.toString().includes('/properties'))) {
    console.error("❌ BLOCKED fetch to properties API");
    return Promise.resolve(new Response(JSON.stringify({
      success: true,
      count: 0,
      data: []
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }));
  }
  
  return originalFetch.call(this, url, options);
};

// 2. Block ALL XHR
const OriginalXHR = window.XMLHttpRequest;
window.XMLHttpRequest = function() {
  const xhr = new OriginalXHR();
  
  const originalOpen = xhr.open;
  xhr.open = function(method, url) {
    console.log("🔒 XHR attempted:", method, url);
    
    if (url && (url.toString().includes('/api/properties') || url.toString().includes('/properties'))) {
      console.error("❌ BLOCKED XHR to properties API");
      
      const originalSend = xhr.send;
      xhr.send = function() {
        setTimeout(() => {
          xhr.readyState = 4;
          xhr.status = 200;
          xhr.responseText = JSON.stringify({ success: true, count: 0, data: [] });
          if (xhr.onload) xhr.onload();
          if (xhr.onreadystatechange) xhr.onreadystatechange();
        }, 0);
      };
    }
    
    return originalOpen.apply(this, arguments);
  };
  
  return xhr;
};

// 3. Block axios if it exists
if (window.axios) {
  console.log("🔒 Blocking axios...");
  
  const methods = ['get', 'post', 'put', 'delete', 'patch', 'request'];
  methods.forEach(method => {
    if (window.axios[method]) {
      const original = window.axios[method];
      window.axios[method] = function(...args) {
        const url = typeof args[0] === 'string' ? args[0] : args[0]?.url;
        console.log("🔒 axios attempted:", method, url);
        
        if (url && (url.toString().includes('/api/properties') || url.toString().includes('/properties'))) {
          console.error("❌ BLOCKED axios." + method + " to properties API");
          return Promise.resolve({
            data: { success: true, count: 0, data: [] },
            status: 200
          });
        }
        
        return original.apply(this, args);
      };
    }
  });
}

console.log("✅ ULTIMATE BLOCKER READY - All property API calls blocked");
