var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),s=(e,n)=>{let r={};for(var i in e)t(r,i,{get:e[i],enumerable:!0});return n||t(r,Symbol.toStringTag,{value:`Module`}),r},c=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(var c=r(i),l=0,u=c.length,d;l<u;l++)d=c[l],!a.call(e,d)&&d!==o&&t(e,d,{get:(e=>i[e]).bind(null,d),enumerable:!(s=n(i,d))||s.enumerable});return e},l=(n,r,o)=>(o=n==null?{}:e(i(n)),c(r||!n||!n.__esModule||!a.call(n,`default`)?t(o,`default`,{value:n,enumerable:!0}):o,n));(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var u=o((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator;function h(e){return typeof e!=`object`||!e?null:(e=m&&e[m]||e[`@@iterator`],typeof e==`function`?e:null)}var g={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},_=Object.assign,v={};function y(e,t,n){this.props=e,this.context=t,this.refs=v,this.updater=n||g}y.prototype.isReactComponent={},y.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},y.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function b(){}b.prototype=y.prototype;function x(e,t,n){this.props=e,this.context=t,this.refs=v,this.updater=n||g}var S=x.prototype=new b;S.constructor=x,_(S,y.prototype),S.isPureReactComponent=!0;var C=Array.isArray;function w(){}var T={H:null,A:null,T:null,S:null},E=Object.prototype.hasOwnProperty;function D(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function O(e,t){return D(e.type,t,e.props)}function ee(e){return typeof e==`object`&&!!e&&e.$$typeof===t}function k(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}var A=/\/+/g;function te(e,t){return typeof e==`object`&&e&&e.key!=null?k(``+e.key):t.toString(36)}function ne(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(w,w):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function j(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,j(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+te(e,0):a,C(o)?(i=``,c!=null&&(i=c.replace(A,`$&/`)+`/`),j(o,r,i,``,function(e){return e})):o!=null&&(ee(o)&&(o=O(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(A,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(C(e))for(var u=0;u<e.length;u++)a=e[u],s=l+te(a,u),c+=j(a,r,i,s,o);else if(u=h(e),typeof u==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+te(a,u++),c+=j(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return j(ne(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function re(e,t,n){if(e==null)return e;var r=[],i=0;return j(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function ie(e){if(e._status===-1){var t=e._result,n=t();n.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t,n.status===void 0&&(n.status=`fulfilled`,n.value=t))},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t,n.status===void 0&&(n.status=`rejected`,n.reason=t))}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var ae=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function oe(e){var t=T.T,n={};n.types=t===null?null:t.types,T.T=n;try{var r=e(),i=T.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(w,ae)}catch(e){ae(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),T.T=t}}function se(e){var t=T.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else oe(se.bind(null,e))}var ce={map:re,forEach:function(e,t,n){re(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return re(e,function(){t++}),t},toArray:function(e){return re(e,function(e){return e})||[]},only:function(e){if(!ee(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=ce,e.Component=y,e.Fragment=r,e.Profiler=a,e.PureComponent=x,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=T,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return T.H.useMemoCache(e)}},e.addTransitionType=se,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=_({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!E.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return D(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)E.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)i[r]===void 0&&(i[r]=o[r]);return D(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=ee,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:ie}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=oe,e.unstable_useCacheRefresh=function(){return T.H.useCacheRefresh()},e.use=function(e){return T.H.use(e)},e.useActionState=function(e,t,n){return T.H.useActionState(e,t,n)},e.useCallback=function(e,t){return T.H.useCallback(e,t)},e.useContext=function(e){return T.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return T.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return T.H.useEffect(e,t)},e.useEffectEvent=function(e){return T.H.useEffectEvent(e)},e.useId=function(){return T.H.useId()},e.useImperativeHandle=function(e,t,n){return T.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return T.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return T.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return T.H.useMemo(e,t)},e.useOptimistic=function(e,t){return T.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return T.H.useReducer(e,t,n)},e.useRef=function(e){return T.H.useRef(e)},e.useState=function(e){return T.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return T.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return T.H.useTransition()},e.version=`19.3.1`})),d=o(((e,t)=>{t.exports=u()})),f=o((e=>{function t(e,t){var n=e.length;e.push(t);a:for(;0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break a}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;a:for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break a}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,S||(S=!0,O());else{var t=n(l);t!==null&&A(x,t.startTime-e)}}}var S=!1,C=-1,w=5,T=-1;function E(){return g?!0:!(e.unstable_now()-T<w)}function D(){if(g=!1,S){var t=e.unstable_now();T=t;var i=!0;try{a:{m=!1,h&&(h=!1,v(C),C=-1),p=!0;var a=f;try{b:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&E());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break b}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&A(x,u.startTime-t),i=!1}}break a}finally{d=null,f=a,p=!1}i=void 0}}finally{i?O():S=!1}}}var O;if(typeof y==`function`)O=function(){y(D)};else if(typeof MessageChannel<`u`){var ee=new MessageChannel,k=ee.port2;ee.port1.onmessage=D,O=function(){k.postMessage(null)}}else O=function(){_(D,0)};function A(t,n){C=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):w=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(C),C=-1):h=!0,A(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,S||(S=!0,O()))),r},e.unstable_shouldYield=E,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),p=o(((e,t)=>{t.exports=f()})),m=o((e=>{var t=d();function n(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function r(){}var i={d:{f:r,r:function(){throw Error(n(522))},D:r,C:r,L:r,m:r,X:r,S:r,M:r},p:0,findDOMNode:null},a=Symbol.for(`react.portal`),o=Symbol.for(`react.recoverable`),s=Symbol.for(`react.optimistic_key`);function c(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:a,key:r==null?null:r===s?s:``+r,children:e,containerInfo:t,implementation:n}}var l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=i,e.browser=function(e){return{$$typeof:o,_reason:e}},e.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(n(299));return c(e,t,null,r)},e.flushSync=function(e){var t=l.T,n=i.p;try{if(l.T=null,i.p=2,e)return e()}finally{l.T=t,i.p=n,i.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,i.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&i.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),a=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?i.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:a,fetchPriority:o}):n===`script`&&i.d.X(e,{crossOrigin:r,integrity:a,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);i.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??i.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);i.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);i.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else i.d.m(e)}},e.requestFormReset=function(e){i.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),h=o(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=m()})),g=o((e=>{var t=p(),n=d(),r=h();function i(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function a(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function o(e){for(var t=e,n=t;n&&!n.alternate;)t=n,t.flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function s(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function c(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function l(e){if(o(e)!==e)throw Error(i(188))}function u(e){var t=e.alternate;if(!t){if(t=o(e),t===null)throw Error(i(188));return t===e?e:null}for(var n=e,r=t;;){var a=n.return;if(a===null)break;var s=a.alternate;if(s===null){if(r=a.return,r!==null){n=r;continue}break}if(a.child===s.child){for(s=a.child;s;){if(s===n)return l(a),e;if(s===r)return l(a),t;s=s.sibling}throw Error(i(188))}if(n.return!==r.return)n=a,r=s;else{for(var c=!1,u=a.child;u;){if(u===n){c=!0,n=a,r=s;break}if(u===r){c=!0,r=a,n=s;break}u=u.sibling}if(!c){for(u=s.child;u;){if(u===n){c=!0,n=s,r=a;break}if(u===r){c=!0,r=s,n=a;break}u=u.sibling}if(!c)throw Error(i(189))}}if(n.alternate!==r)throw Error(i(190))}if(n.tag!==3)throw Error(i(188));return n.stateNode.current===n?e:t}function f(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=f(e),t!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function g(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function _(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function v(e){var t=[null,null],n=g(e);return n===null||y(t,e,n.child,{foundSelf:!1}),t}function y(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&y(e,t,n.child,r))return!0;n=n.sibling}return!1}function b(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(i(559))}}var x=null,S=null;function C(e,t,n){return e===n||e===t&&(x=e,!0)}function w(e,t,n){return e===n?(S=e,!1):e===t&&(S!==null&&(x=e),!0)}function T(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function E(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var D=Object.assign,O=Symbol.for(`react.element`),ee=Symbol.for(`react.transitional.element`),k=Symbol.for(`react.portal`),A=Symbol.for(`react.fragment`),te=Symbol.for(`react.strict_mode`),ne=Symbol.for(`react.profiler`),j=Symbol.for(`react.consumer`),re=Symbol.for(`react.context`),ie=Symbol.for(`react.forward_ref`),ae=Symbol.for(`react.suspense`),oe=Symbol.for(`react.suspense_list`),se=Symbol.for(`react.memo`),ce=Symbol.for(`react.lazy`),le=Symbol.for(`react.activity`),ue=Symbol.for(`react.legacy_hidden`),de=Symbol.for(`react.memo_cache_sentinel`),fe=Symbol.for(`react.view_transition`),pe=Symbol.for(`react.recoverable`),me=Symbol.iterator;function he(e){return typeof e!=`object`||!e?null:(e=me&&e[me]||e[`@@iterator`],typeof e==`function`?e:null)}var M=Symbol.for(`react.client.reference`);function ge(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===M?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case A:return`Fragment`;case ne:return`Profiler`;case te:return`StrictMode`;case ae:return`Suspense`;case oe:return`SuspenseList`;case le:return`Activity`;case fe:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case k:return`Portal`;case re:return e.displayName||`Context`;case j:return(e._context.displayName||`Context`)+`.Consumer`;case ie:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``,e===``?`ForwardRef`:`ForwardRef(`+e+`)`),e;case se:return t=e.displayName||null,t===null?ge(e.type)||`Memo`:t;case ce:t=e._payload,e=e._init;try{return ge(e(t))}catch{}}return null}var _e=Array.isArray,N=n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,P=r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ve={pending:!1,data:null,method:null,action:null},ye=[],be=-1;function xe(e){return{current:e}}function Se(e){0>be||(e.current=ye[be],ye[be]=null,be--)}function F(e,t){be++,ye[be]=e.current,e.current=t}var Ce=xe(null),we=xe(null),Te=xe(null),Ee=xe(null);function De(e,t){switch(F(Te,t),F(we,e),F(Ce,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?up(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=up(t),e=dp(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}Se(Ce),F(Ce,e)}function Oe(){Se(Ce),Se(we),Se(Te)}function ke(e){var t=e.memoizedState;t!==null&&(sh._currentValue=t.memoizedState,F(Ee,e)),t=Ce.current;var n=dp(t,e.type);t!==n&&(F(we,e),F(Ce,n))}function Ae(e){we.current===e&&(Se(Ce),Se(we)),Ee.current===e&&(Se(Ee),sh._currentValue=ve)}var je,Me;function Ne(e){if(je===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);je=t&&t[1]||``,Me=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+je+e+Me}var Pe=!1;function Fe(e,t){if(!e||Pe)return``;Pe=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{Pe=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?Ne(n):``}function Ie(e,t){switch(e.tag){case 26:case 27:case 5:return Ne(e.type);case 16:return Ne(`Lazy`);case 13:return e.child!==t&&t!==null?Ne(`Suspense Fallback`):Ne(`Suspense`);case 19:return Ne(`SuspenseList`);case 0:case 15:return Fe(e.type,!1);case 11:return Fe(e.type.render,!1);case 1:return Fe(e.type,!0);case 31:return Ne(`Activity`);case 30:return Ne(`ViewTransition`);default:return``}}function Le(e){try{var t=``,n=null;do t+=Ie(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var Re=Object.prototype.hasOwnProperty,ze=t.unstable_scheduleCallback,Be=t.unstable_cancelCallback,Ve=t.unstable_shouldYield,He=t.unstable_requestPaint,Ue=t.unstable_now,We=t.unstable_getCurrentPriorityLevel,Ge=t.unstable_ImmediatePriority,Ke=t.unstable_UserBlockingPriority,qe=t.unstable_NormalPriority,Je=t.unstable_LowPriority,Ye=t.unstable_IdlePriority,Xe=t.log,Ze=t.unstable_setDisableYieldValue,Qe=null,$e=null;function et(e){if(typeof Xe==`function`&&Ze(e),$e&&typeof $e.setStrictMode==`function`)try{$e.setStrictMode(Qe,e)}catch{}}var tt=Math.clz32?Math.clz32:it,nt=Math.log,rt=Math.LN2;function it(e){return e>>>=0,e===0?32:31-(nt(e)/rt|0)|0}var at=256,ot=262144,st=4194304;function ct(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function lt(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&134217727;return s===0?(s=r&~a,s===0?o===0?n||(n=r&~e,n!==0&&(i=ct(n))):i=ct(o):i=ct(s)):(r=s&~a,r===0?(o&=s,o===0?n||(n=s&~e,n!==0&&(i=ct(n))):i=ct(o)):i=ct(r)),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function ut(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function dt(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-tt(n),i=1<<r;t|=e[r],n&=~i}return t}function ft(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function pt(){var e=st;return st<<=1,!(st&62914560)&&(st=4194304),e}function mt(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function ht(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function gt(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-tt(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&_t(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function _t(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-tt(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|1073741824|n&261930}function vt(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-tt(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function yt(e,t){var n=t&-t;return n=n&42?1:bt(n),(n&(e.suspendedLanes|t))===0?n:0}function bt(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function xt(e){return e&=-e,2<e?8<e?e&134217727?32:268435456:8:2}function St(){var e=P.p;return e===0?(e=window.event,e===void 0?32:Ch(e.type)):e}function Ct(e,t){var n=P.p;try{return P.p=e,t()}finally{P.p=n}}var wt=Math.random().toString(36).slice(2),Tt=`__reactFiber$`+wt,Et=`__reactProps$`+wt,Dt=`__reactContainer$`+wt,Ot=`__reactEvents$`+wt,kt=`__reactListeners$`+wt,At=`__reactHandles$`+wt,jt=`__reactResources$`+wt,Mt=`__reactMarker$`+wt,Nt=`__reactLoad$`+wt;function Pt(e){delete e[Tt],delete e[Et],delete e[kt],delete e[At]}function Ft(e){var t;if(t=e[Tt])return t;for(var n=e.parentNode;n;){if(t=n[Dt]||n[Tt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=fm(e);e!==null;){if(n=e[Tt])return n;e=fm(e)}return t}e=n,n=e.parentNode}return null}function I(e){if(e=e[Tt]||e[Dt]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function It(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(i(33))}function Lt(e){var t=e[jt];return t||=e[jt]={hoistableStyles:new Map,hoistableScripts:new Map},t}function Rt(e){e[Mt]=!0}function zt(e){e[Nt]=void 0}var Bt=new Set,Vt={};function Ht(e,t){Ut(e,t),Ut(e+`Capture`,t)}function Ut(e,t){for(Vt[e]=t,e=0;e<t.length;e++)Bt.add(t[e])}var Wt=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),Gt={},Kt={};function qt(e){return Re.call(Kt,e)?!0:Re.call(Gt,e)?!1:Wt.test(e)?Kt[e]=!0:(Gt[e]=!0,!1)}var L=!1;function Jt(){var e=L;return L=!1,e}function Yt(e,t,n){if(qt(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function Xt(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function Zt(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function Qt(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:return e;case`object`:return e;default:return``}}function $t(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function en(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function tn(e){if(!e._valueTracker){var t=$t(e)?`checked`:`value`;e._valueTracker=en(e,t,``+e[t])}}function nn(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=$t(e)?e.checked?`true`:`false`:e.value),e=r,e!==n&&(t.setValue(e),!0)}var rn=/[\n"\\]/g;function an(e){return e.replace(rn,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function on(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+Qt(t)):e.value!==``+Qt(t)&&(e.value=``+Qt(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):cn(e,Qt(n)):o===`number`&&e.value==t?cn(e,Qt(e.value)):cn(e,Qt(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+Qt(s):e.removeAttribute(`name`)}function sn(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){tn(e);return}n=n==null?``:``+Qt(n),t=t==null?n:``+Qt(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),tn(e)}function cn(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function ln(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+Qt(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function un(e,t,n){t!=null&&(t=``+Qt(t),t!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+Qt(n)}function dn(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(i(92));if(_e(r)){if(1<r.length)throw Error(i(93));r=r[0]}n=r}n??=``,t=n}n=Qt(t),e.defaultValue=n,r=e.textContent,r===n&&r!==``&&r!==null&&(e.value=r),tn(e)}function fn(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var pn=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function mn(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||pn.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function hn(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(i(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,L=!0);for(var a in t)r=t[a],t.hasOwnProperty(a)&&n[a]!==r&&(mn(e,a,r),L=!0)}else for(var o in t)t.hasOwnProperty(o)&&mn(e,o,t[o])}function gn(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var _n=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),vn=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function yn(e){return vn.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function bn(){}var xn=null;function Sn(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Cn=null,wn=null;function Tn(e){var t=I(e);if(t&&(e=t.stateNode)){var n=e[Et]||null;a:switch(e=t.stateNode,t.type){case`input`:if(on(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+an(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var a=r[Et]||null;if(!a)throw Error(i(90));on(r,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name)}}for(t=0;t<n.length;t++)r=n[t],r.form===e.form&&nn(r)}break a;case`textarea`:un(e,n.value,n.defaultValue);break a;case`select`:t=n.value,t!=null&&ln(e,!!n.multiple,t,!1)}}}var En=!1;function Dn(e,t,n){if(En)return e(t,n);En=!0;try{return e(t)}finally{if(En=!1,(Cn!==null||wn!==null)&&(Rd(),Cn&&(t=Cn,e=wn,wn=Cn=null,Tn(t),e)))for(t=0;t<e.length;t++)Tn(e[t])}}function On(e,t){var n=e.stateNode;if(n===null)return null;var r=n[Et]||null;if(r===null)return null;n=r[t];a:switch(t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break a;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(i(231,t,typeof n));return n}var kn=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,An=!1;if(kn)try{var jn={};Object.defineProperty(jn,"passive",{get:function(){An=!0}}),window.addEventListener(`test`,jn,jn),window.removeEventListener(`test`,jn,jn)}catch{An=!1}var Mn=null,Nn=null,Pn=null;function Fn(){if(Pn)return Pn;var e,t=Nn,n=t.length,r,i=`value`in Mn?Mn.value:Mn.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return Pn=i.slice(e,1<r?1-r:void 0)}function In(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Ln(){return!0}function R(){return!1}function Rn(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?Ln:R,this.isPropagationStopped=R,this}return D(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=Ln)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=Ln)},persist:function(){},isPersistent:Ln}),t}var zn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Bn=Rn(zn),Vn=D({},zn,{view:0,detail:0}),Hn=Rn(Vn),Un,Wn,Gn,Kn=D({},Vn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:z,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==Gn&&(Gn&&e.type===`mousemove`?(Un=e.screenX-Gn.screenX,Wn=e.screenY-Gn.screenY):Wn=Un=0,Gn=e),Un)},movementY:function(e){return`movementY`in e?e.movementY:Wn}}),qn=Rn(Kn),Jn=Rn(D({},Kn,{dataTransfer:0})),Yn=Rn(D({},Vn,{relatedTarget:0})),Xn=Rn(D({},zn,{animationName:0,elapsedTime:0,pseudoElement:0})),Zn=Rn(D({},zn,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),Qn=Rn(D({},zn,{data:0})),$n={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},er={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},tr={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function nr(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=tr[e])?!!t[e]:!1}function z(){return nr}var rr=Rn(D({},Vn,{key:function(e){if(e.key){var t=$n[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=In(e),e===13?`Enter`:String.fromCharCode(e)):e.type===`keydown`||e.type===`keyup`?er[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:z,charCode:function(e){return e.type===`keypress`?In(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?In(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),ir=Rn(D({},Kn,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),ar=Rn(D({},zn,{submitter:0})),or=Rn(D({},Vn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:z})),sr=Rn(D({},zn,{propertyName:0,elapsedTime:0,pseudoElement:0})),cr=Rn(D({},Kn,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),lr=Rn(D({},zn,{newState:0,oldState:0,source:0})),ur=[9,13,27,32],dr=kn&&`CompositionEvent`in window,fr=null;kn&&`documentMode`in document&&(fr=document.documentMode);var pr=kn&&`TextEvent`in window&&!fr,mr=kn&&(!dr||fr&&8<fr&&11>=fr),hr=` `,gr=!1;function _r(e,t){switch(e){case`keyup`:return ur.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function vr(e){return e=e.detail,typeof e==`object`&&`data`in e?e.data:null}var yr=!1;function br(e,t){switch(e){case`compositionend`:return vr(t);case`keypress`:return t.which===32?(gr=!0,hr):null;case`textInput`:return e=t.data,e===hr&&gr?null:e;default:return null}}function xr(e,t){if(yr)return e===`compositionend`||!dr&&_r(e,t)?(e=Fn(),Pn=Nn=Mn=null,yr=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return mr&&t.locale!==`ko`?null:t.data;default:return null}}var Sr={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Cr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!Sr[e.type]:t===`textarea`}function wr(e,t,n,r){Cn?wn?wn.push(r):wn=[r]:Cn=r,t=qf(t,`onChange`),0<t.length&&(n=new Bn(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var Tr=null,Er=null;function Dr(e){Bf(e,0)}function Or(e){if(nn(It(e)))return e}function kr(e,t){if(e===`change`)return t}var Ar=!1;if(kn){var jr;if(kn){var Mr=`oninput`in document;if(!Mr){var Nr=document.createElement(`div`);Nr.setAttribute(`oninput`,`return;`),Mr=typeof Nr.oninput==`function`}jr=Mr}else jr=!1;Ar=jr&&(!document.documentMode||9<document.documentMode)}function Pr(){Tr&&(Tr.detachEvent(`onpropertychange`,Fr),Er=Tr=null)}function Fr(e){if(e.propertyName===`value`&&Or(Er)){var t=[];wr(t,Er,e,Sn(e)),Dn(Dr,t)}}function Ir(e,t,n){e===`focusin`?(Pr(),Tr=t,Er=n,Tr.attachEvent(`onpropertychange`,Fr)):e===`focusout`&&Pr()}function Lr(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return Or(Er)}function Rr(e,t){if(e===`click`)return Or(t)}function zr(e,t){if(e===`input`||e===`change`)return Or(t)}function Br(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t}var Vr=typeof Object.is==`function`?Object.is:Br;function Hr(e,t){if(Vr(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!Re.call(t,i)||!Vr(e[i],t[i]))return!1}return!0}function Ur(e){if(e||=typeof document<`u`?document:void 0,e===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function Wr(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Gr(e,t){var n=Wr(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}a:{for(;n;){if(n.nextSibling){n=n.nextSibling;break a}n=n.parentNode}n=void 0}n=Wr(n)}}function Kr(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Kr(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function qr(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=Ur(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=Ur(e.document)}return t}function Jr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var Yr=kn&&`documentMode`in document&&11>=document.documentMode,Xr=null,Zr=null,Qr=null,$r=!1;function ei(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;$r||Xr==null||Xr!==Ur(r)||(r=Xr,`selectionStart`in r&&Jr(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Qr&&Hr(Qr,r)||(Qr=r,r=qf(Zr,`onSelect`),0<r.length&&(t=new Bn(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Xr)))}function ti(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var ni={animationend:ti(`Animation`,`AnimationEnd`),animationiteration:ti(`Animation`,`AnimationIteration`),animationstart:ti(`Animation`,`AnimationStart`),transitionrun:ti(`Transition`,`TransitionRun`),transitionstart:ti(`Transition`,`TransitionStart`),transitioncancel:ti(`Transition`,`TransitionCancel`),transitionend:ti(`Transition`,`TransitionEnd`)},ri={},ii={};kn&&(ii=document.createElement(`div`).style,`AnimationEvent`in window||(delete ni.animationend.animation,delete ni.animationiteration.animation,delete ni.animationstart.animation),`TransitionEvent`in window||delete ni.transitionend.transition);function ai(e){if(ri[e])return ri[e];if(!ni[e])return e;var t=ni[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in ii)return ri[e]=t[n];return e}var oi=ai(`animationend`),si=ai(`animationiteration`),ci=ai(`animationstart`),li=ai(`transitionrun`),ui=ai(`transitionstart`),di=ai(`transitioncancel`),fi=ai(`transitionend`),pi=new Map,mi=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);mi.push(`scrollEnd`);function hi(e,t){pi.set(e,t),Ht(t,[e])}var gi=0;function _i(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=yd.identifierPrefix;var n=gi++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function vi(e){if(e==null||typeof e==`string`)return e;var t=null,n=Dd;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function yi(e,t){return e=vi(e),t=vi(t),t==null?e===`auto`?null:e:t===`auto`?null:t}var bi=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},xi=[],Si=0,Ci=0;function wi(){for(var e=Si,t=Ci=Si=0;t<e;){var n=xi[t];xi[t++]=null;var r=xi[t];xi[t++]=null;var i=xi[t];xi[t++]=null;var a=xi[t];if(xi[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&Oi(n,i,a)}}function Ti(e,t,n,r){xi[Si++]=e,xi[Si++]=t,xi[Si++]=n,xi[Si++]=r,Ci|=r,e.lanes|=r,e=e.alternate,e!==null&&(e.lanes|=r)}function Ei(e,t,n,r){return Ti(e,t,n,r),ki(e)}function Di(e,t){return Ti(e,null,null,t),ki(e)}function Oi(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,r=a.alternate,r!==null&&(r.childLanes|=n),a.tag===22&&(e=a.stateNode,e===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-tt(n),e=a.hiddenUpdates,r=e[i],r===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function ki(e){if(50<Od)throw Od=0,kd=null,Error(i(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var Ai={};function ji(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Mi(e,t,n,r){return new ji(e,t,n,r)}function Ni(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Pi(e,t){var n=e.alternate;return n===null?(n=Mi(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&1206910976,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function Fi(e,t){e.flags&=1206910978;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function Ii(e,t,n,r,a,o){var s=0;if(r=e,typeof r==`function`)Ni(r)&&(s=1);else if(typeof r==`string`)s=qm(e,n,Ce.current)?26:e===`html`||e===`head`||e===`body`?27:5;else a:switch(r){case le:return e=Mi(31,n,t,a),e.elementType=le,e.lanes=o,e;case A:return Li(n.children,a,o,t);case te:s=8,a|=24;break;case ne:return e=Mi(12,n,t,a|2),e.elementType=ne,e.lanes=o,e;case ae:return e=Mi(13,n,t,a),e.elementType=ae,e.lanes=o,e;case oe:return e=Mi(19,n,t,a),e.elementType=oe,e.lanes=o,e;case ue:case fe:return e=a|32,e=Mi(30,n,t,e),e.elementType=fe,e.lanes=o,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case re:s=10;break a;case j:s=9;break a;case ie:s=11;break a;case se:s=14;break a;case ce:s=16,r=null;break a}s=29,n=Error(i(130,e===null?`null`:typeof e,``)),r=null}return t=Mi(s,n,t,a),t.elementType=e,t.type=r,t.lanes=o,t}function Li(e,t,n,r){return e=Mi(7,e,r,t),e.lanes=n,e}function Ri(e,t,n){return e=Mi(6,e,null,t),e.lanes=n,e}function zi(e){var t=Mi(18,null,null,0);return t.stateNode=e,t}function Bi(e,t,n){return t=Mi(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var Vi=new WeakMap;function Hi(e,t){if(typeof e==`object`&&e){var n=Vi.get(e);return n===void 0?(t={value:e,source:t,stack:Le(t)},Vi.set(e,t),t):n}return{value:e,source:t,stack:Le(t)}}var Ui=[],Wi=0,Gi=null,Ki=0,qi=[],Ji=0,Yi=null,Xi=1,Zi=``;function Qi(e,t){Ui[Wi++]=Ki,Ui[Wi++]=Gi,Gi=e,Ki=t}function $i(e,t,n){qi[Ji++]=Xi,qi[Ji++]=Zi,qi[Ji++]=Yi,Yi=e;var r=Xi;e=Zi;var i=32-tt(r)-1;r&=~(1<<i),n+=1;var a=32-tt(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,Xi=1<<32-tt(t)+i|n<<i|r,Zi=a+e}else Xi=1<<a|n<<i|r,Zi=e}function ea(e){e.return!==null&&(Qi(e,1),$i(e,1,0))}function ta(e){for(;e===Gi;)Gi=Ui[--Wi],Ui[Wi]=null,Ki=Ui[--Wi],Ui[Wi]=null;for(;e===Yi;)Yi=qi[--Ji],qi[Ji]=null,Zi=qi[--Ji],qi[Ji]=null,Xi=qi[--Ji],qi[Ji]=null}function na(e,t){qi[Ji++]=Xi,qi[Ji++]=Zi,qi[Ji++]=Yi,Xi=t.id,Zi=t.overflow,Yi=e}var ra=null,ia=null,B=!1,aa=null,oa=!1,sa=Error(i(519));function ca(e){throw ma(Hi(Error(i(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),sa}function la(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[Tt]=e,t[Et]=r,n){case`dialog`:$(`cancel`,t),$(`close`,t);break;case`iframe`:case`object`:case`embed`:$(`load`,t);break;case`video`:case`audio`:for(n=0;n<Rf.length;n++)$(Rf[n],t);break;case`source`:$(`error`,t);break;case`img`:case`image`:case`link`:$(`error`,t),$(`load`,t);break;case`details`:$(`toggle`,t);break;case`input`:$(`invalid`,t),sn(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:$(`invalid`,t);break;case`textarea`:$(`invalid`,t),dn(t,r.value,r.defaultValue,r.children)}n=r.children,typeof n!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||$f(t.textContent,n)?(r.popover!=null&&($(`beforetoggle`,t),$(`toggle`,t)),r.onScroll!=null&&$(`scroll`,t),r.onScrollEnd!=null&&$(`scrollend`,t),r.onClick!=null&&(t.onclick=bn),t=!0):t=!1,t||ca(e,!0)}function ua(e){for(ra=e.return;ra;)switch(ra.tag){case 5:case 31:case 13:oa=!1;return;case 27:case 3:oa=!0;return;default:ra=ra.return}}function da(e){if(e!==ra)return!1;if(!B)return ua(e),B=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||pp(e.type,e.memoizedProps)),n=!n),n&&ia&&ca(e),ua(e),t===13){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));ia=dm(e)}else if(t===31){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));ia=dm(e)}else t===27?(t=ia,Sp(e.type)?(e=um,um=null,ia=e):ia=t):ia=ra?lm(e.stateNode.nextSibling):null;return!0}function fa(){ia=ra=null,B=!1}function pa(){var e=aa;return e!==null&&(dd===null?dd=e:dd.push.apply(dd,e),aa=null),e}function ma(e){aa===null?aa=[e]:aa.push(e)}var ha=xe(null),ga=null,_a=null;function va(e,t,n){F(ha,t._currentValue),t._currentValue=n}function ya(e){e._currentValue=ha.current,Se(ha)}function ba(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function xa(e,t,n,r){var a=e.child;for(a!==null&&(a.return=e);a!==null;){var o=a.dependencies;if(o!==null){var s=a.child;o=o.firstContext;a:for(;o!==null;){var c=o;o=a;for(var l=0;l<t.length;l++)if(c.context===t[l]){o.lanes|=n,c=o.alternate,c!==null&&(c.lanes|=n),ba(o.return,n,e),r||(s=null);break a}o=c.next}}else if(a.tag===18){if(s=a.return,s===null)throw Error(i(341));s.lanes|=n,o=s.alternate,o!==null&&(o.lanes|=n),ba(s,n,e),s=null}else a.tag===13&&a.memoizedState!==null&&a.memoizedState.dehydrated===null?(a.lanes|=n,s=a.alternate,s!==null&&(s.lanes|=n),ba(a.return,n,e),s=a.child,s=s===null?null:s.sibling):s=a.child;if(s!==null)s.return=a;else for(s=a;s!==null;){if(s===e){s=null;break}if(a=s.sibling,a!==null){a.return=s.return,s=a;break}s=s.return}a=s}}function Sa(e,t,n,r){e=null;for(var a=t,o=!1;a!==null;){if(!o){if(a.flags&524288)o=!0;else if(a.flags&262144)break}if(a.tag===10){var s=a.alternate;if(s===null)throw Error(i(387));if(s=s.memoizedProps,s!==null){var c=a.type;Vr(a.pendingProps.value,s.value)||(e===null?e=[c]:e.push(c))}}else if(a===Ee.current){if(s=a.alternate,s===null)throw Error(i(387));s.memoizedState.memoizedState!==a.memoizedState.memoizedState&&(e===null?e=[sh]:e.push(sh))}a=a.return}return e!==null&&xa(t,e,n,r),t.flags|=262144,e!==null}function Ca(e){for(e=e.firstContext;e!==null;){if(!Vr(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function wa(e){ga=e,_a=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function Ta(e){return Da(ga,e)}function Ea(e,t){return ga===null&&wa(e),Da(e,t)}function Da(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},_a===null){if(e===null)throw Error(i(308));_a=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else _a=_a.next=t;return n}var Oa=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},ka=t.unstable_scheduleCallback,Aa=t.unstable_NormalPriority,ja={$$typeof:re,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Ma(){return{controller:new Oa,data:new Map,refCount:0}}function Na(e){e.refCount--,e.refCount===0&&ka(Aa,function(){e.controller.abort()})}function Pa(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var Fa=null;function Ia(e){var t=e.transitionTypes;return e.transitionTypes=null,t}var La=null,Ra=0,za=0,Ba=null;function Va(e,t){if(La===null){var n=La=[];Ra=0,za=Nf(),Ba={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return Ra++,t.then(Ha,Ha),t}function Ha(){if(--Ra===0&&(Fa=null,La!==null)){Ba!==null&&(Ba.status=`fulfilled`);var e=La;La=null,za=0,Ba=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function Ua(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var Wa=N.S;N.S=function(e,t){if(md=Ue(),typeof t==`object`&&t&&typeof t.then==`function`&&Va(e,t),Fa!==null)for(var n=yf;n!==null;)Pa(n,Fa),n=n.next;if(n=e.types,n!==null){for(var r=yf;r!==null;)Pa(r,n),r=r.next;if(za!==0){r=Fa,r===null&&(r=Fa=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}Wa!==null&&Wa(e,t)};var Ga=xe(null);function Ka(){var e=Ga.current;return e===null?J.pooledCache:e}function qa(e,t){t===null?F(Ga,Ga.current):F(Ga,t.pool)}function Ja(){var e=Ka();return e===null?null:{parent:ja._currentValue,pool:e}}var Ya=Error(i(460)),Xa=Error(i(474)),Za=Error(i(542)),Qa={then:function(){}};function $a(e){return e=e.status,e===`fulfilled`||e===`rejected`}function eo(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(bn,bn),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,io(e),e===void 0&&!(`reason`in t)?Error(i(600)):e;default:if(typeof t.status==`string`)t.then(bn,bn);else{if(e=J,e!==null&&100<e.shellSuspendCounter)throw Error(i(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,io(e),e}throw no=t,Ya}}function to(e){try{var t=e._init;return t(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(no=e,Ya):e}}var no=null;function ro(){if(no===null)throw Error(i(459));var e=no;return no=null,e}function io(e){if(e===Ya||e===Za)throw Error(i(483))}var ao=null,oo=0;function so(e){var t=oo;return oo+=1,ao===null&&(ao=[]),eo(ao,e,t)}function co(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function lo(e,t){throw t.$$typeof===O?Error(i(525)):(e=Object.prototype.toString.call(t),Error(i(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function uo(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function a(e,t){return e=Pi(e,t),e.index=0,e.sibling=null,e}function o(t,n,r){return t.index=r,e?(r=t.alternate,r===null?(t.flags|=134217730,n):(r=r.index,r<n?(t.flags|=2,n):r)):(t.flags|=1048576,n)}function s(t){return e&&t.alternate===null&&(t.flags|=134217730),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=Ri(n,e.mode,r),t.return=e,t):(t=a(t,n),t.return=e,t)}function l(e,t,n,r){var i=n.type;return i===A?(e=d(e,t,n.props.children,r,n.key),co(e,n),e):t!==null&&(t.elementType===i||typeof i==`object`&&i&&i.$$typeof===ce&&to(i)===t.type)?(t=a(t,n.props),co(t,n),t.return=e,t):(t=Ii(n.type,n.key,n.props,null,e.mode,r),co(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=Bi(n,e.mode,r),t.return=e,t):(t=a(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,i){return t===null||t.tag!==7?(t=Li(n,e.mode,r,i),t.return=e,t):(t=a(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=Ri(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case ee:return n=Ii(t.type,t.key,t.props,null,e.mode,n),co(n,t),n.return=e,n;case k:return t=Bi(t,e.mode,n),t.return=e,t;case ce:return t=to(t),f(e,t,n)}if(_e(t)||he(t))return t=Li(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,so(t),n);if(t.$$typeof===re)return f(e,Ea(e,t),n);lo(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case ee:return n.key===i?l(e,t,n,r):null;case k:return n.key===i?u(e,t,n,r):null;case ce:return n=to(n),p(e,t,n,r)}if(_e(n)||he(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,so(n),r);if(n.$$typeof===re)return p(e,t,Ea(e,n),r);lo(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case ee:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case k:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case ce:return r=to(r),m(e,t,n,r,i)}if(_e(r)||he(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,so(r),i);if(r.$$typeof===re)return m(e,t,n,Ea(t,r),i);lo(t,r)}return null}function h(i,a,s,c){for(var l=null,u=null,d=a,h=a=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),a=o(_,a,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),B&&Qi(i,h),l;if(d===null){for(;h<s.length;h++)d=f(i,s[h],c),d!==null&&(a=o(d,a,h),u===null?l=d:u.sibling=d,u=d);return B&&Qi(i,h),l}for(d=r(d);h<s.length;h++)g=m(d,i,h,s[h],c),g!==null&&(e&&(_=g.alternate,_!==null&&d.delete(_.key===null?h:_.key)),a=o(g,a,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),B&&Qi(i,h),l}function g(a,s,c,l){if(c==null)throw Error(i(151));for(var u=null,d=null,h=s,g=s=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(a,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(a,h),s=o(y,s,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(a,h),B&&Qi(a,g),u;if(h===null){for(;!v.done;g++,v=c.next())v=f(a,v.value,l),v!==null&&(s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return B&&Qi(a,g),u}for(h=r(h);!v.done;g++,v=c.next())v=m(h,a,g,v.value,l),v!==null&&(e&&(_=v.alternate,_!==null&&h.delete(_.key===null?g:_.key)),s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(a,e)}),B&&Qi(a,g),u}function _(e,r,o,c){if(typeof o==`object`&&o&&o.type===A&&o.key===null&&o.props.ref===void 0&&(o=o.props.children),typeof o==`object`&&o){switch(o.$$typeof){case ee:a:{for(var l=o.key;r!==null;){if(r.key===l){if(l=o.type,l===A){if(r.tag===7){n(e,r.sibling),c=a(r,o.props.children),co(c,o),c.return=e,e=c;break a}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===ce&&to(l)===r.type){n(e,r.sibling),c=a(r,o.props),co(c,o),c.return=e,e=c;break a}n(e,r);break}t(e,r),r=r.sibling}o.type===A?(c=Li(o.props.children,e.mode,c,o.key),co(c,o),c.return=e,e=c):(c=Ii(o.type,o.key,o.props,null,e.mode,c),co(c,o),c.return=e,e=c)}return s(e);case k:a:{for(l=o.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===o.containerInfo&&r.stateNode.implementation===o.implementation){n(e,r.sibling),c=a(r,o.children||[]),c.return=e,e=c;break a}n(e,r);break}t(e,r),r=r.sibling}c=Bi(o,e.mode,c),c.return=e,e=c}return s(e);case ce:return o=to(o),_(e,r,o,c)}if(_e(o))return h(e,r,o,c);if(he(o)){if(l=he(o),typeof l!=`function`)throw Error(i(150));return o=l.call(o),g(e,r,o,c)}if(typeof o.then==`function`)return _(e,r,so(o),c);if(o.$$typeof===re)return _(e,r,Ea(e,o),c);lo(e,o)}return typeof o==`string`&&o!==``||typeof o==`number`||typeof o==`bigint`?(o=``+o,r!==null&&r.tag===6?(n(e,r.sibling),c=a(r,o),c.return=e,e=c):(n(e,r),c=Ri(o,e.mode,c),c.return=e,e=c),s(e)):n(e,r)}return function(e,t,n,r){try{oo=0;var i=_(e,t,n,r);return ao=null,i}catch(t){if(t===Ya||t===Za)throw t;var a=Mi(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var fo=uo(!0),po=uo(!1),mo=!1;function ho(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function go(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function _o(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function vo(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,q&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=ki(e),Oi(e,null,n),t}return Ti(e,r,t,n),ki(e)}function yo(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,vt(e,n)}}function bo(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var xo=!1;function So(){if(xo){var e=Ba;if(e!==null)throw e}}function Co(e,t,n,r){xo=!1;var i=e.updateQueue;mo=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,s=u.lastBaseUpdate,s!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(X&f)===f:(r&f)===f){f!==0&&f===za&&(xo=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});a:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(m=h.payload,typeof m==`function`){d=m.call(g,d,f);break a}d=m;break a;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,f=typeof m==`function`?m.call(g,d,f):m,f==null)break a;d=D({},d,f);break a;case 2:mo=!0}}f=s.callback,f!==null&&(e.flags|=64,p&&(e.flags|=8192),p=i.callbacks,p===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if(s=s.next,s===null){if(s=i.shared.pending,s===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),ad|=o,e.lanes=o,e.memoizedState=d}}function wo(e,t){if(typeof e!=`function`)throw Error(i(191,e));e.call(t)}function To(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)wo(n[e],t)}var Eo=xe(null),Do=xe(0);function Oo(e,t){e=rd,F(Do,e),F(Eo,t),rd=e|t.baseLanes}function ko(){F(Do,rd),F(Eo,Eo.current)}function Ao(){rd=Do.current,Se(Eo),Se(Do)}var jo=xe(null),Mo=null;function No(e){var t=e.alternate;F(Ro,Ro.current&1),F(jo,e),Mo===null&&(t===null||Eo.current!==null||t.memoizedState!==null)&&(Mo=e)}function Po(e){F(Ro,Ro.current),F(jo,e),Mo===null&&(Mo=e)}function Fo(e){e.tag===22?(F(Ro,Ro.current),F(jo,e),Mo===null&&(Mo=e)):Io()}function Io(){F(Ro,Ro.current),F(jo,jo.current)}function Lo(e){Se(jo),Mo===e&&(Mo=null),Se(Ro)}var Ro=xe(0);function zo(e,t){F(jo,jo.current),F(Ro,t)}function Bo(e){Se(Ro),Se(jo),Mo===e&&(Mo=null)}function Vo(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||om(n)||sm(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Ho=0,V=null,Uo=null,Wo=null,Go=!1,Ko=!1,qo=!1,Jo=0,Yo=0,Xo=null,Zo=0;function Qo(){throw Error(i(321))}function $o(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Vr(e[n],t[n]))return!1;return!0}function es(e,t,n,r,i,a){return Ho=a,V=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,N.H=e===null||e.memoizedState===null?gc:_c,qo=!1,a=n(r,i),qo=!1,Ko&&(a=ns(t,n,r,i)),ts(e),a}function ts(e){N.H=H;var t=Uo!==null&&Uo.next!==null;if(Ho=0,Wo=Uo=V=null,Go=!1,Yo=0,Xo=null,t)throw Error(i(300));e===null||Pc||(e=e.dependencies,e!==null&&Ca(e)&&(Pc=!0))}function ns(e,t,n,r){V=e;var a=0;do{if(Ko&&(Xo=null),Yo=0,Ko=!1,25<=a)throw Error(i(301));if(a+=1,Wo=Uo=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}N.H=vc,o=t(n,r)}while(Ko);return o}function rs(){var e=N.H,t=e.useState()[0];return t=typeof t.then==`function`?us(t):t,e=e.useState()[0],(Uo===null?null:Uo.memoizedState)!==e&&(V.flags|=1024),t}function is(){var e=Jo!==0;return Jo=0,e}function as(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function os(e){if(Go){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}Go=!1}Ho=0,Wo=Uo=V=null,Ko=!1,Yo=Jo=0,Xo=null}function ss(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Wo===null?V.memoizedState=Wo=e:Wo=Wo.next=e,Wo}function cs(){if(Uo===null){var e=V.alternate;e=e===null?null:e.memoizedState}else e=Uo.next;var t=Wo===null?V.memoizedState:Wo.next;if(t!==null)Wo=t,Uo=e;else{if(e===null)throw V.alternate===null?Error(i(467)):Error(i(310));Uo=e,e={memoizedState:Uo.memoizedState,baseState:Uo.baseState,baseQueue:Uo.baseQueue,queue:Uo.queue,next:null},Wo===null?V.memoizedState=Wo=e:Wo=Wo.next=e}return Wo}function ls(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function us(e){var t=Yo;return Yo+=1,Xo===null&&(Xo=[]),e=eo(Xo,e,t),t=V,(Wo===null?t.memoizedState:Wo.next)===null&&(t=t.alternate,N.H=t===null||t.memoizedState===null?gc:_c),e}function ds(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return us(e);if(e.$$typeof===pe)return;if(e.$$typeof===re)return Ta(e)}throw Error(i(438,String(e)))}function fs(e){var t=null,n=V.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=V.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})))}if(t??={data:[],index:0},n===null&&(n=ls(),V.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=de;return t.index++,n}function ps(e,t){return typeof t==`function`?t(e):t}function ms(e){return hs(cs(),Uo,e)}function hs(e,t,n){var r=e.queue;if(r===null)throw Error(i(311));r.lastRenderedReducer=n;var a=e.baseQueue,o=r.pending;if(o!==null){if(a!==null){var s=a.next;a.next=o.next,o.next=s}t.baseQueue=a=o,r.pending=null}if(o=e.baseState,a===null)e.memoizedState=o;else{t=a.next;var c=s=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(Ho&f)===f:(X&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===za&&(d=!0);else if((Ho&p)===p){u=u.next,p===za&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,s=o):l=l.next=f,V.lanes|=p,ad|=p;f=u.action,qo&&n(o,f),o=u.hasEagerState?u.eagerState:n(o,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,s=o):l=l.next=p,V.lanes|=f,ad|=f;u=u.next}while(u!==null&&u!==t);if(l===null?s=o:l.next=c,!Vr(o,e.memoizedState)&&(Pc=!0,d&&(n=Ba,n!==null)))throw n;e.memoizedState=o,e.baseState=s,e.baseQueue=l,r.lastRenderedState=o}return a===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function gs(e){var t=cs(),n=t.queue;if(n===null)throw Error(i(311));n.lastRenderedReducer=e;var r=n.dispatch,a=n.pending,o=t.memoizedState;if(a!==null){n.pending=null;var s=a=a.next;do o=e(o,s.action),s=s.next;while(s!==a);Vr(o,t.memoizedState)||(Pc=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,r]}function _s(e,t,n){var r=V,a=cs(),o=B;if(o){if(n===void 0)throw Error(i(407));n=n()}else n=t();var s=!Vr((Uo||a).memoizedState,n);if(s&&(a.memoizedState=n,Pc=!0),a=a.queue,Hs(bs.bind(null,r,a,e),[e]),e=a.getSnapshot!==t||s||Wo!==null&&!!(Wo.memoizedState.tag&1),Ls(e?9:8,{destroy:void 0},ys.bind(null,r,a,n,t),null),e){if(r.flags|=2048,J===null)throw Error(i(349));o||Ho&127||vs(r,t,n)}return n}function vs(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=V.updateQueue,t===null?(t=ls(),V.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function ys(e,t,n,r){t.value=n,t.getSnapshot=r,xs(t)&&Ss(e)}function bs(e,t,n){return n(function(){xs(t)&&Ss(e)})}function xs(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Vr(e,n)}catch{return!0}}function Ss(e){var t=Di(e,2);t!==null&&Nd(t,e,2)}function Cs(e){var t=ss();if(typeof e==`function`){var n=e;if(e=n(),qo){et(!0);try{n()}finally{et(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ps,lastRenderedState:e},t}function ws(e,t,n,r){return e.baseState=n,hs(e,Uo,typeof r==`function`?r:ps)}function Ts(e,t,n,r,a){if(pc(e))throw Error(i(485));if(e=t.action,e!==null){var o={payload:a,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){o.listeners.push(e)}};N.T===null?o.isTransition=!1:n(!0),r(o),n=t.pending,n===null?(o.next=t.pending=o,Es(t,o)):(o.next=n.next,t.pending=n.next=o)}}function Es(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=N.T,o={};o.types=a===null?null:a.types,N.T=o;try{var s=n(i,r),c=N.S;c!==null&&c(o,s),Ds(e,t,s)}catch(n){ks(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),N.T=a}}else try{a=n(i,r),Ds(e,t,a)}catch(n){ks(e,t,n)}}function Ds(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){Os(e,t,n)},function(n){return ks(e,t,n)}):Os(e,t,n)}function Os(e,t,n){t.status=`fulfilled`,t.value=n,As(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,Es(e,n)))}function ks(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,As(t),t=t.next;while(t!==r)}e.action=null}function As(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function js(e,t){return t}function Ms(e,t){if(B){var n=J.formState;if(n!==null){a:{var r=V;if(B){if(ia){b:{for(var i=ia,a=oa;i.nodeType!==8;)if(!a||(i=lm(i.nextSibling),i===null)){i=null;break b}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){ia=lm(i.nextSibling),r=i.data===`F!`;break a}}ca(r)}r=!1}r&&(t=n[0])}}return n=ss(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:js,lastRenderedState:t},n.queue=r,n=uc.bind(null,V,r),r.dispatch=n,r=Cs(!1),a=fc.bind(null,V,!1,r.queue),r=ss(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=Ts.bind(null,V,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function Ns(e){return Ps(cs(),Uo,e)}function Ps(e,t,n){if(t=hs(e,t,js)[0],e=ms(ps)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=us(t)}catch(e){throw e===Ya?Za:e}else r=t;t=cs();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(V.flags|=2048,Ls(9,{destroy:void 0},Fs.bind(null,i,n),null)),[r,a,e]}function Fs(e,t){e.action=t}function Is(e){var t=cs(),n=Uo;if(n!==null)return Ps(t,n,e);cs(),t=t.memoizedState,n=cs();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function Ls(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},t=V.updateQueue,t===null&&(t=ls(),V.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function Rs(){return cs().memoizedState}function zs(e,t,n,r){var i=ss();V.flags|=e,i.memoizedState=Ls(1|t,{destroy:void 0},n,r===void 0?null:r)}function Bs(e,t,n,r){var i=cs();r=r===void 0?null:r;var a=i.memoizedState.inst;Uo!==null&&r!==null&&$o(r,Uo.memoizedState.deps)?i.memoizedState=Ls(t,a,n,r):(V.flags|=e,i.memoizedState=Ls(1|t,a,n,r))}function Vs(e,t){zs(8390656,8,e,t)}function Hs(e,t){Bs(2048,8,e,t)}function Us(e){V.flags|=4;var t=V.updateQueue;if(t===null)t=ls(),V.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function Ws(e){var t=cs().memoizedState;return Us({ref:t,nextImpl:e}),function(){if(q&2)throw Error(i(440));return t.impl.apply(void 0,arguments)}}function Gs(e,t){return Bs(4,2,e,t)}function Ks(e,t){return Bs(4,4,e,t)}function qs(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Js(e,t,n){n=n==null?null:n.concat([e]),Bs(4,4,qs.bind(null,t,e),n)}function Ys(){}function Xs(e,t){var n=cs();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&$o(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function Zs(e,t){var n=cs();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&$o(t,r[1]))return r[0];if(r=e(),qo){et(!0);try{e()}finally{et(!1)}}return n.memoizedState=[r,t],r}function Qs(e,t,n){return n===void 0||Ho&1073741824&&!(X&261930)?e.memoizedState=t:(e.memoizedState=n,e=jd(),V.lanes|=e,ad|=e,n)}function $s(e,t,n,r){return Vr(n,t)?n:Eo.current===null?!(Ho&106)||Ho&1073741824&&!(X&261930)?(Pc=!0,e.memoizedState=n):(e=jd(),V.lanes|=e,ad|=e,t):(e=Qs(e,n,r),Vr(e,t)||(Pc=!0),e)}function ec(e,t,n,r,i){var a=P.p;P.p=a!==0&&8>a?a:8;var o=N.T,s={};s.types=o===null?null:o.types,N.T=s,fc(e,!1,t,n);try{var c=i(),l=N.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?dc(e,t,Ua(c,r),Ad(e)):dc(e,t,r,Ad(e))}catch(n){dc(e,t,{then:function(){},status:`rejected`,reason:n},Ad())}finally{P.p=a,o!==null&&s.types!==null&&(o.types=s.types),N.T=o}}function tc(){}function nc(e,t,n,r){if(e.tag!==5)throw Error(i(476));var a=rc(e).queue;ec(e,a,t,ve,n===null?tc:function(){return ic(e),n(r)})}function rc(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:ve,baseState:ve,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ps,lastRenderedState:ve},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ps,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function ic(e){var t=rc(e);t.next===null&&(t=e.alternate.memoizedState),dc(e,t.next.queue,{},Ad())}function ac(){return Ta(sh)}function oc(){return cs().memoizedState}function sc(){return cs().memoizedState}function cc(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=Ad();e=_o(n);var r=vo(t,e,n);r!==null&&(Nd(r,t,n),yo(r,t,n)),t={cache:Ma()},e.payload=t;return}t=t.return}}function lc(e,t,n){var r=Ad();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},pc(e)?mc(t,n):(n=Ei(e,t,n,r),n!==null&&(Nd(n,e,r),hc(n,t,r)))}function uc(e,t,n){dc(e,t,n,Ad())}function dc(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(pc(e))mc(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,Vr(s,o))return Ti(e,t,i,0),J===null&&wi(),!1}catch{}if(n=Ei(e,t,i,r),n!==null)return Nd(n,e,r),hc(n,t,r),!0}return!1}function fc(e,t,n,r){if(r={lane:2,revertLane:Nf(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},pc(e)){if(t)throw Error(i(479))}else t=Ei(e,n,r,2),t!==null&&Nd(t,e,2)}function pc(e){var t=e.alternate;return e===V||t!==null&&t===V}function mc(e,t){Ko=Go=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function hc(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,vt(e,n)}}var H={readContext:Ta,use:ds,useCallback:Qo,useContext:Qo,useEffect:Qo,useImperativeHandle:Qo,useLayoutEffect:Qo,useInsertionEffect:Qo,useMemo:Qo,useReducer:Qo,useRef:Qo,useState:Qo,useDebugValue:Qo,useDeferredValue:Qo,useTransition:Qo,useSyncExternalStore:Qo,useId:Qo,useHostTransitionStatus:Qo,useFormState:Qo,useActionState:Qo,useOptimistic:Qo,useMemoCache:Qo,useCacheRefresh:Qo,useEffectEvent:Qo},gc={readContext:Ta,use:ds,useCallback:function(e,t){return ss().memoizedState=[e,t===void 0?null:t],e},useContext:Ta,useEffect:Vs,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),zs(4194308,4,qs.bind(null,t,e),n)},useLayoutEffect:function(e,t){return zs(4194308,4,e,t)},useInsertionEffect:function(e,t){zs(4,2,e,t)},useMemo:function(e,t){var n=ss();t=t===void 0?null:t;var r=e();if(qo){et(!0);try{e()}finally{et(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=ss();if(n!==void 0){var i=n(t);if(qo){et(!0);try{n(t)}finally{et(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=lc.bind(null,V,e),[r.memoizedState,e]},useRef:function(e){var t=ss();return e={current:e},t.memoizedState=e},useState:function(e){e=Cs(e);var t=e.queue,n=uc.bind(null,V,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:Ys,useDeferredValue:function(e,t){return Qs(ss(),e,t)},useTransition:function(){var e=Cs(!1);return e=ec.bind(null,V,e.queue,!0,!1),ss().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=V,a=ss();if(B){if(n===void 0)throw Error(i(407));n=n()}else{if(n=t(),J===null)throw Error(i(349));X&127||vs(r,t,n)}a.memoizedState=n;var o={value:n,getSnapshot:t};return a.queue=o,Vs(bs.bind(null,r,o,e),[e]),r.flags|=2048,Ls(9,{destroy:void 0},ys.bind(null,r,o,n,t),null),n},useId:function(){var e=ss(),t=J.identifierPrefix;if(B){var n=Zi,r=Xi;n=(r&~(1<<32-tt(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=Jo++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=Zo++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:ac,useFormState:Ms,useActionState:Ms,useOptimistic:function(e){var t=ss();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=fc.bind(null,V,!0,n),n.dispatch=t,[e,t]},useMemoCache:fs,useCacheRefresh:function(){return ss().memoizedState=cc.bind(null,V)},useEffectEvent:function(e){var t=ss(),n={impl:e};return t.memoizedState=n,function(){if(q&2)throw Error(i(440));return n.impl.apply(void 0,arguments)}}},_c={readContext:Ta,use:ds,useCallback:Xs,useContext:Ta,useEffect:Hs,useImperativeHandle:Js,useInsertionEffect:Gs,useLayoutEffect:Ks,useMemo:Zs,useReducer:ms,useRef:Rs,useState:function(){return ms(ps)},useDebugValue:Ys,useDeferredValue:function(e,t){return $s(cs(),Uo.memoizedState,e,t)},useTransition:function(){var e=ms(ps)[0],t=cs().memoizedState;return[typeof e==`boolean`?e:us(e),t]},useSyncExternalStore:_s,useId:oc,useHostTransitionStatus:ac,useFormState:Ns,useActionState:Ns,useOptimistic:function(e,t){return ws(cs(),Uo,e,t)},useMemoCache:fs,useCacheRefresh:sc,useEffectEvent:Ws},vc={readContext:Ta,use:ds,useCallback:Xs,useContext:Ta,useEffect:Hs,useImperativeHandle:Js,useInsertionEffect:Gs,useLayoutEffect:Ks,useMemo:Zs,useReducer:gs,useRef:Rs,useState:function(){return gs(ps)},useDebugValue:Ys,useDeferredValue:function(e,t){var n=cs();return Uo===null?Qs(n,e,t):$s(n,Uo.memoizedState,e,t)},useTransition:function(){var e=gs(ps)[0],t=cs().memoizedState;return[typeof e==`boolean`?e:us(e),t]},useSyncExternalStore:_s,useId:oc,useHostTransitionStatus:ac,useFormState:Is,useActionState:Is,useOptimistic:function(e,t){var n=cs();return Uo===null?(n.baseState=e,[e,n.queue.dispatch]):ws(n,Uo,e,t)},useMemoCache:fs,useCacheRefresh:sc,useEffectEvent:Ws};function yc(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:D({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var bc={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=Ad(),i=_o(r);i.payload=t,n!=null&&(i.callback=n),t=vo(e,i,r),t!==null&&(Nd(t,e,r),yo(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=Ad(),i=_o(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),t=vo(e,i,r),t!==null&&(Nd(t,e,r),yo(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=Ad(),r=_o(n);r.tag=2,t!=null&&(r.callback=t),t=vo(e,r,n),t!==null&&(Nd(t,e,n),yo(t,e,n))}};function xc(e,t,n,r,i,a,o){return e=e.stateNode,typeof e.shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!Hr(n,r)||!Hr(i,a):!0}function Sc(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&bc.enqueueReplaceState(t,t.state,null)}function Cc(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=D({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function wc(e){bi(e)}function Tc(e){console.error(e)}function Ec(e){bi(e)}function Dc(e,t){try{var n=e.onUncaughtError;n(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function Oc(e,t,n){try{var r=e.onCaughtError;r(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function kc(e,t,n){return n=_o(n),n.tag=3,n.payload={element:null},n.callback=function(){Dc(e,t)},n}function Ac(e){return e=_o(e),e.tag=3,e}function jc(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){Oc(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){Oc(t,n,r),typeof i!=`function`&&(_d===null?_d=new Set([this]):_d.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function Mc(e,t,n,r,a){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if(t=n.alternate,t!==null&&Sa(t,n,a,!0),n=jo.current,n!==null){switch(n.tag){case 31:case 13:case 19:return Mo===null?Gd():n.alternate===null&&id===0&&(id=3),n.flags&=-257,n.flags|=65536,n.lanes=a,r===Qa?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([r]):t.add(r),pf(e,r,a)),!1;case 22:return n.flags|=65536,r===Qa?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([r]):n.add(r)),pf(e,r,a)),!1}throw Error(i(435,n.tag))}return pf(e,r,a),Gd(),!1}if(B)return t=jo.current,t===null?(r!==sa&&(t=Error(i(423),{cause:r}),ma(Hi(t,n))),e=e.current.alternate,e.flags|=65536,a&=-a,e.lanes|=a,r=Hi(r,n),a=kc(e.stateNode,r,a),bo(e,a),id!==4&&(id=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=a,r!==sa&&(e=Error(i(422),{cause:r}),ma(Hi(e,n)))),!1;var o=Error(i(520),{cause:r});if(o=Hi(o,n),ud===null?ud=[o]:ud.push(o),id!==4&&(id=2),t===null)return!0;r=Hi(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=a&-a,n.lanes|=e,e=kc(n.stateNode,r,e),bo(n,e),!1;case 1:if(t=n.type,o=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||o!==null&&typeof o.componentDidCatch==`function`&&(_d===null||!_d.has(o))))return n.flags|=65536,a&=-a,n.lanes|=a,a=Ac(a),jc(a,e,n,r),bo(n,a),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var Nc=Error(i(461)),Pc=!1;function Fc(e,t,n,r){t.child=e===null?po(t,null,n,r):fo(t,e.child,n,r)}function Ic(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return wa(t),r=es(e,t,n,o,a,i),s=is(),e!==null&&!Pc?(as(e,t,i),ll(e,t,i)):(B&&s&&ea(t),t.flags|=1,Fc(e,t,r,i),t.child)}function Lc(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!Ni(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,Rc(e,t,a,r,i)):(e=Ii(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!ul(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?Hr:n,n(o,r)&&e.ref===t.ref)return ll(e,t,i)}return t.flags|=1,e=Pi(a,r),e.ref=t.ref,e.return=t,t.child=e}function Rc(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(Hr(a,r)&&e.ref===t.ref){if(Pc=!1,t.pendingProps=r=a,ul(e,i))e.flags&131072&&(Pc=!0);else return t.lanes=e.lanes,ll(e,t,i)}}return Gc(e,t,n,r,i)}function zc(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return Vc(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&qa(t,a===null?null:a.cachePool),a===null?ko():Oo(t,a),Fo(t);else return r=t.lanes=536870912,Vc(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&qa(t,null),ko(),Io()):(qa(t,a.cachePool),Oo(t,a),Io(),t.memoizedState=null);return Fc(e,t,i,n),t.child}function Bc(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function Vc(e,t,n,r,i){var a=Ka();return a=a===null?null:{parent:ja._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&qa(t,null),ko(),Fo(t),e!==null&&Sa(e,t,r,!0),t.childLanes=i,null}function Hc(e,t){return t=el({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function Uc(e,t,n){return fo(t,e.child,null,n),e=Hc(t,t.pendingProps),e.flags|=2,Lo(t),t.memoizedState=null,e}function Wc(e,t,n){var r=t.pendingProps,a=!!(t.flags&128);if(t.flags&=-129,e===null){if(B){if(r.mode===`hidden`)return e=Hc(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},Bc(null,e);if(Po(t),(e=ia)?(e=am(e,oa),e=e!==null&&e.data===`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Yi===null?null:{id:Xi,overflow:Zi},retryLane:536870912,hydrationErrors:null},n=zi(e),n.return=t,t.child=n,ra=t,ia=null)):e=null,e===null)throw ca(t);return t.lanes=536870912,null}return Hc(t,r)}var o=e.memoizedState;if(o!==null){var s=o.dehydrated;if(Po(t),a){if(t.flags&256)t.flags&=-257,t=Uc(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(i(558))}else if(Pc||Sa(e,t,n,!1),a=(n&e.childLanes)!==0,Pc||a){if(Eo.current===null){if(r=J,r!==null&&(s=yt(r,n),s!==0&&s!==o.retryLane))throw o.retryLane=s,Di(e,s),Nd(r,e,s),Nc;Gd()}t=Uc(e,t,n)}else e=o.treeContext,ia=lm(s.nextSibling),ra=t,B=!0,aa=null,oa=!1,e!==null&&na(t,e),t=Hc(t,r),t.flags|=134221824;return t}return e=Pi(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function U(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(i(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function Gc(e,t,n,r,i){return wa(t),n=es(e,t,n,r,void 0,i),r=is(),e!==null&&!Pc?(as(e,t,i),ll(e,t,i)):(B&&r&&ea(t),t.flags|=1,Fc(e,t,n,i),t.child)}function Kc(e,t,n,r,i,a){return wa(t),t.updateQueue=null,n=ns(t,r,n,i),ts(e),r=is(),e!==null&&!Pc?(as(e,t,a),ll(e,t,a)):(B&&r&&ea(t),t.flags|=1,Fc(e,t,n,a),t.child)}function qc(e,t,n,r,i){if(wa(t),t.stateNode===null){var a=Ai,o=n.contextType;typeof o==`object`&&o&&(a=Ta(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=bc,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},ho(t),o=n.contextType,a.context=typeof o==`object`&&o?Ta(o):Ai,a.state=t.memoizedState,o=n.getDerivedStateFromProps,typeof o==`function`&&(yc(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&bc.enqueueReplaceState(a,a.state,null),Co(t,r,a,i),So(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=Cc(n,s);a.props=c;var l=a.context,u=n.contextType;o=Ai,typeof u==`object`&&u&&(o=Ta(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&Sc(t,a,r,o),mo=!1;var f=t.memoizedState;a.state=f,Co(t,r,a,i),So(),l=t.memoizedState,s||f!==l||mo?(typeof d==`function`&&(yc(t,n,d,r),l=t.memoizedState),(c=mo||xc(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,go(e,t),o=t.memoizedProps,u=Cc(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=Ai,typeof l==`object`&&l&&(c=Ta(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&Sc(t,a,r,c),mo=!1,f=t.memoizedState,a.state=f,Co(t,r,a,i),So();var p=t.memoizedState;o!==d||f!==p||mo||e!==null&&e.dependencies!==null&&Ca(e.dependencies)?(typeof s==`function`&&(yc(t,n,s,r),p=t.memoizedState),(u=mo||xc(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&Ca(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,U(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=fo(t,e.child,null,i),t.child=fo(t,null,n,i)):Fc(e,t,n,i),t.memoizedState=a.state,e=t.child):e=ll(e,t,i),e}function Jc(e,t,n,r){return fa(),t.flags|=256,Fc(e,t,n,r),t.child}var Yc={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Xc(e){return{baseLanes:e,cachePool:Ja()}}function Zc(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=cd),e}function Qc(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(Ro.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(B){if(i?No(t):Io(),(e=ia)?(e=am(e,oa),e=e!==null&&e.data!==`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Yi===null?null:{id:Xi,overflow:Zi},retryLane:536870912,hydrationErrors:null},n=zi(e),n.return=t,t.child=n,ra=t,ia=null)):e=null,e===null)throw ca(t);return t.lanes=sm(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(Io(),i=t.mode,a=el({mode:`hidden`,children:a},i),r=Li(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=Xc(n),r.childLanes=Zc(e,o,n),t.memoizedState=Yc,Bc(null,r)):(No(t),$c(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return nl(e,t,a,o,r,c,s,n)}return i?(Io(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=Pi(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&1206910976,c===null?(i=Li(i,a,n,null),i.flags|=2):i=Pi(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,Bc(null,r),r=t.child,i=e.child.memoizedState,i===null?i=Xc(n):(a=i.cachePool,a===null?a=Ja():(s=ja._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=Zc(e,o,n),t.memoizedState=Yc,Bc(e.child,r)):(No(t),n=e.child,e=n.sibling,n=Pi(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&(o=t.deletions,o===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function $c(e,t){return t=el({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function el(e,t){return e=Mi(22,e,null,t),e.lanes=0,e}function tl(e,t,n){return fo(t,e.child,null,n),e=$c(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function nl(e,t,n,r,a,o,s,c){if(n)return t.flags&256?(No(t),t.flags&=-257,tl(e,t,c)):t.memoizedState===null?(Io(),o=a.fallback,s=t.mode,a=el({mode:`visible`,children:a.children},s),o=Li(o,s,c,null),o.flags|=2,a.return=t,o.return=t,a.sibling=o,t.child=a,fo(t,e.child,null,c),a=t.child,a.memoizedState=Xc(c),a.childLanes=Zc(e,r,c),t.memoizedState=Yc,Bc(null,a)):(Io(),t.child=e.child,t.flags|=128,null);if(No(t),sm(o)){if(r=o.nextSibling&&o.nextSibling.dataset,r)var l=r.dgst;return r=l,r!==``&&(a=Error(i(419)),a.stack=``,a.digest=r,ma({value:a,source:null,stack:null})),tl(e,t,c)}if(Pc||Sa(e,t,c,!1),r=(c&e.childLanes)!==0,Pc||r){if(Eo.current!==null)return tl(e,t,c);if(r=J,r!==null&&(a=yt(r,c),a!==0&&a!==s.retryLane))throw s.retryLane=a,Di(e,a),Nd(r,e,a),Nc;return om(o)||Gd(),tl(e,t,c)}return om(o)?(t.flags|=192,t.child=e.child,null):(e=s.treeContext,ia=lm(o.nextSibling),ra=t,B=!0,aa=null,oa=!1,e!==null&&na(t,e),t=$c(t,a.children),t.flags|=134221824,t)}function rl(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ba(e.return,t,n)}function il(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&Vo(n)===null&&(t=e),e=e.sibling}return t}function al(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function ol(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function sl(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=Ro.current;if(t.flags&128)return zo(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,zo(t,o),i===`backwards`&&e!==null?(ol(e),Fc(e,t,r,n),ol(e)):Fc(e,t,r,n),r=B?Ki:0,!s&&e!==null&&e.flags&128)a:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&rl(e,n,t);else if(e.tag===19)rl(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break a;for(;e.sibling===null;){if(e.return===null||e.return===t)break a;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:n=il(t.child),n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,ol(t)),al(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if(e=i.alternate,e!==null&&Vo(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}al(t,!0,n,null,a,r);break;case`together`:al(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:n=il(t.child),n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),al(t,!1,i,n,a,r)}return t.child}function cl(e,t,n){var r=t.pendingProps;return va(t,t.type,r.value),Fc(e,t,r.children,n),t.child}function ll(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),ad|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(Sa(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(i(153));if(t.child!==null){for(e=t.child,n=Pi(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Pi(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function ul(e,t){return(e.lanes&t)!==0||(e=e.dependencies,!!(e!==null&&Ca(e)))}function dl(e,t,n){switch(t.tag){case 3:De(t,t.stateNode.containerInfo),va(t,ja,e.memoizedState.cache),fa();break;case 27:case 5:ke(t);break;case 4:De(t,t.stateNode.containerInfo);break;case 10:va(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,Po(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return No(t),t.flags|=128,null;r=Sa(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?Qc(e,t,n):(No(t),e=ll(e,t,n),e===null?null:e.sibling)}No(t);break;case 19:if(t.flags&128)return sl(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(Sa(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return sl(e,t,n);t.flags|=128}if(i=t.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),zo(t,Ro.current),r)break;return null;case 22:return t.lanes=0,zc(e,t,n,t.pendingProps);case 24:va(t,ja,e.memoizedState.cache)}return ll(e,t,n)}function fl(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)Pc=!0;else{if(!ul(e,n)&&!(t.flags&128))return Pc=!1,dl(e,t,n);Pc=!!(e.flags&131072)}}else Pc=!1,B&&t.flags&1048576&&$i(t,Ki,t.index);switch(t.lanes=0,t.tag){case 16:a:{var r=t.pendingProps;if(e=to(t.elementType),t.type=e,typeof e==`function`)Ni(e)?(r=Cc(e,r),t.tag=1,t=qc(null,t,e,r,n)):(t.tag=0,t=Gc(null,t,e,r,n));else{if(e!=null){var a=e.$$typeof;if(a===ie){t.tag=11,t=Ic(null,t,e,r,n);break a}if(a===se){t.tag=14,t=Lc(null,t,e,r,n);break a}if(a===re){t.tag=10,t.type=e,t=cl(null,t,n);break a}}throw t=ge(e)||e,Error(i(306,t,``))}}return t;case 0:return Gc(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,a=Cc(r,t.pendingProps),qc(e,t,r,a,n);case 3:a:{if(De(t,t.stateNode.containerInfo),e===null)throw Error(i(387));r=t.pendingProps;var o=t.memoizedState;a=o.element,go(e,t),Co(t,r,null,n);var s=t.memoizedState;if(r=s.cache,va(t,ja,r),r!==o.cache&&xa(t,[ja],n,!0),So(),r=s.element,o.isDehydrated){if(o={element:r,isDehydrated:!1,cache:s.cache},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){t=Jc(e,t,r,n);break a}if(r!==a){a=Hi(Error(i(424)),t),ma(a),t=Jc(e,t,r,n);break a}switch(e=t.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName===`HTML`?e.ownerDocument.body:e}for(ia=lm(e.firstChild),ra=t,B=!0,aa=null,oa=!0,n=po(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|134221824,n=n.sibling}else{if(fa(),r===a){t=ll(e,t,n);break a}Fc(e,t,r,n)}t=t.child}return t;case 26:return U(e,t),e===null?(n=Nm(t.type,null,t.pendingProps,null))?t.memoizedState=n:B||(t.stateNode=fp(t.type,t.pendingProps,Te.current,t)):t.memoizedState=Nm(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return ke(t),e===null&&B&&(r=t.stateNode=hm(t.type,t.pendingProps,Te.current),ra=t,oa=!0,a=ia,Sp(t.type)?(um=a,ia=lm(r.firstChild)):ia=a),Fc(e,t,t.pendingProps.children,n),U(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&B&&((a=r=ia)&&(r=rm(r,t.type,t.pendingProps,oa),r===null?a=!1:(t.stateNode=r,ra=t,ia=lm(r.firstChild),oa=!1,a=!0)),a||ca(t)),ke(t),a=t.type,o=t.pendingProps,s=e===null?null:e.memoizedProps,r=o.children,pp(a,o)?r=null:s!==null&&pp(a,s)&&(t.flags|=32),t.memoizedState!==null&&(a=es(e,t,rs,null,null,n),sh._currentValue=a),U(e,t),Fc(e,t,r,n),t.child;case 6:return e===null&&B&&((e=n=ia)&&(n=im(n,t.pendingProps,oa),n===null?e=!1:(t.stateNode=n,ra=t,ia=null,e=!0)),e||ca(t)),null;case 13:return Qc(e,t,n);case 4:return De(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=fo(t,null,r,n):Fc(e,t,r,n),t.child;case 11:return Ic(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,U(e,t),Fc(e,t,r,n),t.child;case 8:return Fc(e,t,t.pendingProps.children,n),t.child;case 12:return Fc(e,t,t.pendingProps.children,n),t.child;case 10:return cl(e,t,n);case 9:return a=t.type._context,r=t.pendingProps.children,wa(t),a=Ta(a),r=r(a),t.flags|=1,Fc(e,t,r,n),t.child;case 14:return Lc(e,t,t.type,t.pendingProps,n);case 15:return Rc(e,t,t.type,t.pendingProps,n);case 19:return sl(e,t,n);case 31:return Wc(e,t,n);case 22:return zc(e,t,n,t.pendingProps);case 24:return wa(t),r=Ta(ja),e===null?(a=Ka(),a===null&&(a=J,o=Ma(),a.pooledCache=o,o.refCount++,o!==null&&(a.pooledCacheLanes|=n),a=o),t.memoizedState={parent:r,cache:a},ho(t),va(t,ja,a)):((e.lanes&n)!==0&&(go(e,t),Co(t,null,null,n),So()),a=e.memoizedState,o=t.memoizedState,a.parent===r?(r=o.cache,va(t,ja,r),r!==a.cache&&xa(t,[ja],n,!0)):(a={parent:r,cache:r},t.memoizedState=a,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=a),va(t,ja,r))),Fc(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),r=t.pendingProps,r.name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:B&&ea(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:U(e,t),Fc(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(i(156,t.tag))}function pl(e){e.flags|=4}function ml(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?Jm(t,r):Jm(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(Hd())e.flags|=8192;else throw no=Qa,Xa}}else e.flags&=-16777217}function hl(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!Ym(t)){if(Hd())e.flags|=8192;else throw no=Qa,Xa}}function gl(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:pt(),e.lanes|=t,ld|=t)}function _l(e,t){if(!B)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function W(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&1206910976,r|=i.flags&1206910976,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function vl(e,t,n){var r=t.pendingProps;switch(ta(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return W(t),null;case 1:return W(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),ya(ja),Oe(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(da(t)?pl(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,pa())),W(t),null;case 26:var a=t.type,o=t.memoizedState;return e===null?(pl(t),o===null?(W(t),ml(t,a,null,r,n)):(W(t),hl(t,o))):o?o===e.memoizedState?(W(t),t.flags&=-16777217):(pl(t),W(t),hl(t,o)):(e=e.memoizedProps,e!==r&&pl(t),W(t),ml(t,a,e,r,n)),null;case 27:if(Ae(t),n=Te.current,a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&pl(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return W(t),t.subtreeFlags&=-33554433,null}e=Ce.current,da(t)?la(t,e):(e=hm(a,r,n),t.stateNode=e,pl(t))}return W(t),t.subtreeFlags&=-33554433,null;case 5:if(Ae(t),a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&pl(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return W(t),t.subtreeFlags&=-33554433,null}if(o=Ce.current,da(t))la(t,o);else{var s=lp(Te.current);switch(o){case 1:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case 2:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;default:switch(a){case`svg`:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case`math`:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;case`script`:o=s.createElement(`div`),o.innerHTML=`<script><\/script>`,o=o.removeChild(o.firstChild);break;case`select`:o=typeof r.is==`string`?s.createElement(`select`,{is:r.is}):s.createElement(`select`),r.multiple?o.multiple=!0:r.size&&(o.size=r.size);break;default:o=typeof r.is==`string`?s.createElement(a,{is:r.is}):s.createElement(a)}}o[Tt]=t,o[Et]=r;a:for(s=t.child;s!==null;){if(s.tag===5||s.tag===6)o.appendChild(s.stateNode);else if(s.tag!==4&&s.tag!==27&&s.child!==null){s.child.return=s,s=s.child;continue}if(s===t)break a;for(;s.sibling===null;){if(s.return===null||s.return===t)break a;s=s.return}s.sibling.return=s.return,s=s.sibling}t.stateNode=o;a:switch(np(o,a,r),a){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break a;case`img`:r=!0;break a;default:r=!1}r&&pl(t)}}return W(t),t.subtreeFlags&=-33554433,ml(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&pl(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(i(166));if(e=Te.current,da(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,a=ra,a!==null)switch(a.tag){case 27:case 5:r=a.memoizedProps}e[Tt]=t,e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||$f(e.nodeValue,n)),e||ca(t,!0)}else e=lp(e).createTextNode(r),e[Tt]=t,t.stateNode=e}return W(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=da(t),n!==null){if(e===null){if(!r)throw Error(i(318));if(e=t.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(557));e[Tt]=t}else fa(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),e=!1}else n=pa(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(Lo(t),t):(Lo(t),null);if(t.flags&128)throw Error(i(558))}return W(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(a=da(t),r!==null&&r.dehydrated!==null){if(e===null){if(!a)throw Error(i(318));if(a=t.memoizedState,a=a===null?null:a.dehydrated,!a)throw Error(i(317));a[Tt]=t}else fa(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),a=!1}else a=pa(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),a=!0;if(!a)return t.flags&256?(Lo(t),t):(Lo(t),null)}return Lo(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,a=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(a=r.alternate.memoizedState.cachePool.pool),o=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(o=r.memoizedState.cachePool.pool),o!==a&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),gl(t,t.updateQueue),W(t),null);case 4:return Oe(),e===null&&Uf(t.stateNode.containerInfo),t.flags|=67108864,W(t),null;case 10:return ya(t.type),W(t),null;case 19:if(Bo(t),r=t.memoizedState,r===null)return W(t),null;if(a=!!(t.flags&128),o=r.rendering,o===null){if(a)_l(r,!1);else{if(id!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(o=Vo(e),o!==null){for(t.flags|=128,_l(r,!1),e=o.updateQueue,t.updateQueue=e,gl(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)Fi(n,e),n=n.sibling;return zo(t,Ro.current&1|2),B&&Qi(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&Ue()>hd&&(t.flags|=128,a=!0,_l(r,!1),t.lanes=4194304)}}else{if(!a){if(e=Vo(o),e!==null){if(t.flags|=128,a=!0,e=e.updateQueue,t.updateQueue=e,gl(t,e),_l(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!o.alternate&&!B)return W(t),null}else 2*Ue()-r.renderingStartTime>hd&&n!==536870912&&(t.flags|=128,a=!0,_l(r,!1),t.lanes=4194304)}r.isBackwards?(o.sibling=t.child,t.child=o):(e=r.last,e===null?t.child=o:e.sibling=o,r.last=o)}if(r.tail!==null){e=r.tail;a:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break a}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=Ue(),e.sibling=null,o=Ro.current,o=a?o&1|2:o&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||B?zo(t,o):(n=o,F(jo,t),F(Ro,n),Mo===null&&(Mo=t)),B&&Qi(t,r.treeForkCount),e}return W(t),null;case 22:case 23:return Lo(t),Ao(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(W(t),t.subtreeFlags&6&&(t.flags|=8192)):W(t),n=t.updateQueue,n!==null&&gl(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&Se(Ga),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),ya(ja),W(t),null;case 25:return null;case 30:return t.flags|=33554432,W(t),null}throw Error(i(156,t.tag))}function yl(e,t){switch(ta(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return ya(ja),Oe(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Ae(t),null;case 31:if(t.memoizedState!==null){if(Lo(t),t.alternate===null)throw Error(i(340));fa()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(Lo(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(i(340));fa()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return Bo(t),e=t.flags,e&65536?(t.flags=e&-65537|128,e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return Oe(),null;case 10:return ya(t.type),null;case 22:case 23:return Lo(t),Ao(),e!==null&&Se(Ga),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return ya(ja),null;case 25:return null;default:return null}}function bl(e,t){switch(ta(t),t.tag){case 3:ya(ja),Oe();break;case 26:case 27:case 5:Ae(t);break;case 4:Oe();break;case 31:t.memoizedState!==null&&Lo(t);break;case 13:Lo(t);break;case 19:Bo(t);break;case 10:ya(t.type);break;case 22:case 23:Lo(t),Ao(),e!==null&&Se(Ga);break;case 24:ya(ja)}}function xl(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){Q(t,t.return,e)}}function Sl(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){Q(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){Q(t,t.return,e)}}function Cl(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{To(t,n)}catch(t){Q(e,e.return,t)}}}function wl(e,t,n){n.props=Cc(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){Q(e,t,n)}}function Tl(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=_i(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=Pp(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new Fp(e);m(e.child,!1,Qp,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){Q(e,t,n)}}function El(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){Q(e,t,n)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){Q(e,t,n)}else n.current=null}}function Dl(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)em(e.stateNode,t[n])}function Ol(e){for(var t=e.return;t!==null&&(jl(t)&&em(e.stateNode,t.stateNode),!Al(t));)t=t.return}function kl(e){for(var t=e.return;t!==null&&(jl(t)&&tm(e.stateNode,t.stateNode),!Al(t));)t=t.return}function Al(e){return e.tag===5||e.tag===3||e.tag===27}function jl(e){return e&&e.tag===7&&e.stateNode!==null}function Ml(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{a:switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break a;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){Q(e,e.return,t)}}function Nl(e,t,n){try{var r=e.stateNode;ip(r,e.type,n,t),r[Et]=t}catch(t){Q(e,e.return,t)}}function Pl(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Sp(e.type)||e.tag===4}function Fl(e){a:for(;;){for(;e.sibling===null;){if(e.return===null||Pl(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Sp(e.type)||e.flags&2||e.child===null||e.tag===4)continue a;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Il(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):(t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n,t.appendChild(i),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=bn)),Dl(e,r),L=!0;else if(i!==4&&(i===27&&(Dl(e,r),r=null,Sp(e.type)&&(n=e.stateNode,t=null)),e=e.child,e!==null))for(Il(e,t,n,r),e=e.sibling;e!==null;)Il(e,t,n,r),e=e.sibling}function Ll(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),Dl(e,r),L=!0;else if(i!==4&&(i===27&&(Dl(e,r),r=null,Sp(e.type)&&(n=e.stateNode)),e=e.child,e!==null))for(Ll(e,t,n,r),e=e.sibling;e!==null;)Ll(e,t,n,r),e=e.sibling}function Rl(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);np(t,r,n),t[Tt]=e,t[Et]=n}catch(t){Q(e,e.return,t)}}var zl=!1,Bl=null;function Vl(e){(e.tag===30||e.subtreeFlags&33554432)&&(zl=!0)}var Hl=null;function Ul(){var e=Hl;return Hl=null,e}var Wl=0;function G(e,t,n,r,i){return Wl=0,Gl(e.child,t,n,r,i)}function Gl(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=Op(o);r.push(s),s.view&&(a=!0)}else a||Op(o).view&&(a=!0);zl=!0,Tp(o,Wl===0?t:t+`_`+Wl,n),Wl++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||Gl(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function Kl(e,t){for(;e!==null;)e.tag===5?Ep(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||Kl(e.child,t),e=e.sibling}function ql(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(ql(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(i(544));var n=t.name;t=yi(t.default,t.share),t!==`none`&&(G(e,n,t,null,!1)||Kl(e.child,!1))}e=e.sibling}}function Jl(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=_i(r,n),a=yi(r.default,n.paired?r.share:r.enter);a===`none`?ql(e):G(e,i,a,null,!1)?(ql(e),n.paired||t||Md(e,r.onEnter)):Kl(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)Jl(e,t),e=e.sibling;else ql(e)}function Yl(e){if(Bl!==null&&Bl.size!==0){var t=Bl;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=yi(n.default,n.share);if(a!==`none`&&(G(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,Md(e,n.onShare)):Kl(e.child,!1)),t.delete(r),t.size===0)break}}}Yl(e)}e=e.sibling}}}function Xl(e){if(e.tag===30){var t=e.memoizedProps,n=_i(t,e.stateNode),r=Bl===null?void 0:Bl.get(n),i=yi(t.default,r===void 0?t.exit:t.share);i!==`none`&&(G(e,n,i,null,!1)?r===void 0?Md(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,Bl.delete(n),Md(e,t.onShare)):Kl(e.child,!1)),Bl!==null&&Yl(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)Xl(e),e=e.sibling;else Bl!==null&&Yl(e)}function Zl(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=_i(t,e.stateNode);t=yi(t.default,t.update),e.flags&=-5,t!==`none`&&G(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&Zl(e);e=e.sibling}}function Ql(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,Kl(e.child,!1))}Ql(e)}e=e.sibling}}function $l(e){if(e.tag===30)e.stateNode.paired=null,Kl(e.child,!1),Ql(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)$l(e),e=e.sibling;else Ql(e)}function eu(e){for(e=e.child;e!==null;)e.tag===30?Kl(e.child,!1):e.subtreeFlags&33554432&&eu(e),e=e.sibling}function tu(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&Wl<a.length){var l=a[Wl],u=Op(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&Tp(c,Wl===0?n:n+`_`+Wl,i),s&&e.flags&4||(Hl===null&&(Hl=[]),Hl.push(c,Wl===0?r:r+`_`+Wl,t.memoizedProps)),Wl++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:tu(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function nu(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=_i(n,r),a=yi(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(kp)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;Wl=0,i=tu(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||Md(e,n.onUpdate))}else e.subtreeFlags&33554432&&nu(e,t);e=e.sibling}}var ru=!1,K=!1,iu=!1,au=!1,ou=typeof WeakSet==`function`?WeakSet:Set,su=null,cu=!1,lu=!1,uu=!1,du=!1;function fu(e,t,n){if(e=e.containerInfo,sp=gh,e=qr(e),Jr(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else a:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break a}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;b:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break b;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(cp={focusedElem:e,selectionRange:r},gh=!1,n=(n&335544064)===n,su=t,t=n?9270:1024;su!==null;){if(e=su,n&&(r=e.deletions,r!==null))for(a=0;a<r.length;a++)n&&Xl(r[a]);if(e.alternate===null&&e.flags&2)n&&Vl(e),pu(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&Xl(r),pu(n);continue}if(r!==null&&r.memoizedState!==null){n&&Vl(e),pu(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,su=r):(n&&Zl(e),pu(n))}}Bl=null}function pu(e){for(;su!==null;){var t=su,n=e,r=t.alternate,a=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(a&1024&&r!==null){n=void 0,a=r.memoizedProps,r=r.memoizedState;var o=t.stateNode;try{var s=Cc(t.type,a);n=o.getSnapshotBeforeUpdate(s,r),o.__reactInternalSnapshotBeforeUpdate=n}catch(e){Q(t,t.return,e)}}break;case 3:if(a&1024){if(r=t.stateNode.containerInfo,n=r.nodeType,n===9)nm(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:nm(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=_i(r.memoizedProps,r.stateNode),a=t.memoizedProps,a=yi(a.default,a.update),a!==`none`&&G(r,n,a,r.memoizedState=[],!0));break;default:if(a&1024)throw Error(i(163))}if(r=t.sibling,r!==null){r.return=t.return,su=r;break}su=t.return}}function mu(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:Pu(e,n),r&4&&xl(5,n);break;case 1:if(Pu(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){Q(n,n.return,e)}else{var i=Cc(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){Q(n,n.return,e)}}}r&64&&Cl(n),r&512&&Tl(n,n.return);break;case 3:if(Pu(e,n),r&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}try{To(e,t)}catch(e){Q(n,n.return,e)}}break;case 27:t===null&&r&4&&Rl(n);case 26:case 5:Pu(e,n),t===null&&r&4&&Ml(n),r&512&&Tl(n,n.return);break;case 12:Pu(e,n);break;case 31:Pu(e,n),r&4&&Cu(e,n);break;case 13:Pu(e,n),r&4&&wu(e,n),r&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=gf.bind(null,n),cm(e,n))));break;case 22:if(r=n.memoizedState!==null||ru,!r){var a=t!==null&&t.memoizedState!==null||K;t=ru,i=K,ru=r,(K=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),Iu(e,n,r)):Pu(e,n),ru=t,K=i}break;case 30:Pu(e,n),r&512&&Tl(n,n.return);break;case 7:r&512&&Tl(n,n.return);default:Pu(e,n)}}function hu(e,t){for(e=e.child;e!==null;)gu(e,t),e=e.sibling}function gu(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){Q(e,e.return,t)}_u(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,L=!0}catch(t){Q(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?wp(s,!0):wp(e.stateNode,!1)}catch(t){Q(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&hu(e,t);break;default:hu(e,t)}}function _u(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){a:{var n=e,r=t;switch(n.tag){case 4:gu(n,r);break a;case 22:n.memoizedState===null&&_u(n,r);break a;default:_u(n,r)}}e=e.sibling}}function vu(e){var t=e.alternate;t!==null&&(e.alternate=null,vu(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&Pt(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var yu=null,bu=!1;function xu(e,t,n){for(n=n.child;n!==null;)Su(e,t,n),n=n.sibling}function Su(e,t,n){if($e&&typeof $e.onCommitFiberUnmount==`function`)try{$e.onCommitFiberUnmount(Qe,n)}catch{}switch(n.tag){case 26:K||El(n,t),xu(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!K&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:K||El(n,t),kl(n);var r=yu,i=bu;Sp(n.type)&&(yu=n.stateNode,bu=!1),xu(e,t,n),gm(n.stateNode,n.type,n.memoizedProps),yu=r,bu=i;break;case 5:K||El(n,t),kl(n);case 6:if(n.tag===6&&kl(n),r=yu,i=bu,yu=null,xu(e,t,n),yu=r,bu=i,yu!==null){if(bu)try{(yu.nodeType===9?yu.body:yu.nodeName===`HTML`?yu.ownerDocument.body:yu).removeChild(n.stateNode),L=!0}catch(e){Q(n,t,e)}else try{yu.removeChild(n.stateNode),L=!0}catch(e){Q(n,t,e)}}break;case 18:yu!==null&&(bu?(e=yu,Cp(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),Hh(e)):Cp(yu,n.stateNode));break;case 4:r=yu,i=bu,yu=n.stateNode.containerInfo,bu=!0,xu(e,t,n),yu=r,bu=i;break;case 0:case 11:case 14:case 15:Sl(2,n,t),K||Sl(4,n,t),xu(e,t,n);break;case 1:K||(El(n,t),r=n.stateNode,typeof r.componentWillUnmount==`function`&&wl(n,t,r)),xu(e,t,n);break;case 21:xu(e,t,n);break;case 22:K=(r=K)||n.memoizedState!==null,xu(e,t,n),K=r;break;case 30:El(n,t),xu(e,t,n);break;case 7:K||El(n,t),xu(e,t,n);break;default:xu(e,t,n)}}function Cu(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Hh(e)}catch(e){Q(t,t.return,e)}}}function wu(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Hh(e)}catch(e){Q(t,t.return,e)}}function Tu(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new ou),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new ou),t;default:throw Error(i(435,e.tag))}}function Eu(e,t){var n=Tu(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=_f.bind(null,e,t);t.then(r,r)}})}function Du(e,t,n){var r=t.deletions;if(r!==null)for(var a=0;a<r.length;a++){var o=r[a],s=e,c=t,l=c;a:for(;l!==null;){switch(l.tag){case 27:if(Sp(l.type)){yu=l.stateNode,bu=!1;break a}break;case 5:yu=l.stateNode,bu=!1;break a;case 3:case 4:yu=l.stateNode.containerInfo,bu=!0;break a}l=l.return}if(yu===null)throw Error(i(160));Su(s,c,o),yu=null,bu=!1,s=o.alternate,s!==null&&(s.return=null),o.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)ku(t,e,n),t=t.sibling}var Ou=null;function ku(e,t,n){var r=e.alternate,a=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(a&4&&(r=e.updateQueue,r=r===null?null:r.events,r!==null))for(var o=0;o<r.length;o++){var s=r[o];s.ref.impl=s.nextImpl}Du(t,e,n),Au(e),a&4&&(Sl(3,e,e.return),xl(3,e),Sl(5,e,e.return));break;case 1:Du(t,e,n),Au(e),a&512&&(K||r===null||El(r,r.return)),a&64&&ru&&(e=e.updateQueue,e!==null&&(t=e.callbacks,t!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t))));break;case 26:if(o=Ou,Du(t,e,n),Au(e),a&512&&(K||r===null||El(r,r.return)),a&4){if(a=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(ru)e.stateNode=fp(e.type,e.memoizedProps,t.containerInfo,e);else{a:{t=e.type,n=e.memoizedProps,a=o.ownerDocument||o;b:switch(t){case`title`:r=a.getElementsByTagName(`title`)[0],(!r||r[Mt]||r[Tt]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=a.createElement(t),a.head.insertBefore(r,a.querySelector(`head > title`))),np(r,t,n),r[Tt]=e,Rt(r),t=r;break a;case`link`:if(o=Gm(`link`,`href`,a).get(t+(n.href||``))){for(s=0;s<o.length;s++)if(r=o[s],r.getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){o.splice(s,1);break b}}r=a.createElement(t),np(r,t,n),a.head.appendChild(r);break;case`meta`:if(o=Gm(`meta`,`content`,a).get(t+(n.content||``))){for(s=0;s<o.length;s++)if(r=o[s],r.getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){o.splice(s,1);break b}}r=a.createElement(t),np(r,t,n),a.head.appendChild(r);break;default:throw Error(i(468,t))}r[Tt]=e,Rt(r),t=r}e.stateNode=t}}else ru||Km(o,e.type,e.stateNode)}else e.stateNode=Bm(o,n,e.memoizedProps)}else a===n?n===null&&e.stateNode!==null&&Nl(e,e.memoizedProps,r.memoizedProps):(a===null?(t=r.stateNode,t===null||K||t.parentNode.removeChild(t)):a.count--,n===null?ru||Km(o,e.type,e.stateNode):Bm(o,n,e.memoizedProps))}break;case 27:Du(t,e,n),Au(e),a&512&&(K||r===null||El(r,r.return)),r!==null&&a&4&&Nl(e,e.memoizedProps,r.memoizedProps);break;case 5:if(o=iu,iu=!1,Du(t,e,n),iu=o,Au(e),a&512&&(K||r===null||El(r,r.return)),e.flags&32){t=e.stateNode;try{fn(t,``),L=!0}catch(t){Q(e,e.return,t)}}a&4&&e.stateNode!=null&&(t=e.memoizedProps,Nl(e,t,r===null?t:r.memoizedProps)),a&1024&&(au=!0);break;case 6:if(Du(t,e,n),Au(e),a&4){if(e.stateNode===null)throw Error(i(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,L=!0}catch(t){Q(e,e.return,t)}}break;case 3:if(L=!1,Wm=null,o=Ou,Ou=bm(t.containerInfo),Du(t,e,n),Ou=o,Au(e),a&4&&r!==null&&r.memoizedState.isDehydrated)try{Hh(t.containerInfo)}catch(t){Q(e,e.return,t)}au&&(au=!1,ju(e)),L=!1;break;case 4:a=iu,iu=ru,r=Jt(),o=Ou,Ou=bm(e.stateNode.containerInfo),Du(t,e,n),Au(e),Ou=o,L&&lu&&(uu=!0),L=r,iu=a;break;case 12:Du(t,e,n),Au(e);break;case 31:Du(t,e,n),Au(e),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,Eu(e,t)));break;case 13:Du(t,e,n),Au(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(pd=Ue()),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,Eu(e,t)));break;case 22:o=e.memoizedState!==null,s=r!==null&&r.memoizedState!==null;var c=ru,l=K,u=iu;ru=c||o,iu=u||o,K=l||s,Du(t,e,n),K=l,iu=u,ru=c,Au(e),a&8192&&(t=e.stateNode,t._visibility=o?t._visibility&-2:t._visibility|1,!o||r===null||s||ru||K||(t=s||K,n=ru,r=K,ru=o||ru,K=t,Fu(e,2),ru=n,K=r),!o&&iu||hu(e,o)),a&4&&(t=e.updateQueue,t!==null&&(n=t.retryQueue,n!==null&&(t.retryQueue=null,Eu(e,n))));break;case 19:Du(t,e,n),Au(e),a&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,Eu(e,t)));break;case 30:a&512&&(K||r===null||El(r,r.return)),a=Jt(),o=lu,s=(n&335544064)===n,c=e.memoizedProps,lu=s&&yi(c.default,c.update)!==`none`,Du(t,e,n),Au(e),s&&r!==null&&L&&(e.flags|=4),lu=o,L=a;break;case 21:break;case 7:a&512&&(K||r===null||El(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:Du(t,e,n),Au(e)}}function Au(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(Pl(r)){n=r;break}r=r.return}r=null;for(var a=e.return;a!==null;){if(jl(a)){var o=a.stateNode;r===null?r=[o]:r.push(o)}if(Al(a))break;a=a.return}var s=r;if(n==null)throw Error(i(160));switch(n.tag){case 27:var c=n.stateNode;Ll(e,Fl(e),c,s);break;case 5:var l=n.stateNode;n.flags&32&&(fn(l,``),n.flags&=-33),Ll(e,Fl(e),l,s);break;case 3:case 4:var u=n.stateNode.containerInfo;Il(e,Fl(e),u,s);break;default:throw Error(i(161))}}catch(t){Q(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function ju(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;ju(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,gh=!0,t.reset(),gh=!1),e=e.sibling}}function Mu(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)Nu(t,e),t=t.sibling;else nu(t,!1)}function Nu(e,t){var n=e.alternate;if(n===null)Jl(e,!1);else switch(e.tag){case 3:if(du=cu=!1,Ul(),Mu(t,e),!cu&&!uu){if(e=Hl,e!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];Ep(n,e[r+2]),n=n.ownerDocument.documentElement,n!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),du=!0}Hl=null;break;case 5:Mu(t,e);break;case 4:r=cu,cu=!1,Mu(t,e),cu&&(uu=!0),cu=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?Mu(t,e):Jl(e,!1));break;case 30:r=cu,i=Ul(),cu=!1,Mu(t,e),cu&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=_i(a,o),o=_i(n.memoizedProps,o);var s=yi(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,Wl=0,t=tu(e,n,t,o,s,a,!0),Wl!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(Md(e,e.memoizedProps.onUpdate),Hl=i):i!==null&&(i.push.apply(i,Hl),Hl=i),cu=e.flags&32?!0:r;break;default:Mu(t,e)}}function Pu(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)mu(e,t.alternate,t),t=t.sibling}function Fu(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:Sl(4,n,n.return),Fu(n,r);break;case 1:El(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&wl(n,n.return,i),Fu(n,r);break;case 27:r&2&&gm(n.stateNode,n.type,n.memoizedProps);case 5:El(n,n.return),n.tag!==5&&n.tag!==27||kl(n),Fu(n,r);break;case 6:kl(n);break;case 26:El(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||K||i.parentNode.removeChild(i),Fu(n,r);break;case 22:n.memoizedState===null&&Fu(n,r);break;case 30:El(n,n.return),Fu(n,r);break;case 7:El(n,n.return);default:Fu(n,r)}e=e.sibling}}function Iu(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:Iu(i,a,n),xl(4,a);break;case 1:if(Iu(i,a,n),r=a,i=r.stateNode,typeof i.componentDidMount==`function`)try{i.componentDidMount()}catch(e){Q(r,r.return,e)}if(r=a,i=r.updateQueue,i!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)wo(l[i],c)}catch(e){Q(r,r.return,e)}}s&&o&64&&Cl(a),Tl(a,a.return);break;case 27:n&2&&Rl(a);case 5:a.tag!==5&&a.tag!==27||Ol(a),Iu(i,a,n),s&&r===null&&o&4&&Ml(a),Tl(a,a.return);break;case 6:Ol(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||ru||Km(bm(c.ownerDocument),a.type,c),Iu(i,a,n),s&&r===null&&o&4&&Ml(a),Tl(a,a.return);break;case 12:Iu(i,a,n);break;case 31:Iu(i,a,n),s&&o&4&&Cu(i,a);break;case 13:Iu(i,a,n),s&&o&4&&wu(i,a);break;case 22:a.memoizedState===null&&Iu(i,a,n),Tl(a,a.return);break;case 30:Iu(i,a,n),Tl(a,a.return);break;case 7:Tl(a,a.return);default:Iu(i,a,n)}t=t.sibling}}function Lu(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&Na(n))}function Ru(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&Na(e))}function zu(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)Bu(e,t,n,r),t=t.sibling;else i&&eu(t)}function Bu(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&$l(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:zu(e,t,n,r),a&2048&&xl(9,t);break;case 1:zu(e,t,n,r);break;case 3:zu(e,t,n,r),i&&du&&(e=e.containerInfo,e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,e.style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),e=e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==a&&(t.refCount++,a!=null&&Na(a)));break;case 12:if(a&2048){zu(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){Q(t,t.return,e)}}else zu(e,t,n,r);break;case 31:zu(e,t,n,r);break;case 13:zu(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&$l(t),o._visibility&2?zu(e,t,n,r):(o._visibility|=2,Vu(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&$l(s),o._visibility&2?zu(e,t,n,r):Hu(e,t)),a&2048&&Lu(s,t);break;case 24:zu(e,t,n,r),a&2048&&Ru(t.alternate,t);break;case 30:i&&(a=t.alternate,a!==null&&(Kl(a.child,!0),Kl(t.child,!0))),zu(e,t,n,r);break;default:zu(e,t,n,r)}}function Vu(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:Vu(a,o,s,c,i),xl(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,Vu(a,o,s,c,i)):u._visibility&2?Vu(a,o,s,c,i):Hu(a,o),i&&l&2048&&Lu(o.alternate,o);break;case 24:Vu(a,o,s,c,i),i&&l&2048&&Ru(o.alternate,o);break;default:Vu(a,o,s,c,i)}t=t.sibling}}function Hu(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:Hu(n,r),i&2048&&Lu(r.alternate,r);break;case 24:Hu(n,r),i&2048&&Ru(r.alternate,r);break;default:Hu(n,r)}t=t.sibling}}var Uu=8192;function Wu(e,t,n){if(e.subtreeFlags&Uu)for(e=e.child;e!==null;)Gu(e,t,n),e=e.sibling}function Gu(e,t,n){switch(e.tag){case 26:Wu(e,t,n),e.flags&Uu&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&Zm(n,e)):Qm(n,Ou,e.memoizedState,e.memoizedProps));break;case 5:Wu(e,t,n),e.flags&Uu&&(e=e.stateNode,(t&335544128)===t&&Zm(n,e));break;case 3:case 4:var r=Ou;Ou=bm(e.stateNode.containerInfo),Wu(e,t,n),Ou=r;break;case 22:e.memoizedState===null&&(r=e.alternate,r!==null&&r.memoizedState!==null?(r=Uu,Uu=16777216,Wu(e,t,n),Uu=r):Wu(e,t,n));break;case 30:if((e.flags&Uu)!==0&&(r=e.memoizedProps.name,r!=null&&r!==`auto`)){var i=e.stateNode;i.paired=null,Bl===null&&(Bl=new Map),Bl.set(r,i)}Wu(e,t,n);break;default:Wu(e,t,n)}}function Ku(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function qu(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];su=r,Xu(r,e)}Ku(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Ju(e),e=e.sibling}function Ju(e){switch(e.tag){case 0:case 11:case 15:qu(e),e.flags&2048&&Sl(9,e,e.return);break;case 3:qu(e);break;case 12:qu(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Yu(e)):qu(e);break;default:qu(e)}}function Yu(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];su=r,Xu(r,e)}Ku(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:Sl(8,t,t.return),Yu(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,Yu(t));break;default:Yu(t)}e=e.sibling}}function Xu(e,t){for(;su!==null;){var n=su;switch(n.tag){case 0:case 11:case 15:Sl(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:Na(n.memoizedState.cache)}if(r=n.child,r!==null)r.return=n,su=r;else a:for(n=e;su!==null;){r=su;var i=r.sibling,a=r.return;if(vu(r),r===n){su=null;break a}if(i!==null){i.return=a,su=i;break a}su=a}}}var Zu={getCacheForType:function(e){var t=Ta(ja),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Ta(ja).controller.signal}},Qu=typeof WeakMap==`function`?WeakMap:Map,q=0,J=null,Y=null,X=0,Z=0,$u=null,ed=!1,td=!1,nd=!1,rd=0,id=0,ad=0,od=0,sd=0,cd=0,ld=0,ud=null,dd=null,fd=!1,pd=0,md=0,hd=1/0,gd=null,_d=null,vd=0,yd=null,bd=null,xd=0,Sd=0,Cd=null,wd=null,Td=null,Ed=null,Dd=null,Od=0,kd=null;function Ad(){return q&2&&X!==0?X&-X:N.T===null?St():Nf()}function jd(){if(cd===0){if(!(X&536870912)||B){var e=ot;ot<<=1,!(ot&3932160)&&(ot=262144),cd=e}else cd=536870912}return e=jo.current,e!==null&&(e.flags|=32),cd}function Md(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=Pp(_i(e.memoizedProps,n))),Ed===null&&(Ed=[]),Ed.push(t.bind(null,r))}}function Nd(e,t,n){(e===J&&(Z===2||Z===9)||e.cancelPendingCommit!==null)&&(Bd(e,0),Ld(e,X,cd,!1)),ht(e,n),q&2&&e===J||(e===J&&(!(q&2)&&(od|=n),id===4&&Ld(e,X,cd,!1)),Tf(e))}function Pd(e,t,n){if(q&6)throw Error(i(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||ut(e,t),a=r?Jd(e,t):Kd(e,t,!0),o=r;do{if(a===0){td&&!r&&Ld(e,t,0,!1);break}if(n=e.current.alternate,o&&!Id(n))a=Kd(e,t,!1),o=!1;else{if(a===2){if(o=t,e.errorRecoveryDisabledLanes&o)var s=0;else s=e.pendingLanes&-536870913,s=s===0?s&536870912?536870912:0:s;if(s!==0){t=s;a:{var c=e;a=ud;var l=c.current.memoizedState.isDehydrated;if(l&&(Bd(c,s).flags|=256),s=Kd(c,s,!1),s!==2&&s!==6){if(nd&&!l){c.errorRecoveryDisabledLanes|=o,od|=o,a=4;break a}o=dd,dd=a,o!==null&&(dd===null?dd=o:dd.push.apply(dd,o))}a=s}if(o=!1,a!==2)continue}}if(a===1){Bd(e,0),Ld(e,t,0,!0);break}a:{switch(r=e,o=a,o){case 0:case 1:throw Error(i(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:Ld(r,t,cd,!ed);break a;case 2:dd=null;break;case 3:case 5:break;default:throw Error(i(329))}if((t&62914560)===t&&(a=pd+300-Ue(),10<a)){if(Ld(r,t,cd,!ed),lt(r,0,!0)!==0)break a;xd=t,r.timeoutHandle=gp(Fd.bind(null,r,n,dd,gd,fd,t,cd,od,ld,ed,o,`Throttled`,-0,0),a);break a}Fd(r,n,dd,gd,fd,t,cd,od,ld,ed,o,null,-0,0)}break}}while(1);Tf(e)}function Fd(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:bn},Bl=null,Gu(t,a,d),h&&(m=d,h=e.containerInfo,h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition,h!=null&&(m.count++,m.waitingForViewTransition=!0,m=nh.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?pd-Ue():(a&4194048)===a?md-Ue():0,m=eh(d,m),m!==null)?(xd=a,e.cancelPendingCommit=m(tf.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),Ld(e,a,o,!l)):tf(e,t,a,n,r,i,o,s,c,l,u,d)}function Id(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!Vr(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Ld(e,t,n,r){t=dt(e,t),t&=~sd,t&=~od,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-tt(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&_t(e,n,t)}function Rd(){return q&6?!0:(Ef(0,!1),!1)}function zd(){if(Y!==null){if(Z===0)var e=Y.return;else e=Y,_a=ga=null,os(e),ao=null,oo=0,e=Y;for(;e!==null;)bl(e.alternate,e),e=e.return;Y=null}}function Bd(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,_p(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),xd=0,zd(),J=e,Y=n=Pi(e.current,null),X=t,Z=0,$u=null,ed=!1,td=ut(e,t),nd=!1,ld=cd=sd=od=ad=id=0,dd=ud=null,fd=!1,rd=dt(e,t),wi(),n}function Vd(e,t){V=null,N.H=H,t===Ya||t===Za?(t=ro(),Z=3):t===Xa?(t=ro(),Z=4):Z=t===Nc?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,$u=t,Y===null&&(id=1,Dc(e,Hi(t,e.current)))}function Hd(){var e=jo.current;return e===null?!0:(X&4194048)===X?Mo===null:(X&62914560)===X||X&536870912?e===Mo:!1}function Ud(){var e=N.H;return N.H=H,e===null?H:e}function Wd(){var e=N.A;return N.A=Zu,e}function Gd(){id=4,ed||(X&4194048)!==X&&jo.current!==null||(td=!0),!(ad&134217727)&&!(od&134217727)||J===null||Ld(J,X,cd,!1)}function Kd(e,t,n){var r=q;q|=2;var i=Ud(),a=Wd();(J!==e||X!==t)&&(gd=null,Bd(e,t)),t=!1;var o=id;a:do try{if(Z!==0&&Y!==null){var s=Y,c=$u;switch(Z){case 8:zd(),o=6;break a;case 3:case 2:case 9:case 6:jo.current===null&&(t=!0);var l=Z;if(Z=0,$u=null,Qd(e,s,c,l),n&&td){o=0;break a}break;default:l=Z,Z=0,$u=null,Qd(e,s,c,l)}}qd(),o=id;break}catch(t){Vd(e,t)}while(1);return t&&e.shellSuspendCounter++,_a=ga=null,q=r,N.H=i,N.A=a,Y===null&&(J=null,X=0,wi()),o}function qd(){for(;Y!==null;)Xd(Y)}function Jd(e,t){var n=q;q|=2;var r=Ud(),a=Wd();J!==e||X!==t?(gd=null,hd=Ue()+500,Bd(e,t)):td=ut(e,t);a:do try{if(Z!==0&&Y!==null){t=Y;var o=$u;b:switch(Z){case 1:Z=0,$u=null,Qd(e,t,o,1);break;case 2:case 9:if($a(o)){Z=0,$u=null,Zd(t);break}t=function(){Z!==2&&Z!==9||J!==e||(Z=7),Tf(e)},o.then(t,t);break a;case 3:Z=7;break a;case 4:Z=5;break a;case 7:$a(o)?(Z=0,$u=null,Zd(t)):(Z=0,$u=null,Qd(e,t,o,7));break;case 5:var s=null;switch(Y.tag){case 26:s=Y.memoizedState;case 5:case 27:var c=Y;if(s?Ym(s):c.stateNode.complete){Z=0,$u=null;var l=c.sibling;if(l!==null)Y=l;else{var u=c.return;u===null?Y=null:(Y=u,$d(u))}break b}}Z=0,$u=null,Qd(e,t,o,5);break;case 6:Z=0,$u=null,Qd(e,t,o,6);break;case 8:zd(),id=6;break a;default:throw Error(i(462))}}Yd();break}catch(t){Vd(e,t)}while(1);return _a=ga=null,N.H=r,N.A=a,q=n,Y===null?(J=null,X=0,wi(),id):0}function Yd(){for(;Y!==null&&!Ve();)Xd(Y)}function Xd(e){var t=fl(e.alternate,e,rd);e.memoizedProps=e.pendingProps,t===null?$d(e):Y=t}function Zd(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=Kc(n,t,t.pendingProps,t.type,void 0,X);break;case 11:t=Kc(n,t,t.pendingProps,t.type.render,t.ref,X);break;case 5:os(t);var r=t;r===ra&&(B?(ua(r),r.tag===5&&r.stateNode!=null&&(ia=r.stateNode)):(ua(r),B=!0));default:bl(n,t),t=Y=Fi(t,rd),t=fl(n,t,rd)}e.memoizedProps=e.pendingProps,t===null?$d(e):Y=t}function Qd(e,t,n,r){_a=ga=null,os(t),ao=null,oo=0;var i=t.return;try{if(Mc(e,i,t,n,X)){id=1,Dc(e,Hi(n,e.current)),Y=null;return}}catch(t){if(i!==null)throw Y=i,t;id=1,Dc(e,Hi(n,e.current)),Y=null;return}t.flags&32768?(B||r===1?e=!0:td||X&536870912?e=!1:(ed=e=!0,(r===2||r===9||r===3||r===6)&&(r=jo.current,r!==null&&r.tag===13&&(r.flags|=16384))),ef(t,e)):$d(t)}function $d(e){var t=e;do{if(t.flags&32768){ef(t,ed);return}e=t.return;var n=vl(t.alternate,t,rd);if(n!==null){Y=n;return}if(t=t.sibling,t!==null){Y=t;return}Y=t=e}while(t!==null);id===0&&(id=5)}function ef(e,t){do{var n=yl(e.alternate,e);if(n!==null){n.flags&=32767,Y=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){Y=e;return}Y=e=n}while(e!==null);id=6,Y=null}function tf(e,t,n,r,a,o,s,c,l,u,d,f){e.cancelPendingCommit=null;do uf();while(vd!==0);if(q&6)throw Error(i(327));if(t!==null){if(t===e.current)throw Error(i(177));e===J&&(Y=J=null,X=0),bd=t,yd=e,xd=n,Cd=a,wd=r,nf(e,t,n,s,c,l,f)}}function nf(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(Sd=s,s|=Ci,gt(e,n,s,r,i,a),Ed=null,(n&335544064)===n?(Dd=Ia(e),r=10262):(Dd=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,vf(qe,function(){return df(),null})):(e.callbackNode=null,e.callbackPriority=0),zl=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=N.T,N.T=null,i=P.p,P.p=2,a=q,q|=4;try{fu(e,t,n)}finally{q=a,P.p=i,N.T=r}}vd=1,zl?Td=Mp(o,e.containerInfo,Dd,of,sf,af,cf,df,rf,null,null):(of(),sf(),cf())}function rf(e){if(vd!==0){var t=yd.onRecoverableError;t(e,{componentStack:null})}}function af(){vd===3&&(vd=0,Nu(bd,yd),vd=4)}function of(){if(vd===1){vd=0;var e=yd,t=bd,n=xd,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=N.T,N.T=null;var i=P.p;P.p=2;var a=q;q|=4;try{lu=uu=!1,ku(t,e,n),n=cp;var o=qr(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&Kr(s.ownerDocument.documentElement,s)){if(c!==null&&Jr(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=Gr(s,h),v=Gr(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}gh=!!sp,cp=sp=null}finally{q=a,P.p=i,N.T=r}}e.current=t,vd=2}}function sf(){if(vd===2){vd=0;var e=yd,t=bd,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=N.T,N.T=null;var r=P.p;P.p=2;var i=q;q|=4;try{mu(e,t.alternate,t)}finally{q=i,P.p=r,N.T=n}}vd=3}}function cf(){if(vd===4||vd===3){vd=0;var e=Td;Td=null,He();var t=yd,n=bd,r=xd,i=wd,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?vd=5:(vd=0,bd=yd=null,lf(t,t.pendingLanes)),a=t.pendingLanes,a===0&&(_d=null),xt(r),n=n.stateNode,$e&&typeof $e.onCommitFiberRoot==`function`)try{$e.onCommitFiberRoot(Qe,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=N.T,a=P.p,P.p=2,N.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{N.T=n,P.p=a}}if(i=Ed,o=Dd,Dd=null,i!==null&&(Ed=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)n=(0,i[c])(o),n!==void 0&&e.finished.finally(n);xd&3&&uf(),Tf(t),a=t.pendingLanes,r&261930&&a&42?t===kd?Od++:(Od=0,kd=t):(Od=0,kd=null),Ef(0,!1)}}function lf(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,Na(t)))}function uf(){return Td!==null&&(Td.skipTransition(),Td=null),of(),sf(),cf(),df()}function df(){if(vd!==5)return!1;var e=yd,t=Sd;Sd=0;var n=xt(xd),r=N.T,a=P.p;try{P.p=32>n?32:n,N.T=null,n=Cd,Cd=null;var o=yd,s=xd;if(vd=0,bd=yd=null,xd=0,q&6)throw Error(i(331));var c=q;if(q|=4,Ju(o.current),Bu(o,o.current,s,n),q=c,Ef(0,!1),$e&&typeof $e.onPostCommitFiberRoot==`function`)try{$e.onPostCommitFiberRoot(Qe,o)}catch{}return!0}finally{P.p=a,N.T=r,lf(e,t)}}function ff(e,t,n){t=Hi(n,t),t=kc(e.stateNode,t,2),e=vo(e,t,2),e!==null&&(ht(e,2),Tf(e))}function Q(e,t,n){if(e.tag===3)ff(e,e,n);else for(;t!==null;){if(t.tag===3){ff(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(_d===null||!_d.has(r))){e=Hi(n,e),n=Ac(2),r=vo(t,n,2),r!==null&&(jc(n,r,t,e),ht(r,2),Tf(r));break}}t=t.return}}function pf(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Qu;var i=new Set;r.set(t,i)}else i=r.get(t),i===void 0&&(i=new Set,r.set(t,i));i.has(n)||(nd=!0,i.add(n),e=mf.bind(null,e,t,n),t.then(e,e))}function mf(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,J===e&&(X&n)===n&&(id===4||id===3&&(X&62914560)===X&&300>Ue()-pd?q&2?sd|=n:Bd(e,0):sd|=n,ld===X&&(ld=0)),Tf(e)}function hf(e,t){t===0&&(t=pt()),e=Di(e,t),e!==null&&(ht(e,t),Tf(e))}function gf(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),hf(e,n)}function _f(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,a=e.memoizedState;a!==null&&(n=a.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(i(314))}r!==null&&r.delete(t),hf(e,n)}function vf(e,t){return ze(e,t)}var yf=null,bf=null,xf=!1,Sf=!1,Cf=!1,wf=0;function Tf(e){e!==bf&&e.next===null&&(bf===null?yf=bf=e:bf=bf.next=e),Sf=!0,xf||(xf=!0,Mf())}function Ef(e,t){if(!Cf&&Sf){Cf=!0;do for(var n=!1,r=yf;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-tt(42|e)+1)-1,a&=i&~(o&~s),a=a&201326741?a&201326741|1:a?a|2:0}a!==0&&(n=!0,jf(r,a))}else a=X,a=lt(r,r===J?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),!(a&3)||ut(r,a)||(n=!0,jf(r,a))}r=r.next}while(n);Cf=!1}}function Df(){Of()}function Of(){Sf=xf=!1;var e=0;wf!==0&&hp()&&(e=wf);for(var t=Ue(),n=null,r=yf;r!==null;){var i=r.next,a=kf(r,t);a===0?(r.next=null,n===null?yf=i:n.next=i,i===null&&(bf=n)):(n=r,(e!==0||a&3)&&(Sf=!0)),r=i}vd!==0&&vd!==5||Ef(e,!1),wf!==0&&(wf=0)}function kf(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-tt(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=ft(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=J,n=X,n=lt(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(Z===2||Z===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&Be(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||ut(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(r!==null&&Be(r),xt(n)){case 2:case 8:n=Ke;break;case 32:n=qe;break;case 268435456:n=Ye;break;default:n=qe}return r=Af.bind(null,e),n=ze(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&Be(r),e.callbackPriority=2,e.callbackNode=null,2}function Af(e,t){if(vd!==0&&vd!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(uf()&&e.callbackNode!==n)return null;var r=X;return r=lt(e,e===J?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r===0?null:(Pd(e,r,t),kf(e,Ue()),e.callbackNode!=null&&e.callbackNode===n?Af.bind(null,e):null)}function jf(e,t){if(uf())return null;Pd(e,t,!0)}function Mf(){bp(function(){q&6?ze(Ge,Df):Of()})}function Nf(){if(wf===0){var e=za;e===0&&(e=at,at<<=1,!(at&261888)&&(at=256)),wf=e}return wf}function Pf(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:yn(e)}function Ff(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=Pf((i[Et]||null).action),o=r.submitter;o&&(t=(t=o[Et]||null)?Pf(t.formAction):o.getAttribute(`formAction`),t!==null&&(a=t,o=null));var s=new Bn(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(wf!==0){var e=new FormData(i,o);nc(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),nc(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var If=0;If<mi.length;If++){var Lf=mi[If];hi(Lf.toLowerCase(),`on`+(Lf[0].toUpperCase()+Lf.slice(1)))}hi(oi,`onAnimationEnd`),hi(si,`onAnimationIteration`),hi(ci,`onAnimationStart`),hi(`dblclick`,`onDoubleClick`),hi(`focusin`,`onFocus`),hi(`focusout`,`onBlur`),hi(li,`onTransitionRun`),hi(ui,`onTransitionStart`),hi(di,`onTransitionCancel`),hi(fi,`onTransitionEnd`),Ut(`onMouseEnter`,[`mouseout`,`mouseover`]),Ut(`onMouseLeave`,[`mouseout`,`mouseover`]),Ut(`onPointerEnter`,[`pointerout`,`pointerover`]),Ut(`onPointerLeave`,[`pointerout`,`pointerover`]),Ht(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),Ht(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),Ht(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),Ht(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),Ht(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),Ht(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var Rf=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),zf=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(Rf));function Bf(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;a:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break a;a=s,i.currentTarget=l;try{a(i)}catch(e){bi(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break a;a=s,i.currentTarget=l;try{a(i)}catch(e){bi(e)}i.currentTarget=null,a=c}}}}function $(e,t){var n=t[Ot];n===void 0&&(n=t[Ot]=new Set);var r=e+`__bubble`;n.has(r)||(Wf(t,e,2,!1),n.add(r))}function Vf(e,t,n){var r=0;t&&(r|=4),Wf(n,e,r,t)}var Hf=`_reactListening`+Math.random().toString(36).slice(2);function Uf(e){if(!e[Hf]){e[Hf]=!0,Bt.forEach(function(t){t!==`selectionchange`&&(zf.has(t)||Vf(t,!1,e),Vf(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Hf]||(t[Hf]=!0,Vf(`selectionchange`,!1,t))}}function Wf(e,t,n,r){switch(Ch(t)){case 2:var i=_h;break;case 8:i=vh;break;default:i=yh}n=i.bind(null,t,n,e),i=void 0,!An||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function Gf(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)a:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var c=r.stateNode.containerInfo;if(c===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&s.stateNode.containerInfo===i)return;s=s.return}for(;c!==null;){if(s=Ft(c),s===null)return;if(l=s.tag,l===5||l===6||l===26||l===27){r=a=s;continue a}c=c.parentNode}}r=r.return}Dn(function(){var r=a,i=Sn(n),s=[];a:{var c=pi.get(e);if(c!==void 0){var l=Bn,u=e;switch(e){case`keypress`:if(In(n)===0)break a;case`keydown`:case`keyup`:l=rr;break;case`focusin`:u=`focus`,l=Yn;break;case`focusout`:u=`blur`,l=Yn;break;case`beforeblur`:case`afterblur`:l=Yn;break;case`click`:if(n.button===2)break a;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=qn;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=Jn;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=or;break;case oi:case si:case ci:l=Xn;break;case fi:l=sr;break;case`scroll`:case`scrollend`:l=Hn;break;case`wheel`:l=cr;break;case`copy`:case`cut`:case`paste`:l=Zn;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=ir;break;case`submit`:l=ar;break;case`toggle`:case`beforetoggle`:l=lr}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?c===null?null:c+`Capture`:c;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||h===null||p===null||(g=On(m,p),g!=null&&d.push(Kf(m,g,h))),f)break;m=m.return}0<d.length&&(c=new l(c,u,null,n,i),s.push({event:c,listeners:d}))}}if(!(t&7)){a:{if(l=e===`mouseover`||e===`pointerover`,c=e===`mouseout`||e===`pointerout`,l&&n!==xn&&(u=n.relatedTarget||n.fromElement)&&(Ft(u)||u[Dt]))break a;(c||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,c?(l=n.relatedTarget||n.toElement,c=r,l=l?Ft(l):null,l!==null&&(f=o(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(c=null,l=r),c!==l&&(d=qn,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=ir,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=c==null?u:It(c),h=l==null?u:It(l),u=new d(g,m+`leave`,c,n,i),u.target=f,u.relatedTarget=h,g=null,Ft(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=c&&l?E(c,l,Jf):null,c!==null&&Yf(s,u,c,d,!1),l!==null&&f!==null&&Yf(s,f,l,d,!0)))}a:{if(c=r?It(r):window,l=c.nodeName&&c.nodeName.toLowerCase(),l===`select`||l===`input`&&c.type===`file`)var _=kr;else if(Cr(c)){if(Ar)_=zr;else{_=Lr;var v=Ir}}else l=c.nodeName,!l||l.toLowerCase()!==`input`||c.type!==`checkbox`&&c.type!==`radio`?r&&gn(r.elementType)&&(_=kr):_=Rr;if(_&&=_(e,r)){wr(s,_,n,i);break a}v&&v(e,c,r)}switch(v=r?It(r):window,e){case`focusin`:(Cr(v)||v.contentEditable===`true`)&&(Xr=v,Zr=r,Qr=null);break;case`focusout`:Qr=Zr=Xr=null;break;case`mousedown`:$r=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:$r=!1,ei(s,n,i);break;case`selectionchange`:if(Yr)break;case`keydown`:case`keyup`:ei(s,n,i)}var y;if(dr)b:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break b;case`compositionend`:b=`onCompositionEnd`;break b;case`compositionupdate`:b=`onCompositionUpdate`;break b}b=void 0}else yr?_r(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(mr&&n.locale!==`ko`&&(yr||b!==`onCompositionStart`?b===`onCompositionEnd`&&yr&&(y=Fn()):(Mn=i,Nn=`value`in Mn?Mn.value:Mn.textContent,yr=!0)),v=qf(r,b),0<v.length&&(b=new Qn(b,e,null,n,i),s.push({event:b,listeners:v}),y?b.data=y:(y=vr(n),y!==null&&(b.data=y)))),(y=pr?br(e,n):xr(e,n))&&(b=qf(r,`onBeforeInput`),0<b.length&&(v=new Qn(`onBeforeInput`,`beforeinput`,null,n,i),s.push({event:v,listeners:b}),v.data=y)),Ff(s,e,r,n,i)}Bf(s,t)})}function Kf(e,t,n){return{instance:e,listener:t,currentTarget:n}}function qf(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if(i=i.tag,i!==5&&i!==26&&i!==27||a===null||(i=On(e,n),i!=null&&r.unshift(Kf(e,i,a)),i=On(e,t),i!=null&&r.push(Kf(e,i,a))),e.tag===3)return r;e=e.return}return[]}function Jf(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function Yf(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=On(n,a),l!=null&&o.unshift(Kf(n,l,c))):i||(l=On(n,a),l!=null&&o.push(Kf(n,l,c)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var Xf=/\r\n?/g,Zf=/\u0000|\uFFFD/g;function Qf(e){return(typeof e==`string`?e:``+e).replace(Xf,`
`).replace(Zf,``)}function $f(e,t){return t=Qf(t),Qf(e)===t}function ep(e,t,n,r,a,o){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||fn(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&fn(e,``+r);else return;break;case`className`:Xt(e,`class`,r);break;case`tabIndex`:Xt(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Xt(e,n,r);break;case`style`:hn(e,r,o);return;case`data`:if(t!==`object`){Xt(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=yn(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof o==`function`&&(n===`formAction`?(t!==`input`&&ep(e,t,`name`,a.name,a,null),ep(e,t,`formEncType`,a.formEncType,a,null),ep(e,t,`formMethod`,a.formMethod,a,null),ep(e,t,`formTarget`,a.formTarget,a,null)):(ep(e,t,`encType`,a.encType,a,null),ep(e,t,`method`,a.method,a,null),ep(e,t,`target`,a.target,a,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=yn(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=bn);return;case`onScroll`:r!=null&&$(`scroll`,e);return;case`onScrollEnd`:r!=null&&$(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));o?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:break;case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=yn(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:$(`beforetoggle`,e),$(`toggle`,e),Yt(e,`popover`,r);break;case`xlinkActuate`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:Zt(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:Zt(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:Zt(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:Zt(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:Yt(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=_n.get(n)||n,Yt(e,n,r);else return}L=!0}function tp(e,t,n,r,a,o){switch(n){case`style`:hn(e,r,o);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));o?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)fn(e,r);else if(typeof r==`number`||typeof r==`bigint`)fn(e,``+r);else return;break;case`onScroll`:r!=null&&$(`scroll`,e);return;case`onScrollEnd`:r!=null&&$(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=bn);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:return;case`innerText`:case`textContent`:return;default:if(!Vt.hasOwnProperty(n))a:{if(n[0]===`o`&&n[1]===`n`&&(a=n.endsWith(`Capture`),o=n.slice(2,a?n.length-7:void 0),t=e[Et]||null,t=t==null?null:t[n],typeof t==`function`&&e.removeEventListener(o,t,a),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(o,r,a);break a}L=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):Yt(e,n,r)}return}L=!0}function np(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:$(`error`,e),$(`load`,e);var r=!1,a=!1,o;for(o in n)if(n.hasOwnProperty(o)){var s=n[o];if(s!=null)switch(o){case`src`:r=!0;break;case`srcSet`:a=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:ep(e,t,o,s,n,null)}}a&&ep(e,t,`srcSet`,n.srcSet,n,null),r&&ep(e,t,`src`,n.src,n,null);return;case`input`:$(`invalid`,e);var c=o=s=a=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:a=d;break;case`type`:s=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:o=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(i(137,t));break;default:ep(e,t,r,d,n,null)}}sn(e,o,c,l,u,s,a,!1);return;case`select`:for(a in $(`invalid`,e),r=s=o=null,n)if(n.hasOwnProperty(a)&&(c=n[a],c!=null))switch(a){case`value`:o=c;break;case`defaultValue`:s=c;break;case`multiple`:r=c;default:ep(e,t,a,c,n,null)}t=o,n=s,e.multiple=!!r,t==null?n!=null&&ln(e,!!r,n,!0):ln(e,!!r,t,!1);return;case`textarea`:for(s in $(`invalid`,e),o=a=r=null,n)if(n.hasOwnProperty(s)&&(c=n[s],c!=null))switch(s){case`value`:r=c;break;case`defaultValue`:a=c;break;case`children`:o=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(i(91));break;default:ep(e,t,s,c,n,null)}dn(e,r,a,o);return;case`option`:for(l in n)if(n.hasOwnProperty(l)&&(r=n[l],r!=null))switch(l){case`selected`:e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`;break;default:ep(e,t,l,r,n,null)}return;case`dialog`:$(`beforetoggle`,e),$(`toggle`,e),$(`cancel`,e),$(`close`,e);break;case`iframe`:case`object`:$(`load`,e);break;case`video`:case`audio`:for(r=0;r<Rf.length;r++)$(Rf[r],e);break;case`image`:$(`error`,e),$(`load`,e);break;case`details`:$(`toggle`,e);break;case`embed`:case`source`:case`link`:$(`error`,e),$(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u],r!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:ep(e,t,u,r,n,null)}return;default:if(gn(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d],r!==void 0&&tp(e,t,d,r,n,void 0));return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c],r!=null&&ep(e,t,c,r,n,null))}var rp={};function ip(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var a=null,o=null,s=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:break;case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||ep(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(L=!0),o=m;break;case`name`:m!==f&&(L=!0),a=m;break;case`checked`:m!==f&&(L=!0),u=m;break;case`defaultChecked`:m!==f&&(L=!0),d=m;break;case`value`:m!==f&&(L=!0),s=m;break;case`defaultValue`:m!==f&&(L=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(i(137,t));break;default:m!==f&&ep(e,t,p,m,r,f)}}on(e,s,c,l,u,d,o,a);return;case`select`:for(o in m=s=c=p=null,n)if(l=n[o],n.hasOwnProperty(o)&&l!=null)switch(o){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(o)||ep(e,t,o,null,r,l)}for(a in r)if(o=r[a],l=n[a],r.hasOwnProperty(a)&&(o!=null||l!=null))switch(a){case`value`:o!==l&&(L=!0),p=o;break;case`defaultValue`:o!==l&&(L=!0),c=o;break;case`multiple`:o!==l&&(L=!0),s=o;default:o!==l&&ep(e,t,a,o,r,l)}t=c,n=s,r=m,p==null?!!r!=!!n&&(t==null?ln(e,!!n,n?[]:``,!1):ln(e,!!n,t,!0)):ln(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(a=n[c],n.hasOwnProperty(c)&&a!=null&&!r.hasOwnProperty(c))switch(c){case`value`:break;case`children`:break;default:ep(e,t,c,null,r,a)}for(s in r)if(a=r[s],o=n[s],r.hasOwnProperty(s)&&(a!=null||o!=null))switch(s){case`value`:a!==o&&(L=!0),p=a;break;case`defaultValue`:a!==o&&(L=!0),m=a;break;case`children`:break;case`dangerouslySetInnerHTML`:if(a!=null)throw Error(i(91));break;default:a!==o&&ep(e,t,s,a,r,o)}un(e,p,m);return;case`option`:for(var h in n)if(p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h))switch(h){case`selected`:e.selected=!1;break;default:ep(e,t,h,null,r,p)}for(l in r)if(p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null))switch(l){case`selected`:p!==m&&(L=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`;break;default:ep(e,t,l,p,r,m)}return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&ep(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(i(137,t));break;default:ep(e,t,u,p,r,m)}return;default:if(gn(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&tp(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||tp(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&ep(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||ep(e,t,f,p,r,m)}function ap(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function op(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&ap(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&ap(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==`number`)?e:5}var sp=null,cp=null;function lp(e){return e.nodeType===9?e:e.ownerDocument}function up(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function dp(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function fp(e,t,n,r){return n=lp(n).createElement(e),n[Tt]=r,n[Et]=t,np(n,e,t),Rt(n),n}function pp(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var mp=null;function hp(){var e=window.event;return e&&e.type===`popstate`?e!==mp&&(mp=e,!0):(mp=null,!1)}var gp=typeof setTimeout==`function`?setTimeout:void 0,_p=typeof clearTimeout==`function`?clearTimeout:void 0,vp=typeof Promise==`function`?Promise:void 0,yp=typeof requestAnimationFrame==`function`?requestAnimationFrame:gp,bp=typeof queueMicrotask==`function`?queueMicrotask:vp===void 0?gp:function(e){return vp.resolve(null).then(e).catch(xp)};function xp(e){setTimeout(function(){throw e})}function Sp(e){return e===`head`}function Cp(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if(n=i.data,n===`/$`||n===`/&`){if(r===0){e.removeChild(i),Hh(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)_m(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,_m(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[Mt]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&_m(e.ownerDocument.body)}n=i}while(n);Hh(t)}function wp(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if(n=r.data,n===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function Tp(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),n=getComputedStyle(e),n.display===`inline`){if(t=e.getClientRects(),t.length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function Ep(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,n=t.margin,n==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function Dp(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function Op(e){return Dp(e.getBoundingClientRect(),getComputedStyle(e),e)}function kp(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return Dp(t,n,e)}function Ap(e){return e.documentElement.clientHeight}function jp(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Mp(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(Ap(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if(u+=Xm(f),u>$m){s.length=o;break}f=new Promise(jp.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),s=getComputedStyle(r.target,r.pseudoElement),s.width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function Np(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}Np.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:D({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Np.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},Np.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function Pp(e){return{name:e,group:new Np(`group`,e),imagePair:new Np(`image-pair`,e),old:new Np(`old`,e),new:new Np(`new`,e)}}function Fp(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}Fp.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null,r!==null&&r.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(Bp(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=Rp(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,Ip,e,s,r)}this._eventListeners=a}};function Ip(e,t,n,r){return b(e).addEventListener(t,n,r),!1}Fp.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=Bp(r,e,t,n),t!==-1)){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=Rp(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,Lp,e,n,i),r.splice(t,1),a!==null&&a()}};function Lp(e,t,n,r){return b(e).removeEventListener(t,n,r),!1}function Rp(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function zp(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function Bp(e,t,n,r){if(e.length===0)return-1;r=zp(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&zp(a.optionsOrUseCapture)===r)return i}return-1}Fp.prototype.dispatchEvent=function(e){var t=g(this._fragmentFiber);if(t===null)return!0;t=b(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,Rp(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,Rp(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},Fp.prototype.focus=function(e){m(this._fragmentFiber.child,!0,Vp,e,void 0,void 0)};function Vp(e,t){return e.tag!==6&&(e=b(e),pm(e,t))}Fp.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,Hp,t,void 0,void 0);for(var n=t.length-1;0<=n&&!Vp(t[n],e);n--);};function Hp(e,t){return t.push(e),!1}Fp.prototype.blur=function(){var e=g(this._fragmentFiber);e!==null&&(e=b(e),e=lp(e).activeElement,e!==null&&m(this._fragmentFiber.child,!1,Up,e,void 0,void 0))};function Up(e,t){return e.tag!==6&&(e=b(e),e===t||e.contains(t)?(t.blur(),!0):!1)}Fp.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,Wp,e,void 0,void 0)};function Wp(e,t){return e.tag===6||(e=b(e),t.observe(e)),!1}Fp.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,Gp,e,void 0,void 0);for(var n=t=0;n<Kp.length;n++){var r=Kp[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):Kp[t++]=r}Kp.length=t}};function Gp(e,t){return e.tag===6||(e=b(e),t.unobserve(e)),!1}var Kp=[],qp=!1;function Jp(e,t,n){Kp.push({fragmentInstance:e,observer:t,instance:n}),qp||(qp=!0,mm(function(){qp=!1;var e=Kp;Kp=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}Fp.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,Yp,e,void 0,void 0),e};function Yp(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=b(e),t.push.apply(t,e.getClientRects());return!1}Fp.prototype.getRootNode=function(e){var t=g(this._fragmentFiber);return t===null?this:b(t).getRootNode(e)},Fp.prototype.compareDocumentPosition=function(e){var t=g(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,Hp,n,void 0,void 0);var r=b(t);if(n.length===0){if(n=r,_(this._fragmentFiber)){a:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break a}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&(n=v(t)[1],n===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=b(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=b(n[0]),i=b(n[n.length-1]);var a=_(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Xp(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Xp(e,t,n,r,i){var a=Ft(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)a:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break a}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;a:{for(a=t,t=g(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break a}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&(t=E(n,a,T),t===null?t=!1:(m(t,!0,C,a,n),a=x,x=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&(t=E(r,a,T),t===null?t=!1:(m(t,!0,w,a,r),a=x,S=x=null,t=a!==null)),t):!1}function Zp(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}Fp.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(i(566));var t=[];m(this._fragmentFiber.child,!1,Hp,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=v(this._fragmentFiber);if(r=n?r[1]||r[0]||g(this._fragmentFiber):r[0]||r[1],r===null)return;if(r.tag===6){e=b(r),Zp(e,n);return}if(r=b(r),r.nodeType!==9){if(r.nodeType===11){n=`host`in r?r.host:null,n!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var a=t[r];a.tag===6?(a=b(a),Zp(a,n)):b(a).scrollIntoView(e),r+=n?-1:1}};function Qp(e,t){return e=b(e),$p(e,t),!1}function $p(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function em(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,Rp(i.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(n){for(var r=0,i=0;i<Kp.length;i++){var a=Kp[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(Kp[r++]=a)}Kp.length=r,n.observe(e)}),$p(e,t))}function tm(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,Rp(i.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?Jp(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function nm(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:nm(n),Pt(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function rm(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[Mt])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if(a=e.getAttribute(`rel`),a===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(a=e.getAttribute(`src`),(a!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if(e=lm(e.nextSibling),e===null)break}return null}function im(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=lm(e.nextSibling),e===null))return null;return e}function am(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=lm(e.nextSibling),e===null))return null;return e}function om(e){return e.data===`$?`||e.data===`$~`}function sm(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function cm(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function lm(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var um=null;function dm(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return lm(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function fm(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function pm(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function mm(e){yp(function(){yp(function(t){return e(t)})})}function hm(e,t,n){switch(t=lp(n),e){case`html`:if(e=t.documentElement,!e)throw Error(i(452));return e;case`head`:if(e=t.head,!e)throw Error(i(453));return e;case`body`:if(e=t.body,!e)throw Error(i(454));return e;default:throw Error(i(451))}}function gm(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&ep(e,t,r,null,rp,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===bn&&(e.onclick=null),Pt(e)}function _m(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);Pt(e)}var vm=new Map,ym=new Set;function bm(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var xm=P.d;P.d={f:Sm,r:Cm,D:Em,C:Dm,L:Om,m:km,X:jm,S:Am,M:Mm};function Sm(){var e=xm.f(),t=Rd();return e||t}function Cm(e){var t=I(e);t!==null&&t.tag===5&&t.type===`form`?ic(t):xm.r(e)}var wm=typeof document>`u`?null:document;function Tm(e,t,n){var r=wm;if(r&&typeof t==`string`&&t){var i=an(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),ym.has(i)||(ym.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),np(t,`link`,e),Rt(t),r.head.appendChild(t)))}}function Em(e){xm.D(e),Tm(`dns-prefetch`,e,null)}function Dm(e,t){xm.C(e,t),Tm(`preconnect`,e,t)}function Om(e,t,n){xm.L(e,t,n);var r=wm;if(r&&e&&t){var i=`link[rel="preload"][as="`+an(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+an(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+an(n.imageSizes)+`"]`)):i+=`[href="`+an(e)+`"]`;var a=i;switch(t){case`style`:a=Pm(e);break;case`script`:a=Rm(e)}if(!(vm.has(a)||(e=D({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),vm.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(Fm(a))||t===`script`&&r.querySelector(zm(a))))){var o=r.createElement(`link`);np(o,`link`,e),t===`style`&&(o[Nt]=!0,o.onload=o.onerror=function(){zt(o)}),Rt(o),r.head.appendChild(o)}}}function km(e,t){xm.m(e,t);var n=wm;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+an(r)+`"][href="`+an(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=Rm(e)}if(!vm.has(a)&&(e=D({rel:`modulepreload`,href:e},t),vm.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(zm(a)))return}r=n.createElement(`link`),np(r,`link`,e),Rt(r),n.head.appendChild(r)}}}function Am(e,t,n){xm.S(e,t,n);var r=wm;if(r&&e){var i=Lt(r).hoistableStyles,a=Pm(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(Fm(a)))s.loading=5;else{e=D({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=vm.get(a))&&Hm(e,n);var c=o=r.createElement(`link`);Rt(c),np(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,Vm(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}}function jm(e,t){xm.X(e,t);var n=wm;if(n&&e){var r=Lt(n).hoistableScripts,i=Rm(e),a=r.get(i);a||(a=n.querySelector(zm(i)),a||(e=D({src:e,async:!0},t),(t=vm.get(i))&&Um(e,t),a=n.createElement(`script`),Rt(a),np(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function Mm(e,t){xm.M(e,t);var n=wm;if(n&&e){var r=Lt(n).hoistableScripts,i=Rm(e),a=r.get(i);a||(a=n.querySelector(zm(i)),a||(e=D({src:e,async:!0,type:`module`},t),(t=vm.get(i))&&Um(e,t),a=n.createElement(`script`),Rt(a),np(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function Nm(e,t,n,r){var a=(a=Te.current)?bm(a):null;if(!a)throw Error(i(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=Pm(n.href),t=Lt(a).hoistableStyles,r=t.get(n),r||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=Pm(n.href);var o=Lt(a).hoistableStyles,s=o.get(e);if(s||(a=a.ownerDocument||a,s={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},o.set(e,s),(o=a.querySelector(Fm(e)))?o._p||(s.instance=o,s.state.loading=5):(o=vm.get(e),o||(o={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},vm.set(e,o)),Lm(a,e,o,s.state))),t&&r===null)throw Error(i(528,``));return s}if(t&&r!==null)throw Error(i(529,``));return null;case`script`:return t=n.async,n=n.src,typeof n==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=Rm(n),t=Lt(a).hoistableScripts,r=t.get(n),r||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(i(444,e))}}function Pm(e){return`href="`+an(e)+`"`}function Fm(e){return`link[rel="stylesheet"][`+e+`]`}function Im(e){return D({},e,{"data-precedence":e.precedence,precedence:null})}function Lm(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[Nt]){r.loading=1;return}}else t=e.createElement(`link`),t[Nt]=!0,t.onload=t.onerror=zt.bind(null,t),np(t,`link`,n),Rt(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function Rm(e){return`[src="`+an(e)+`"]`}function zm(e){return`script[async]`+e}function Bm(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+an(n.href)+`"]`);if(r)return t.instance=r,Rt(r),r;var a=D({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),Rt(r),np(r,`style`,a),Vm(r,n.precedence,e),t.instance=r;case`stylesheet`:a=Pm(n.href);var o=e.querySelector(Fm(a));if(o)return t.state.loading|=4,t.instance=o,Rt(o),o;r=Im(n),(a=vm.get(a))&&Hm(r,a),o=(e.ownerDocument||e).createElement(`link`),Rt(o);var s=o;return s._p=new Promise(function(e,t){s.onload=e,s.onerror=t}),np(o,`link`,r),t.state.loading|=4,Vm(o,n.precedence,e),t.instance=o;case`script`:return o=Rm(n.src),(a=e.querySelector(zm(o)))?(t.instance=a,Rt(a),a):(r=n,(a=vm.get(o))&&(r=D({},n),Um(r,a)),e=e.ownerDocument||e,a=e.createElement(`script`),Rt(a),np(a,`link`,r),e.head.appendChild(a),t.instance=a);case`void`:return null;default:throw Error(i(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,Vm(r,n.precedence,e));return t.instance}function Vm(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function Hm(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Um(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var Wm=null;function Gm(e,t,n){if(Wm===null){var r=new Map,i=Wm=new Map;i.set(n,r)}else i=Wm,r=i.get(n),r||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[Mt]||a[Tt]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function Km(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function qm(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;switch(t.rel){case`stylesheet`:return e=t.disabled,typeof t.precedence==`string`&&e==null;default:return!0}case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function Jm(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function Ym(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function Xm(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function Zm(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=Xm(t),e.suspenseyImages.push(t)),e=rh.bind(e),t.decode().then(e,e))}function Qm(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=Pm(r.href),a=t.querySelector(Fm(i));if(a){t=a._p,typeof t==`object`&&t&&typeof t.then==`function`&&(e.count++,e=nh.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,Rt(a);return}a=t.ownerDocument||t,r=Im(r),(i=vm.get(i))&&Hm(r,i),a=a.createElement(`link`),Rt(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),np(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=nh.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var $m=0;function eh(e,t){return e.stylesheets&&e.count===0&&ah(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&ah(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&$m===0&&($m=62500*op());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&ah(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>$m?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function th(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)ah(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function nh(){this.count--,th(this)}function rh(){this.imgCount--,th(this)}var ih=null;function ah(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,ih=new Map,t.forEach(oh,e),ih=null,nh.call(e))}function oh(e,t){if(!(t.state.loading&4)){var n=ih.get(e);if(n)var r=n.get(null);else{n=new Map,ih.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),a=n.get(o)||r,a===r&&n.set(null,i),n.set(o,i),this.count++,r=nh.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(i,e.firstChild)),t.state.loading|=4}}var sh={$$typeof:re,Provider:null,Consumer:null,_currentValue:ve,_currentValue2:ve,_threadCount:0};function ch(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=mt(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=mt(0),this.hiddenUpdates=mt(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function lh(e,t,n,r,i,a,o,s,c,l,u,d){return e=new ch(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=Mi(3,null,null,t),e.current=a,a.stateNode=e,t=Ma(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},ho(a),e}function uh(e){return e?(e=Ai,e):Ai}function dh(e,t,n,r,i,a){i=uh(i),r.context===null?r.context=i:r.pendingContext=i,r=_o(t),r.payload={element:n},a=a===void 0?null:a,a!==null&&(r.callback=a),n=vo(e,r,t),n!==null&&(Nd(n,e,t),yo(n,e,t))}function fh(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function ph(e,t){fh(e,t),(e=e.alternate)&&fh(e,t)}function mh(e){if(e.tag===13||e.tag===31){var t=Di(e,67108864);t!==null&&Nd(t,e,67108864),ph(e,67108864)}}function hh(e){if(e.tag===13||e.tag===31){var t=Ad();t=bt(t);var n=Di(e,t);n!==null&&Nd(n,e,t),ph(e,t)}}var gh=!0;function _h(e,t,n,r){var i=N.T;N.T=null;var a=P.p;try{P.p=2,yh(e,t,n,r)}finally{P.p=a,N.T=i}}function vh(e,t,n,r){var i=N.T;N.T=null;var a=P.p;try{P.p=8,yh(e,t,n,r)}finally{P.p=a,N.T=i}}function yh(e,t,n,r){if(gh){var i=bh(r);if(i===null)Gf(e,t,r,xh,n),Mh(e,r);else if(Ph(i,e,t,n,r))r.stopPropagation();else if(Mh(e,r),t&4&&-1<jh.indexOf(e)){for(;i!==null;){var a=I(i);if(a!==null)switch(a.tag){case 3:if(a=a.stateNode,a.current.memoizedState.isDehydrated){var o=ct(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-tt(o);s.entanglements[1]|=c,o&=~c}Tf(a),!(q&6)&&(hd=Ue()+500,Ef(0,!1))}}break;case 31:case 13:s=Di(a,2),s!==null&&Nd(s,a,2),Rd(),ph(a,2)}if(a=bh(r),a===null&&Gf(e,t,r,xh,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else Gf(e,t,r,null,n)}}function bh(e){return e=Sn(e),Sh(e)}var xh=null;function Sh(e){if(xh=null,e=Ft(e),e!==null){var t=o(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=s(t),e!==null)return e;e=null}else if(n===31){if(e=c(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return xh=e,null}function Ch(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(We()){case Ge:return 2;case Ke:return 8;case qe:case Je:return 32;case Ye:return 268435456;default:return 32}default:return 32}}var wh=!1,Th=null,Eh=null,Dh=null,Oh=new Map,kh=new Map,Ah=[],jh=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function Mh(e,t){switch(e){case`focusin`:case`focusout`:Th=null;break;case`dragenter`:case`dragleave`:Eh=null;break;case`mouseover`:case`mouseout`:Dh=null;break;case`pointerover`:case`pointerout`:Oh.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:kh.delete(t.pointerId)}}function Nh(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=I(t),t!==null&&mh(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function Ph(e,t,n,r,i){switch(t){case`focusin`:return Th=Nh(Th,e,t,n,r,i),!0;case`dragenter`:return Eh=Nh(Eh,e,t,n,r,i),!0;case`mouseover`:return Dh=Nh(Dh,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return Oh.set(a,Nh(Oh.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,kh.set(a,Nh(kh.get(a)||null,e,t,n,r,i)),!0}return!1}function Fh(e){var t=Ft(e.target);if(t!==null){var n=o(t);if(n!==null){if(t=n.tag,t===13){if(t=s(n),t!==null){e.blockedOn=t,Ct(e.priority,function(){hh(n)});return}}else if(t===31){if(t=c(n),t!==null){e.blockedOn=t,Ct(e.priority,function(){hh(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Ih(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=bh(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);xn=r,n.target.dispatchEvent(r),xn=null}else return t=I(n),t!==null&&mh(t),e.blockedOn=n,!1;t.shift()}return!0}function Lh(e,t,n){Ih(e)&&n.delete(t)}function Rh(){wh=!1,Th!==null&&Ih(Th)&&(Th=null),Eh!==null&&Ih(Eh)&&(Eh=null),Dh!==null&&Ih(Dh)&&(Dh=null),Oh.forEach(Lh),kh.forEach(Lh)}function zh(e,n){e.blockedOn===n&&(e.blockedOn=null,wh||(wh=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,Rh)))}var Bh=null;function Vh(e){Bh!==e&&(Bh=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){Bh===e&&(Bh=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(Sh(r||n)===null)continue;break}var a=I(n);a!==null&&(e.splice(t,3),t-=3,nc(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function Hh(e){function t(t){return zh(t,e)}Th!==null&&zh(Th,e),Eh!==null&&zh(Eh,e),Dh!==null&&zh(Dh,e),Oh.forEach(t),kh.forEach(t);for(var n=0;n<Ah.length;n++){var r=Ah[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<Ah.length&&(n=Ah[0],n.blockedOn===null);)Fh(n),n.blockedOn===null&&Ah.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[Et]||null;if(typeof a==`function`)o||Vh(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[Et]||null)s=o.formAction;else if(Sh(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),Vh(n)}}}function Uh(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function Wh(e){this._internalRoot=e}Gh.prototype.render=Wh.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(i(409));var n=t.current;dh(n,Ad(),e,t,null,null)},Gh.prototype.unmount=Wh.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;dh(e.current,2,null,e,null,null),Rd(),t[Dt]=null}};function Gh(e){this._internalRoot=e}Gh.prototype.unstable_scheduleHydration=function(e){if(e){var t=St();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Ah.length&&t!==0&&t<Ah[n].priority;n++);Ah.splice(n,0,e),n===0&&Fh(e)}};var Kh=n.version;if(Kh!==`19.3.1`)throw Error(i(527,Kh,`19.3.1`));P.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(i(188)):(e=Object.keys(e).join(`,`),Error(i(268,e)));return e=u(t),e=e===null?null:f(e),e=e===null?null:e.stateNode,e};var qh={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:N,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var Jh=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Jh.isDisabled&&Jh.supportsFiber)try{Qe=Jh.inject(qh),$e=Jh}catch{}}e.createRoot=function(e,t){if(!a(e))throw Error(i(299));var n=!1,r=``,o=wc,s=Tc,c=Ec;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(o=t.onUncaughtError),t.onCaughtError!==void 0&&(s=t.onCaughtError),t.onRecoverableError!==void 0&&(c=t.onRecoverableError)),t=lh(e,1,!1,null,null,n,r,null,o,s,c,Uh),e[Dt]=t.current,Uf(e),new Wh(t)}})),_=o(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=g()})),v=l(d(),1),y=/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i,b=/^[\\/]{2}/;function x(e,t){return t+e.replace(/\\/g,`/`)}var S=`popstate`;function C(e){return typeof e==`object`&&!!e&&`pathname`in e&&`search`in e&&`hash`in e&&`state`in e&&`key`in e}function w(e={}){function t(e,t){let{pathname:n=`/`,search:r=``,hash:i=``}=A(e.location.hash.substring(1));return!n.startsWith(`/`)&&!n.startsWith(`.`)&&(n=`/`+n),ee(``,{pathname:n,search:r,hash:i},t.state&&t.state.usr||null,t.state&&t.state.key||`default`)}function n(e,t){let n=e.document.querySelector(`base`),r=``;if(n&&n.getAttribute(`href`)){let t=e.location.href,n=t.indexOf(`#`);r=n===-1?t:t.slice(0,n)}return r+`#`+(typeof t==`string`?t:k(t))}function r(e,t){E(e.pathname.charAt(0)===`/`,`relative pathnames are not supported in hash history.push(${JSON.stringify(t)})`)}return te(t,n,r,e)}function T(e,t){if(e===!1||e==null)throw Error(t)}function E(e,t){if(!e){typeof console<`u`&&console.warn(t);try{throw Error(t)}catch{}}}function D(){return Math.random().toString(36).substring(2,10)}function O(e,t){return{usr:e.state,key:e.key,idx:t,masked:e.mask?{pathname:e.pathname,search:e.search,hash:e.hash}:void 0}}function ee(e,t,n=null,r,i){return{pathname:typeof e==`string`?e:e.pathname,search:``,hash:``,...typeof t==`string`?A(t):t,state:n,key:t&&t.key||r||D(),mask:i}}function k({pathname:e=`/`,search:t=``,hash:n=``}){return t&&t!==`?`&&(e+=t.charAt(0)===`?`?t:`?`+t),n&&n!==`#`&&(e+=n.charAt(0)===`#`?n:`#`+n),e}function A(e){let t={};if(e){let n=e.indexOf(`#`);n>=0&&(t.hash=e.substring(n),e=e.substring(0,n));let r=e.indexOf(`?`);r>=0&&(t.search=e.substring(r),e=e.substring(0,r)),e&&(t.pathname=e)}return t}function te(e,t,n,r={}){let{window:i=document.defaultView,v5Compat:a=!1}=r,o=i.history,s=`POP`,c=null,l=u();l??(l=0,o.replaceState({...o.state,idx:l},``));function u(){return(o.state||{idx:null}).idx}function d(){s=`POP`;let e=u(),t=e==null?null:e-l;l=e,c&&c({action:s,location:h.location,delta:t})}function f(e,t){s=`PUSH`;let r=C(e)?e:ee(h.location,e,t);n&&n(r,e),l=u()+1;let d=O(r,l),f=h.createHref(r.mask||r);try{o.pushState(d,``,f)}catch(e){if(e instanceof DOMException&&e.name===`DataCloneError`)throw e;i.location.assign(f)}a&&c&&c({action:s,location:h.location,delta:1})}function p(e,t){s=`REPLACE`;let r=C(e)?e:ee(h.location,e,t);n&&n(r,e),l=u();let i=O(r,l),d=h.createHref(r.mask||r);o.replaceState(i,``,d),a&&c&&c({action:s,location:h.location,delta:0})}function m(e){return ne(i,e)}let h={get action(){return s},get location(){return e(i,o)},listen(e){if(c)throw Error(`A history only accepts one active listener`);return i.addEventListener(S,d),c=e,()=>{i.removeEventListener(S,d),c=null}},createHref(e){return t(i,e)},createURL:m,encodeLocation(e){let t=m(e);return{pathname:t.pathname,search:t.search,hash:t.hash}},push:f,replace:p,go(e){return o.go(e)}};return h}function ne(e,t,n=!1){let r=`http://localhost`;e&&(r=e.location.origin===`null`?e.location.href:e.location.origin),T(r,`No window.location.(origin|href) available to create URL`);let i=typeof t==`string`?t:k(t);return i=i.replace(/ $/,`%20`),!n&&b.test(i)&&(i=r+i),new URL(i,r)}function j(e,t,n=`/`){return re(e,t,n,!1)}function re(e,t,n,r,i){let a=ye((typeof t==`string`?A(t):t).pathname||`/`,n);if(a==null)return null;let o=i??ie(e),s=null,c=ve(a);for(let e=0;s==null&&e<o.length;++e)s=ge(o[e],c,r);return s}function ie(e){let t=ae(e);return se(t),t}function ae(e,t=[],n=[],r=``,i=!1){let a=(e,a,o=i,s)=>{let c={relativePath:s===void 0?e.path||``:s,caseSensitive:e.caseSensitive===!0,childrenIndex:a,route:e};if(c.relativePath.startsWith(`/`)){if(!c.relativePath.startsWith(r)&&o)return;T(c.relativePath.startsWith(r),`Absolute route path "${c.relativePath}" nested under path "${r}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`),c.relativePath=c.relativePath.slice(r.length)}let l=Ee([r,c.relativePath]),u=n.concat(c);e.children&&e.children.length>0&&(T(e.index!==!0,`Index routes must not have child routes. Please remove all child routes from route path "${l}".`),ae(e.children,t,u,l,o)),(e.path!=null||e.index)&&t.push({path:l,score:he(l,e.index),routesMeta:u.map((e,t)=>{let[n,r]=P(e.relativePath,e.caseSensitive,t===u.length-1);return{...e,matcher:n,compiledParams:r}})})};return e.forEach((e,t)=>{if(e.path===``||!e.path?.includes(`?`))a(e,t);else for(let n of oe(e.path))a(e,t,!0,n)}),t}function oe(e){let t=e.split(`/`);if(t.length===0)return[];let[n,...r]=t,i=n.endsWith(`?`),a=n.replace(/\?$/,``);if(r.length===0)return i?[a,``]:[a];let o=oe(r.join(`/`)),s=[];return s.push(...o.map(e=>e===``?a:[a,e].join(`/`))),i&&s.push(...o),s.map(t=>e.startsWith(`/`)&&t===``?`/`:t)}function se(e){e.sort((e,t)=>e.score===t.score?M(e.routesMeta.map(e=>e.childrenIndex),t.routesMeta.map(e=>e.childrenIndex)):t.score-e.score)}var ce=/^:[\w-]+$/,le=3,ue=2,de=1,fe=10,pe=-2,me=e=>e===`*`;function he(e,t){let n=e.split(`/`),r=n.length;return n.some(me)&&(r+=pe),t&&(r+=ue),n.filter(e=>!me(e)).reduce((e,t)=>e+(ce.test(t)?le:t===``?de:fe),r)}function M(e,t){return e.length===t.length&&e.slice(0,-1).every((e,n)=>e===t[n])?e[e.length-1]-t[t.length-1]:0}function ge(e,t,n=!1){let{routesMeta:r}=e,i={},a=`/`,o=[];for(let e=0;e<r.length;++e){let s=r[e],c=e===r.length-1,l=a===`/`?t:t.slice(a.length)||`/`,u={path:s.relativePath,caseSensitive:s.caseSensitive,end:c},d=s.matcher&&s.compiledParams?N(u,l,s.matcher,s.compiledParams):_e(u,l),f=s.route;if(!d&&c&&n&&!r[r.length-1].route.index&&(d=_e({path:s.relativePath,caseSensitive:s.caseSensitive,end:!1},l)),!d)return null;Object.assign(i,d.params),o.push({params:i,pathname:Ee([a,d.pathname]),pathnameBase:Oe(Ee([a,d.pathnameBase])),route:f}),d.pathnameBase!==`/`&&(a=Ee([a,d.pathnameBase]))}return o}function _e(e,t){typeof e==`string`&&(e={path:e,caseSensitive:!1,end:!0});let[n,r]=P(e.path,e.caseSensitive,e.end);return N(e,t,n,r)}function N(e,t,n,r){let i=t.match(n);if(!i)return null;let a=i[0],o=De(a,1),s=i.slice(1);return{params:r.reduce((e,{paramName:t,isOptional:n},r)=>{if(t===`*`){let e=s[r]||``;o=De(a.slice(0,a.length-e.length),1)}let i=s[r];return e[t]=n&&!i?void 0:(i||``).replace(/%2F/g,`/`),e},{}),pathname:a,pathnameBase:o,pattern:e}}function P(e,t=!1,n=!0){E(e===`*`||!e.endsWith(`*`)||e.endsWith(`/*`),`Route path "${e}" will be treated as if it were "${e.replace(/\*$/,`/*`)}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${e.replace(/\*$/,`/*`)}".`);let r=[],i=`^`+e.replace(/\/*\*?$/,``).replace(/^\/*/,`/`).replace(/[\\.*+^${}|()[\]]/g,`\\$&`).replace(/\/:([\w-]+)(\?)?/g,(e,t,n,i,a)=>{if(r.push({paramName:t,isOptional:n!=null}),n){let t=a.charAt(i+e.length);return t&&t!==`/`?`/([^\\/]*)`:`(?:/([^\\/]*))?`}return`/([^\\/]+)`}).replace(/\/([\w-]+)\?(\/|$)/g,`(/$1)?$2`);return e.endsWith(`*`)?(r.push({paramName:`*`}),i+=e===`*`||e===`/*`?`(.*)$`:`(?:\\/(.+)|\\/*)$`):n?i+=`\\/*$`:e!==``&&e!==`/`&&(i+=`(?:(?=\\/|$))`),[new RegExp(i,t?void 0:`i`),r]}function ve(e){try{return e.split(`/`).map(e=>decodeURIComponent(e).replace(/\//g,`%2F`)).join(`/`)}catch(t){return E(!1,`The URL path "${e}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${t}).`),e}}function ye(e,t){if(t===`/`)return e;if(!e.toLowerCase().startsWith(t.toLowerCase()))return null;let n=t.endsWith(`/`)?t.length-1:t.length,r=e.charAt(n);return r&&r!==`/`?null:e.slice(n)||`/`}function be(e,t=`/`){let{pathname:n,search:r=``,hash:i=``}=typeof e==`string`?A(e):e,a;return n?(n=Te(n),a=n.startsWith(`/`)||n.startsWith(`\\`)?xe(n.substring(1),`/`):xe(n,t)):a=t,{pathname:a,search:ke(r),hash:Ae(i)}}function xe(e,t){let n=De(t).split(`/`);return e.split(`/`).forEach(e=>{e===`..`?n.length>1&&n.pop():e!==`.`&&n.push(e)}),n.length>1?n.join(`/`):`/`}function Se(e,t,n,r){return`Cannot include a '${e}' character in a manually specified \`to.${t}\` field [${JSON.stringify(r)}].  Please separate it out to the \`to.${n}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`}function F(e){return e.filter((e,t)=>t===0||e.route.path&&e.route.path.length>0)}function Ce(e){let t=F(e);return t.map((e,n)=>n===t.length-1?e.pathname:e.pathnameBase)}function we(e,t,n,r=!1){let i;typeof e==`string`?i=A(e):(i={...e},T(!i.pathname||!i.pathname.includes(`?`),Se(`?`,`pathname`,`search`,i)),T(!i.pathname||!i.pathname.includes(`#`),Se(`#`,`pathname`,`hash`,i)),T(!i.search||!i.search.includes(`#`),Se(`#`,`search`,`hash`,i)));let a=e===``||i.pathname===``,o=a?`/`:i.pathname,s;if(o==null)s=n;else{let e=t.length-1;if(!r&&o.startsWith(`..`)){let t=o.split(`/`);for(;t[0]===`..`;)t.shift(),--e;i.pathname=t.join(`/`)}s=e>=0?t[e]:`/`}let c=be(i,s),l=o&&o!==`/`&&o.endsWith(`/`),u=(a||o===`.`)&&n.endsWith(`/`);return!c.pathname.endsWith(`/`)&&(l||u)&&(c.pathname+=`/`),c}var Te=e=>e.replace(/[\\/]{2,}/g,`/`),Ee=e=>Te(e.join(`/`));function De(e,t=0){let n=e.length;for(;n>t&&e.charCodeAt(n-1)===47;)n--;return n===e.length?e:e.slice(0,n)}var Oe=e=>De(e).replace(/^\/*/,`/`),ke=e=>!e||e===`?`?``:e.startsWith(`?`)?e:`?`+e,Ae=e=>!e||e===`#`?``:e.startsWith(`#`)?e:`#`+e,je=class{constructor(e,t,n,r=!1){this.status=e,this.statusText=t||``,this.internal=r,n instanceof Error?(this.data=n.toString(),this.error=n):this.data=n}};function Me(e){return e!=null&&typeof e.status==`number`&&typeof e.statusText==`string`&&typeof e.internal==`boolean`&&`data`in e}function Ne(e){return Ee(e.map(e=>e.route.path).filter(Boolean))||`/`}var Pe=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;function Fe(e,t){let n=e;if(typeof n!=`string`||!y.test(n))return{absoluteURL:void 0,isExternal:!1,to:n};let r=n,i=!1;if(Pe)try{let e=new URL(window.location.href),r=b.test(n)?new URL(x(n,e.protocol)):new URL(n),a=ye(r.pathname,t);r.origin===e.origin&&a!=null?n=a+r.search+r.hash:i=!0}catch{E(!1,`<Link to="${n}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`)}return{absoluteURL:r,isExternal:i,to:n}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);var Ie=new URL(`http://localhost`);function Le(e){if(e.createURL)return e.createURL(`/`);try{return new URL(e.createHref(`/`),Ie)}catch{return Ie}}function Re(e,t){return e.origin===t.origin&&(e.origin!==`null`||e.protocol===t.protocol&&e.host===t.host)}function ze(e,t){if(e.startsWith(`//`))return!0;let n=t.protocol.toLowerCase();return e.toLowerCase().startsWith(n)?t.host===``||e.slice(n.length).startsWith(`//`):!1}function Be(e,t,n,r){let i=null;try{i=e==null?null:new URL(e,n)}catch{}let a=new URL(t,n),o=i!=null&&!Re(i,n),s=!Re(a,n);if(r===`reject`){if(o||s)throw Error(`External navigation is not allowed`)}else if(s&&(i==null||!ze(e,i)||!Re(i,a)))throw Error(`External navigation is not allowed`)}var Ve=[`POST`,`PUT`,`PATCH`,`DELETE`];new Set(Ve);var He=[`GET`,...Ve];new Set(He);var Ue=[`about:`,`blob:`,`chrome:`,`chrome-untrusted:`,`content:`,`data:`,`devtools:`,`file:`,`filesystem:`,`javascript:`];function We(e){try{return Ue.includes(new URL(e).protocol)}catch{return!1}}var Ge=v.createContext(null);Ge.displayName=`DataRouter`;var Ke=v.createContext(null);Ke.displayName=`DataRouterState`;var qe=v.createContext(!1);function Je(){return v.useContext(qe)}var Ye=v.createContext({isTransitioning:!1});Ye.displayName=`ViewTransition`;var Xe=v.createContext(new Map);Xe.displayName=`Fetchers`;var Ze=v.createContext(null);Ze.displayName=`Await`;var Qe=v.createContext(null);Qe.displayName=`Navigation`;var $e=v.createContext(null);$e.displayName=`Location`;var et=v.createContext({outlet:null,matches:[],isDataRoute:!1});et.displayName=`Route`;var tt=v.createContext(null);tt.displayName=`RouteError`;var nt=`REACT_ROUTER_ERROR`,rt=`REDIRECT`,it=`ROUTE_ERROR_RESPONSE`;function at(e){if(e.startsWith(`${nt}:${rt}:{`))try{let t=JSON.parse(e.slice(28));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`&&typeof t.location==`string`&&typeof t.reloadDocument==`boolean`&&typeof t.replace==`boolean`)return t}catch{}}function ot(e){if(e.startsWith(`${nt}:${it}:{`))try{let t=JSON.parse(e.slice(40));if(typeof t==`object`&&t&&typeof t.status==`number`&&typeof t.statusText==`string`)return new je(t.status,t.statusText,t.data)}catch{}}function st(e,{relative:t}={}){T(ct(),`useHref() may be used only in the context of a <Router> component.`);let{basename:n,navigator:r}=v.useContext(Qe),{hash:i,pathname:a,search:o}=mt(e,{relative:t}),s=a;return n!==`/`&&(s=a===`/`?n:Ee([n,a])),r.createHref({pathname:s,search:o,hash:i})}function ct(){return v.useContext($e)!=null}function lt(){return T(ct(),`useLocation() may be used only in the context of a <Router> component.`),v.useContext($e).location}var ut=`You should call navigate() in a React.useEffect(), not when your component is first rendered.`;function dt(e){v.useContext(Qe).static||v.useLayoutEffect(e)}function ft(){let{isDataRoute:e}=v.useContext(et);return e?jt():pt()}function pt(){T(ct(),`useNavigate() may be used only in the context of a <Router> component.`);let e=v.useContext(Ge),{basename:t,navigator:n}=v.useContext(Qe),{matches:r}=v.useContext(et),{pathname:i}=lt(),a=JSON.stringify(Ce(r)),o=v.useRef(!1);return dt(()=>{o.current=!0}),v.useCallback((r,s={})=>{if(E(o.current,ut),!o.current)return;if(typeof r==`number`){n.go(r);return}let c=we(r,JSON.parse(a),i,s.relative===`path`);e==null&&t!==`/`&&(c.pathname=c.pathname===`/`?t:Ee([t,c.pathname])),Be(typeof r==`string`?r:k(r),n.createHref(c),Le(n),`reject`),(s.replace?n.replace:n.push)(c,s.state,s)},[t,n,a,i,e])}v.createContext(null);function mt(e,{relative:t}={}){let{matches:n}=v.useContext(et),{pathname:r}=lt(),i=JSON.stringify(Ce(n));return v.useMemo(()=>we(e,JSON.parse(i),r,t===`path`),[e,i,r,t])}function ht(e,t){return gt(e,t)}function gt(e,t,n){T(ct(),`useRoutes() may be used only in the context of a <Router> component.`);let{navigator:r}=v.useContext(Qe),{matches:i}=v.useContext(et),a=i[i.length-1],o=a?a.params:{},s=a?a.pathname:`/`,c=a?a.pathnameBase:`/`,l=a&&a.route;{let e=l&&l.path||``;Nt(s,!l||e.endsWith(`*`)||e.endsWith(`*?`),`You rendered descendant <Routes> (or called \`useRoutes()\`) at "${s}" (under <Route path="${e}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${e}"> to <Route path="${e===`/`?`*`:`${e}/*`}">.`)}let u=lt(),d;if(t){let e=typeof t==`string`?A(t):t;T(c===`/`||e.pathname?.startsWith(c),`When overriding the location using \`<Routes location>\` or \`useRoutes(routes, location)\`, the location pathname must begin with the portion of the URL pathname that was matched by all parent routes. The current pathname base is "${c}" but pathname "${e.pathname}" was given in the \`location\` prop.`),d=e}else d=u;let f=d.pathname||`/`,p=f;if(c!==`/`){let e=c.replace(/^\//,``).split(`/`);p=`/`+f.replace(/^\//,``).split(`/`).slice(e.length).join(`/`)}let m=n&&n.state.matches.length?n.state.matches.map(e=>Object.assign(e,{route:n.manifest[e.route.id]||e.route})):j(e,{pathname:p});E(l||m!=null,`No routes matched location "${d.pathname}${d.search}${d.hash}" `),E(m==null||m[m.length-1].route.element!==void 0||m[m.length-1].route.Component!==void 0||m[m.length-1].route.lazy!==void 0,`Matched leaf route at location "${d.pathname}${d.search}${d.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`);let h=Ct(m&&m.map(e=>Object.assign({},e,{params:Object.assign({},o,e.params),pathname:Ee([c,r.encodeLocation?r.encodeLocation(e.pathname.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathname]),pathnameBase:e.pathnameBase===`/`?c:Ee([c,r.encodeLocation?r.encodeLocation(e.pathnameBase.replace(/%/g,`%25`).replace(/\?/g,`%3F`).replace(/#/g,`%23`)).pathname:e.pathnameBase])})),i,n);return t&&h?v.createElement($e.Provider,{value:{location:{pathname:`/`,search:``,hash:``,state:null,key:`default`,mask:void 0,...d},navigationType:`POP`}},h):h}function _t(){let e=At(),t=Me(e)?`${e.status} ${e.statusText}`:e instanceof Error?e.message:JSON.stringify(e),n=e instanceof Error?e.stack:null,r=`rgba(200,200,200, 0.5)`,i={padding:`0.5rem`,backgroundColor:r},a={padding:`2px 4px`,backgroundColor:r},o=null;return console.error(`Error handled by React Router default ErrorBoundary:`,e),o=v.createElement(v.Fragment,null,v.createElement(`p`,null,`💿 Hey developer 👋`),v.createElement(`p`,null,`You can provide a way better UX than this when your app throws errors by providing your own `,v.createElement(`code`,{style:a},`ErrorBoundary`),` or`,` `,v.createElement(`code`,{style:a},`errorElement`),` prop on your route.`)),v.createElement(v.Fragment,null,v.createElement(`h2`,null,`Unexpected Application Error!`),v.createElement(`h3`,{style:{fontStyle:`italic`}},t),n?v.createElement(`pre`,{style:i},n):null,o)}var vt=v.createElement(_t,null),yt=class extends v.Component{constructor(e){super(e),this.state={location:e.location,revalidation:e.revalidation,error:e.error}}static getDerivedStateFromError(e){return{error:e}}static getDerivedStateFromProps(e,t){return t.location!==e.location||t.revalidation!==`idle`&&e.revalidation===`idle`?{error:e.error,location:e.location,revalidation:e.revalidation}:{error:e.error===void 0?t.error:e.error,location:t.location,revalidation:e.revalidation||t.revalidation}}componentDidCatch(e,t){this.props.onError?this.props.onError(e,t):console.error(`React Router caught the following error during render`,e)}render(){let e=this.state.error;if(this.context&&typeof e==`object`&&e&&`digest`in e&&typeof e.digest==`string`){let t=ot(e.digest);t&&(e=t)}let t=e===void 0?this.props.children:v.createElement(et.Provider,{value:this.props.routeContext},v.createElement(tt.Provider,{value:e,children:this.props.component}));return this.context?v.createElement(xt,{error:e},t):t}};yt.contextType=qe;var bt=new WeakMap;function xt({children:e,error:t}){let{basename:n,navigator:r}=v.useContext(Qe);if(typeof t==`object`&&t&&`digest`in t&&typeof t.digest==`string`){let e=at(t.digest);if(e){let i=bt.get(t);if(i)throw i;let a=Fe(e.location,n),o=a.absoluteURL||a.to;if(Be(e.location,o,Le(r),`allow-explicit`),We(o))throw Error(`Invalid redirect location`);if(Pe&&!bt.get(t)){if(a.isExternal||e.reloadDocument)window.location.href=o;else{let n=Promise.resolve().then(()=>window.__reactRouterDataRouter.navigate(a.to,{replace:e.replace}));throw bt.set(t,n),n}}return v.createElement(`meta`,{httpEquiv:`refresh`,content:`0;url=${o}`})}}return e}function St({routeContext:e,match:t,children:n}){let r=v.useContext(Ge);return r&&r.static&&r.staticContext&&(t.route.errorElement||t.route.ErrorBoundary)&&(r.staticContext._deepestRenderedBoundaryId=t.route.id),v.createElement(et.Provider,{value:e},n)}function Ct(e,t=[],n){let r=n?.state;if(e==null){if(!r)return null;if(r.errors)e=r.matches;else if(t.length===0&&!r.initialized&&r.matches.length>0)e=r.matches;else return null}let i=e,a=r?.errors;if(a!=null){let e=i.findIndex(e=>e.route.id&&a?.[e.route.id]!==void 0);T(e>=0,`Could not find a matching route for errors on route IDs: ${Object.keys(a).join(`,`)}`),i=i.slice(0,Math.min(i.length,e+1))}let o=!1,s=-1;if(n&&r){o=r.renderFallback;for(let e=0;e<i.length;e++){let t=i[e];if((t.route.HydrateFallback||t.route.hydrateFallbackElement)&&(s=e),t.route.id){let{loaderData:e,errors:a}=r,c=t.route.loader&&!e.hasOwnProperty(t.route.id)&&(!a||a[t.route.id]===void 0);if(t.route.lazy||c){n.isStatic&&(o=!0),i=s>=0?i.slice(0,s+1):[i[0]];break}}}}let c=n?.onError,l=r&&c?(e,t)=>{c(e,{location:r.location,params:r.matches?.[0]?.params??{},pattern:Ne(r.matches),errorInfo:t})}:void 0;return i.reduceRight((e,n,c)=>{let u,d=!1,f=null,p=null;r&&(u=a&&n.route.id?a[n.route.id]:void 0,f=n.route.errorElement||vt,o&&(s<0&&c===0?(Nt(`route-fallback`,!1,"No `HydrateFallback` element provided to render during initial hydration"),d=!0,p=null):s===c&&(d=!0,p=n.route.hydrateFallbackElement||null)));let m=t.concat(i.slice(0,c+1)),h=()=>{let t;return t=u?f:d?p:n.route.Component?v.createElement(n.route.Component,null):n.route.element?n.route.element:e,v.createElement(St,{match:n,routeContext:{outlet:e,matches:m,isDataRoute:r!=null},children:t})};return r&&(n.route.ErrorBoundary||n.route.errorElement||c===0)?v.createElement(yt,{location:r.location,revalidation:r.revalidation,component:f,error:u,children:h(),routeContext:{outlet:null,matches:m,isDataRoute:!0},onError:l}):h()},null)}function wt(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function Tt(e){let t=v.useContext(Ge);return T(t,wt(e)),t}function Et(e){let t=v.useContext(Ke);return T(t,wt(e)),t}function Dt(e){let t=v.useContext(et);return T(t,wt(e)),t}function Ot(e){let t=Dt(e),n=t.matches[t.matches.length-1];return T(n.route.id,`${e} can only be used on routes that contain a unique "id"`),n.route.id}function kt(){return Ot(`useRouteId`)}function At(){let e=v.useContext(tt),t=Et(`useRouteError`),n=Ot(`useRouteError`);return e===void 0?t.errors?.[n]:e}function jt(){let{router:e}=Tt(`useNavigate`),t=Ot(`useNavigate`),n=v.useRef(!1);return dt(()=>{n.current=!0}),v.useCallback(async(r,i={})=>{E(n.current,ut),n.current&&(typeof r==`number`?await e.navigate(r):await e.navigate(r,{fromRouteId:t,...i}))},[e,t])}var Mt={};function Nt(e,t,n){!t&&!Mt[e]&&(Mt[e]=!0,E(!1,n))}v.memo(Pt);function Pt({routes:e,manifest:t,future:n,state:r,isStatic:i,onError:a}){return gt(e,void 0,{manifest:t,state:r,isStatic:i,onError:a,future:n})}function Ft({to:e,replace:t,state:n,relative:r}){T(ct(),`<Navigate> may be used only in the context of a <Router> component.`);let{static:i,navigator:a}=v.useContext(Qe);E(!i,`<Navigate> must not be used on the initial render in a <StaticRouter>. This is a no-op, but you should modify your code so the <Navigate> is only ever rendered in response to some user interaction or state change.`);let{matches:o}=v.useContext(et),{pathname:s}=lt(),c=ft(),l=we(e,Ce(o),s,r===`path`);Be(typeof e==`string`?e:k(e),a.createHref(l),Le(a),`reject`);let u=JSON.stringify(l);return v.useEffect(()=>{c(JSON.parse(u),{replace:t,state:n,relative:r})},[c,u,r,t,n]),null}function I(e){T(!1,`A <Route> is only ever to be used as the child of <Routes> element, never rendered directly. Please wrap your <Route> in a <Routes>.`)}function It({basename:e=`/`,children:t=null,location:n,navigationType:r=`POP`,navigator:i,static:a=!1,useTransitions:o}){T(!ct(),`You cannot render a <Router> inside another <Router>. You should never have more than one in your app.`);let s=e.replace(/^\/*/,`/`),c=v.useMemo(()=>({basename:s,navigator:i,static:a,useTransitions:o,future:{}}),[s,i,a,o]);typeof n==`string`&&(n=A(n));let{pathname:l=`/`,search:u=``,hash:d=``,state:f=null,key:p=`default`,mask:m}=n,h=v.useMemo(()=>{let e=ye(l,s);return e==null?null:{location:{pathname:e,search:u,hash:d,state:f,key:p,mask:m},navigationType:r}},[s,l,u,d,f,p,r,m]);return E(h!=null,`<Router basename="${s}"> is not able to match the URL "${l}${u}${d}" because it does not start with the basename, so the <Router> won't render anything.`),h==null?null:v.createElement(Qe.Provider,{value:c},v.createElement($e.Provider,{children:t,value:h}))}function Lt({children:e,location:t}){return ht(Rt(e),t)}v.Component;function Rt(e,t=[]){let n=[];return v.Children.forEach(e,(e,r)=>{if(!v.isValidElement(e))return;let i=[...t,r];if(e.type===v.Fragment){n.push.apply(n,Rt(e.props.children,i));return}T(e.type===I,`[${typeof e.type==`string`?e.type:e.type.name}] is not a <Route> component. All component children of <Routes> must be a <Route> or <React.Fragment>`),T(!e.props.index||!e.props.children,`An index route cannot have child routes.`);let a={id:e.props.id||i.join(`-`),caseSensitive:e.props.caseSensitive,element:e.props.element,Component:e.props.Component,index:e.props.index,path:e.props.path,middleware:e.props.middleware,loader:e.props.loader,action:e.props.action,hydrateFallbackElement:e.props.hydrateFallbackElement,HydrateFallback:e.props.HydrateFallback,errorElement:e.props.errorElement,ErrorBoundary:e.props.ErrorBoundary,hasErrorBoundary:e.props.hasErrorBoundary===!0||e.props.ErrorBoundary!=null||e.props.errorElement!=null,shouldRevalidate:e.props.shouldRevalidate,handle:e.props.handle,lazy:e.props.lazy};e.props.children&&(a.children=Rt(e.props.children,i)),n.push(a)}),n}var zt=`get`,Bt=`application/x-www-form-urlencoded`;function Vt(e){return typeof HTMLElement<`u`&&e instanceof HTMLElement}function Ht(e){return Vt(e)&&e.tagName.toLowerCase()===`button`}function Ut(e){return Vt(e)&&e.tagName.toLowerCase()===`form`}function Wt(e){return Vt(e)&&e.tagName.toLowerCase()===`input`}function Gt(e){return!!(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)}function Kt(e,t){return e.button===0&&(!t||t===`_self`)&&!Gt(e)}var qt=null;function L(){if(qt===null)try{new FormData(document.createElement(`form`),0),qt=!1}catch{qt=!0}return qt}var Jt=new Set([`application/x-www-form-urlencoded`,`multipart/form-data`,`text/plain`]);function Yt(e){return e!=null&&!Jt.has(e)?(E(!1,`"${e}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${Bt}"`),null):e}function Xt(e,t){let n,r,i,a,o;if(Ut(e)){let o=e.getAttribute(`action`);r=o?ye(o,t):null,n=e.getAttribute(`method`)||zt,i=Yt(e.getAttribute(`enctype`))||Bt,a=new FormData(e)}else if(Ht(e)||Wt(e)&&(e.type===`submit`||e.type===`image`)){let o=e.form;if(o==null)throw Error(`Cannot submit a <button> or <input type="submit"> without a <form>`);let s=e.getAttribute(`formaction`)||o.getAttribute(`action`);if(r=s?ye(s,t):null,n=e.getAttribute(`formmethod`)||o.getAttribute(`method`)||zt,i=Yt(e.getAttribute(`formenctype`))||Yt(o.getAttribute(`enctype`))||Bt,a=new FormData(o,e),!L()){let{name:t,type:n,value:r}=e;if(n===`image`){let e=t?`${t}.`:``;a.append(`${e}x`,`0`),a.append(`${e}y`,`0`)}else t&&a.append(t,r)}}else if(Vt(e))throw Error(`Cannot submit element that is not <form>, <button>, or <input type="submit|image">`);else n=zt,r=null,i=Bt,o=e;return a&&i===`text/plain`&&(o=a,a=void 0),{action:r,method:n.toLowerCase(),encType:i,formData:a,body:o}}Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);function Zt(e,t){if(e===!1||e==null)throw Error(t)}function Qt(e,t,n,r){let i=typeof e==`string`?new URL(e,typeof window>`u`?`server://singlefetch/`:window.location.origin):e;return i.pathname=n?i.pathname.endsWith(`/`)?`${i.pathname}_.${r}`:`${i.pathname}.${r}`:i.pathname===`/`?`_root.${r}`:t&&ye(i.pathname,t)===`/`?`${De(t)}/_root.${r}`:`${De(i.pathname)}.${r}`,i}async function $t(e,t){if(e.id in t)return t[e.id];try{let n=await import(e.module);return t[e.id]=n,n}catch(t){return console.error(`Error loading route module \`${e.module}\`, reloading page...`),console.error(t),window.__reactRouterContext&&window.__reactRouterContext.isSpaMode,window.location.reload(),new Promise(()=>{})}}function en(e){return e!=null&&typeof e.page==`string`}function tn(e){return e==null?!1:e.href==null?e.rel===`preload`&&typeof e.imageSrcSet==`string`&&typeof e.imageSizes==`string`:typeof e.rel==`string`&&typeof e.href==`string`}async function nn(e,t,n){return cn((await Promise.all(e.map(async e=>{let r=t.routes[e.route.id];if(r){let e=await $t(r,n);return e.links?e.links():[]}return[]}))).flat(1).filter(tn).filter(e=>e.rel===`stylesheet`||e.rel===`preload`).map(e=>e.rel===`stylesheet`?{...e,rel:`prefetch`,as:`style`}:{...e,rel:`prefetch`}))}function rn(e,t,n,r,i,a){let o=(e,t)=>!n[t]||e.route.id!==n[t].route.id,s=(e,t)=>n[t].pathname!==e.pathname||n[t].route.path?.endsWith(`*`)&&n[t].params[`*`]!==e.params[`*`];return a===`assets`?t.filter((e,t)=>o(e,t)||s(e,t)):a===`data`?t.filter((t,a)=>{let c=r.routes[t.route.id];if(!c||!c.hasLoader)return!1;if(o(t,a)||s(t,a))return!0;if(t.route.shouldRevalidate){let r=t.route.shouldRevalidate({currentUrl:new URL(i.pathname+i.search+i.hash,window.origin),currentParams:n[0]?.params||{},nextUrl:new URL(e,window.origin),nextParams:t.params,defaultShouldRevalidate:!0});if(typeof r==`boolean`)return r}return!0}):[]}function an(e,t,{includeHydrateFallback:n}={}){return on(e.map(e=>{let r=t.routes[e.route.id];if(!r)return[];let i=[r.module];return r.clientActionModule&&(i=i.concat(r.clientActionModule)),r.clientLoaderModule&&(i=i.concat(r.clientLoaderModule)),n&&r.hydrateFallbackModule&&(i=i.concat(r.hydrateFallbackModule)),r.imports&&(i=i.concat(r.imports)),i}).flat(1))}function on(e){return[...new Set(e)]}function sn(e){let t={},n=Object.keys(e).sort();for(let r of n)t[r]=e[r];return t}function cn(e,t){let n=new Set,r=new Set(t);return e.reduce((e,i)=>{if(t&&!en(i)&&i.as===`script`&&i.href&&r.has(i.href))return e;let a=JSON.stringify(sn(i));return n.has(a)||(n.add(a),e.push({key:a,link:i})),e},[])}function ln(){let e=v.useContext(Ge);return Zt(e,`You must render this element inside a <DataRouterContext.Provider> element`),e}function un(){let e=v.useContext(Ke);return Zt(e,`You must render this element inside a <DataRouterStateContext.Provider> element`),e}var dn=v.createContext(void 0);dn.displayName=`FrameworkContext`;function fn(){let e=v.useContext(dn);return Zt(e,`You must render this element inside a <HydratedRouter> element`),e}function pn(e,t){let n=v.useContext(dn),[r,i]=v.useState(!1),[a,o]=v.useState(!1),{onFocus:s,onBlur:c,onMouseEnter:l,onMouseLeave:u,onTouchStart:d}=t,f=v.useRef(null);v.useEffect(()=>{if(e===`render`&&o(!0),e===`viewport`){let e=new IntersectionObserver(e=>{e.forEach(e=>{o(e.isIntersecting)})},{threshold:.5});return f.current&&e.observe(f.current),()=>{e.disconnect()}}},[e]),v.useEffect(()=>{if(r){let e=setTimeout(()=>{o(!0)},100);return()=>{clearTimeout(e)}}},[r]);let p=()=>{i(!0)},m=()=>{i(!1),o(!1)};return n?e===`intent`?[a,f,{onFocus:mn(s,p),onBlur:mn(c,m),onMouseEnter:mn(l,p),onMouseLeave:mn(u,m),onTouchStart:mn(d,p)}]:[a,f,{}]:[!1,f,{}]}function mn(e,t){return n=>{e&&e(n),n.defaultPrevented||t(n)}}function hn({page:e,...t}){let n=Je(),{nonce:r}=fn(),{router:i}=ln(),a=v.useMemo(()=>j(i.routes,e,i.basename),[i.routes,e,i.basename]);return a?(t.nonce==null&&r&&(t={...t,nonce:r}),n?v.createElement(_n,{page:e,matches:a,...t}):v.createElement(vn,{page:e,matches:a,...t})):null}function gn(e){let{manifest:t,routeModules:n}=fn(),[r,i]=v.useState([]);return v.useEffect(()=>{let r=!1;return nn(e,t,n).then(e=>{r||i(e)}),()=>{r=!0}},[e,t,n]),r}function _n({page:e,matches:t,...n}){let r=lt(),{future:i}=fn(),{basename:a}=ln(),o=v.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=Qt(e,a,i.v8_trailingSlashAwareDataRequests,`rsc`),o=!1,s=[];for(let e of t)typeof e.route.shouldRevalidate==`function`?o=!0:s.push(e.route.id);return o&&s.length>0&&n.searchParams.set(`_routes`,s.join(`,`)),[n.pathname+n.search]},[a,i.v8_trailingSlashAwareDataRequests,e,r,t]);return v.createElement(v.Fragment,null,o.map(e=>v.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})))}function vn({page:e,matches:t,...n}){let r=lt(),{future:i,manifest:a,routeModules:o}=fn(),{basename:s}=ln(),{loaderData:c,matches:l}=un(),u=v.useMemo(()=>rn(e,t,l,a,r,`data`),[e,t,l,a,r]),d=v.useMemo(()=>rn(e,t,l,a,r,`assets`),[e,t,l,a,r]),f=v.useMemo(()=>{if(e===r.pathname+r.search+r.hash)return[];let n=new Set,l=!1;if(t.forEach(e=>{let t=a.routes[e.route.id];t&&t.hasLoader&&(!u.some(t=>t.route.id===e.route.id)&&e.route.id in c&&o[e.route.id]?.shouldRevalidate||t.hasClientLoader?l=!0:n.add(e.route.id))}),n.size===0)return[];let d=Qt(e,s,i.v8_trailingSlashAwareDataRequests,`data`);return l&&n.size>0&&d.searchParams.set(`_routes`,t.filter(e=>n.has(e.route.id)).map(e=>e.route.id).join(`,`)),[d.pathname+d.search]},[s,i.v8_trailingSlashAwareDataRequests,c,r,a,u,t,e,o]),p=v.useMemo(()=>an(d,a),[d,a]),m=gn(d);return v.createElement(v.Fragment,null,f.map(e=>v.createElement(`link`,{key:e,rel:`prefetch`,as:`fetch`,href:e,...n})),p.map(e=>v.createElement(`link`,{key:e,rel:`modulepreload`,href:e,...n})),m.map(({key:e,link:t})=>v.createElement(`link`,{key:e,nonce:n.nonce,...t,crossOrigin:t.crossOrigin??n.crossOrigin})))}function yn(...e){return t=>{e.forEach(e=>{typeof e==`function`?e(t):e!=null&&(e.current=t)})}}v.Component;var bn=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0;try{bn&&(window.__reactRouterVersion=`7.18.5`)}catch{}function xn({basename:e,children:t,useTransitions:n,window:r}){let i=v.useRef();i.current??=w({window:r,v5Compat:!0});let a=i.current,[o,s]=v.useState({action:a.action,location:a.location}),c=v.useCallback(e=>{n===!1?s(e):v.startTransition(()=>s(e))},[n]);return v.useLayoutEffect(()=>a.listen(c),[a,c]),v.createElement(It,{basename:e,children:t,location:o.location,navigationType:o.action,navigator:a,useTransitions:n})}var Sn=v.forwardRef(function({onClick:e,discover:t=`render`,prefetch:n=`none`,relative:r,reloadDocument:i,replace:a,mask:o,state:s,target:c,to:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m){let{basename:h,navigator:g,useTransitions:_}=v.useContext(Qe),b=typeof l==`string`&&y.test(l),x=Fe(l,h);l=x.to;let S=st(l,{relative:r}),C=lt(),w=null;if(o){let e=we(o,[],C.mask?C.mask.pathname:`/`,!0);h!==`/`&&(e.pathname=e.pathname===`/`?h:Ee([h,e.pathname])),w=g.createHref(e)}let[T,E,D]=pn(n,p),O=Dn(l,{replace:a,mask:o,state:s,target:c,preventScrollReset:u,relative:r,viewTransition:d,defaultShouldRevalidate:f,useTransitions:_});function ee(t){e&&e(t),t.defaultPrevented||O(t)}let k=!(x.isExternal||i),A=v.createElement(`a`,{...p,...D,href:(k?w:void 0)||x.absoluteURL||S,onClick:k?ee:e,ref:yn(m,E),target:c,"data-discover":!b&&t===`render`?`true`:void 0});return T&&!b?v.createElement(v.Fragment,null,A,v.createElement(hn,{page:S})):A});Sn.displayName=`Link`;var Cn=v.forwardRef(function({"aria-current":e=`page`,caseSensitive:t=!1,className:n=``,end:r=!1,style:i,to:a,viewTransition:o,children:s,...c},l){let u=mt(a,{relative:c.relative}),d=lt(),f=v.useContext(Ke),{navigator:p,basename:m}=v.useContext(Qe),h=f!=null&&Mn(u)&&o===!0,g=p.encodeLocation?p.encodeLocation(u).pathname:u.pathname,_=d.pathname,y=f&&f.navigation&&f.navigation.location?f.navigation.location.pathname:null;t||(_=_.toLowerCase(),y=y?y.toLowerCase():null,g=g.toLowerCase()),y&&m&&(y=ye(y,m)||y);let b=g!==`/`&&g.endsWith(`/`)?g.length-1:g.length,x=_===g||!r&&_.startsWith(g)&&_.charAt(b)===`/`,S=y!=null&&(y===g||!r&&y.startsWith(g)&&y.charAt(g.length)===`/`),C={isActive:x,isPending:S,isTransitioning:h},w=x?e:void 0,T;T=typeof n==`function`?n(C):[n,x?`active`:null,S?`pending`:null,h?`transitioning`:null].filter(Boolean).join(` `);let E=typeof i==`function`?i(C):i;return v.createElement(Sn,{...c,"aria-current":w,className:T,ref:l,style:E,to:a,viewTransition:o},typeof s==`function`?s(C):s)});Cn.displayName=`NavLink`;var wn=v.forwardRef(({discover:e=`render`,fetcherKey:t,navigate:n,reloadDocument:r,replace:i,state:a,method:o=zt,action:s,onSubmit:c,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f,...p},m)=>{let{useTransitions:h}=v.useContext(Qe),g=An(),_=jn(s,{relative:l}),b=o.toLowerCase()===`get`?`get`:`post`,x=typeof s==`string`&&y.test(s);return v.createElement(`form`,{ref:m,method:b,action:_,onSubmit:r?c:e=>{if(c&&c(e),e.defaultPrevented)return;e.preventDefault();let r=e.nativeEvent.submitter,s=r?.getAttribute(`formmethod`)||o,p=()=>g(r||e.currentTarget,{fetcherKey:t,method:s,navigate:n,replace:i,state:a,relative:l,preventScrollReset:u,viewTransition:d,defaultShouldRevalidate:f});h&&n!==!1?v.startTransition(()=>p()):p()},...p,"data-discover":!x&&e===`render`?`true`:void 0})});wn.displayName=`Form`;function Tn(e){return`${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`}function En(e){let t=v.useContext(Ge);return T(t,Tn(e)),t}function Dn(e,{target:t,replace:n,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c,useTransitions:l}={}){let u=ft(),d=lt(),f=mt(e,{relative:o});return v.useCallback(p=>{if(Kt(p,t)){p.preventDefault();let t=n===void 0?k(d)===k(f):n,m=()=>u(e,{replace:t,mask:r,state:i,preventScrollReset:a,relative:o,viewTransition:s,defaultShouldRevalidate:c});l?v.startTransition(()=>m()):m()}},[d,u,f,n,r,i,t,e,a,o,s,c,l])}var On=0,kn=()=>`__${String(++On)}__`;function An(){let{router:e}=En(`useSubmit`),{basename:t}=v.useContext(Qe),n=kt(),r=e.fetch,i=e.navigate;return v.useCallback(async(e,a={})=>{let{action:o,method:s,encType:c,formData:l,body:u}=Xt(e,t);if(a.navigate===!1){let e=a.fetcherKey||kn();await r(e,n,a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,flushSync:a.flushSync})}else await i(a.action||o,{defaultShouldRevalidate:a.defaultShouldRevalidate,preventScrollReset:a.preventScrollReset,formData:l,body:u,formMethod:a.method||s,formEncType:a.encType||c,replace:a.replace,state:a.state,fromRouteId:n,flushSync:a.flushSync,viewTransition:a.viewTransition})},[r,i,t,n])}function jn(e,{relative:t}={}){let{basename:n}=v.useContext(Qe),r=v.useContext(et);T(r,`useFormAction must be used inside a RouteContext`);let[i]=r.matches.slice(-1),a={...mt(e||`.`,{relative:t})},o=lt();if(e==null){a.search=o.search;let e=new URLSearchParams(a.search),t=e.getAll(`index`);if(t.some(e=>e===``)){e.delete(`index`),t.filter(e=>e).forEach(t=>e.append(`index`,t));let n=e.toString();a.search=n?`?${n}`:``}}return(!e||e===`.`)&&i.route.index&&(a.search=a.search?a.search.replace(/^\?/,`?index&`):`?index`),n!==`/`&&(a.pathname=a.pathname===`/`?n:Ee([n,a.pathname])),k(a)}function Mn(e,{relative:t}={}){let n=v.useContext(Ye);T(n!=null,"`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?");let{basename:r}=En(`useViewTransitionState`),i=mt(e,{relative:t});if(!n.isTransitioning)return!1;let a=ye(n.currentLocation.pathname,r)||n.currentLocation.pathname,o=ye(n.nextLocation.pathname,r)||n.nextLocation.pathname;return _e(i.pathname,o)!=null||_e(i.pathname,a)!=null}var Nn=_(),Pn=[{email:`ops@hytech.com`,password:`OpsDemo2026!`,name:`Risk Ops`,role:`risk_ops`},{email:`risk.ops@hytech.com`,password:`RiskDemo2026!`,name:`Risk Ops`,role:`risk_ops`},{email:`analyst@hytech.com`,password:`RiskDemo2026!`,name:`Risk Analyst`,role:`analyst`},{email:`admin@hytech.com`,password:`AdminDemo2026!`,name:`Risk Admin`,role:`admin`}];function Fn(e){let t=e.trim().toLowerCase();return/@(hytech\.com|hytechc\.com|hytechpro\.com)$/i.test(t)}function In(e,t){let n=e.trim().toLowerCase();if(!Fn(n))return null;let r=Pn.find(e=>e.email.toLowerCase()===n);return!r||r.password!==t?null:r}var Ln=o((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.fragment`);function r(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=n,e.jsx=r,e.jsxs=r})),R=o(((e,t)=>{t.exports=Ln()}))(),Rn=`vex_risk_tool_session_v1`,zn=(0,v.createContext)(null);function Bn(){try{let e=localStorage.getItem(Rn);if(!e)return null;let t=JSON.parse(e);return!t?.email||!t?.role?null:t}catch{return null}}function Vn(e){try{if(sessionStorage.removeItem(Rn),!e){localStorage.removeItem(Rn);return}localStorage.setItem(Rn,JSON.stringify(e))}catch{}}function Hn(e){return{email:e.email,name:e.name,role:e.role,loggedInAt:Date.now()}}function Un({children:e}){let[t,n]=(0,v.useState)(()=>Bn()),r=(0,v.useCallback)((e,t)=>{let r=In(e,t);if(!r)return/@/.test(e.trim())?{ok:!1,error:`auth_failed`}:{ok:!1,error:`invalid_email`};let i=Hn(r);return Vn(i),n(i),{ok:!0}},[]),i=(0,v.useCallback)(()=>{Vn(null),n(null)},[]),a=(0,v.useMemo)(()=>({user:t,role:t?.role??null,isAdmin:t?.role===`admin`,login:r,logout:i}),[t,r,i]);return(0,R.jsx)(zn.Provider,{value:a,children:e})}function Wn(){let e=(0,v.useContext)(zn);if(!e)throw Error(`useAuth requires AuthProvider`);return e}var Gn={en:`EN`,"zh-Hans":`简中`,"zh-Hant":`繁中`};function Kn(e){return e===`zh-Hans`||e===`zh-Hant`}function qn(e){return e}var Jn={brand:`报价 AI排查助手`,title:`CFD Pricing Risk Desk`,subtitle:`CFD Broker Pricing risk ops: multi-asset market monitoring, LP→PE→MT skills, knowledge RAG, screenshot RCA, and realtime investigation stats.`,navMarket:`Market Condition`,navMarketShort:`Market`,navHourly:`Hourly scan`,navHealth:`Health`,navRules:`Rules`,navBriefings:`Briefings`,navArchive:`Archive`,multiAssetKicker:`CFD Pricing · live board`,multiAssetTitle:`Multi-asset market board`,multiAssetSub:`Major crypto / equities / FX / commodities for CFD pricing risk. Sources: Binance·OKX (crypto); Yahoo / Stooq / Frankfurter (equities·FX·commodities).`,multiAssetAsOf:`As of {time} (SGT)`,multiAssetRefresh:`Refresh`,multiAssetMovers:`Movers`,hourlyTitle:`Hourly market scan`,hourlySub:`Auto-runs each Singapore hour. TL;DR ≤4 lines: Live prints, Trend, major Event (if any), optional Watch — not a truncated paste of Opportunity. Opportunity / Risk: up to 4 ranked bullets, each ≤ ~3 lines of complete informative sentences (never cut mid-sentence); empty sections say so. No invented points.`,hourlyScanNow:`Scan now`,hourlyScanning:`Scanning…`,hourlyEmpty:`No hourly report yet — tap Scan now.`,hourlyReportKicker:`EN + 繁中 · ranked urgency`,hourlyReportTitle:`Hourly report`,hourlyBilingualNote:`Switch EN / 繁中 in the header to read the same ranked points in the other language.`,hourlySentiment:`🌡️ Sentiment`,hourlySentimentHow:`How this score is defined`,hourlyKlineTitle:`📈 K-line`,hourlyKlineSub:`{symbol} · {interval} · last {n} bars (OKX)`,hourlyKlineEmpty:`No K-line this hour — candle feed unreachable.`,hourlyKlineInterval:`K-line timeframe`,hourlyKlineLoading:`Loading…`,hourlyTldr:`📋 TL;DR`,hourlyOpportunity:`✨ Opportunity`,hourlyRisk:`⚠️ Risk`,hourlyVexTitle:`📊 CFD pricing indicators`,hourlyViewSources:`Data sources ({n})`,hourlyAllSources:`All sources ({n})`,hourlySourcesTitle:`Data sources`,hourlySourcesSub:`Major news, KOL social, LP/venue announcements, APIs, and prices for CFD pricing risk (crypto / equities / FX / commodities). Each row shows health + last refresh (SGT). Tap to open.`,hourlySourcesPointSub:`Showing the {n} source(s) linked to this point. Tap a row to open. Use “All sources” for the full catalog.`,hourlyNoSources:`No sources attached to this report.`,hourlyLastRefreshed:`Last refreshed: {time}`,hourlyHealthOk:`OK`,hourlyHealthDegraded:`Degraded`,hourlyHealthDown:`Down`,hourlyHealthUnchecked:`Unchecked`,hourlyKind_news:`News`,hourlyKind_social:`KOL / Social`,hourlyKind_exchange:`Exchange`,hourlyKind_announcement:`Announcement`,hourlyKind_api:`API`,hourlyKind_price:`Price`,hourlyKind_macro:`Macro`,hourlyKind_indicator:`Indicator`,hourlyClose:`Close`,hourlyHistory:`Earlier hours`,navSkills:`Skills`,navSkillsShort:`Skills`,navKnowledge:`Knowledge Base`,navKnowledgeShort:`KB`,navInvestigate:`Investigate`,navInvestigateShort:`RCA`,navAlertOptimize:`Alert optimize`,navAlertOptimizeShort:`Opt`,navPriceAlarm:`Price alarm`,navPriceAlarmShort:`Spread`,navLpQuality:`LP quality auto-assess`,navLpQualityShort:`LP QA`,lpQualityKicker:`LP Scanner · Vantage CFD`,lpQualityTitle:`LP quality auto-assessment`,lpQualitySub:`Scan by product or LP name, rank Vantage-used and candidate LPs, then run stepwise liquidity quality research — same desk as lp-scanner.vercel.app.`,lpQualityOpenExternal:`Open full LP Scanner`,navRiskDiscovery:`Unknown risk discovery`,navRiskDiscoveryShort:`Discover`,riskDiscoveryKicker:`CRMP · Unknown risk discovery`,riskDiscoveryTitle:`Unknown risk discovery`,riskDiscoverySub:`Simulated Monitor 2.0 history + statistical / ML anomaly methods (isolation forest, CUSUM, Mahalanobis, LOF, subgroup, lead-lag, corr network) → candidate queue → MOCK analyse → human RO review (is this a real new risk?). Approve never auto-deploys.`,riskDiscoverySimBadge:`SIMULATED DATA · offline desk pipeline (localStorage)`,riskDiscoveryOpenExternal:`Open full CRMP discovery`,riskDiscoveryNotebookHtml:`Notebook (HTML)`,riskDiscoveryNotebookIpynb:`.ipynb`,riskDiscoveryNotebookColab:`Colab`,riskDiscoveryReset:`Reset sim`,riskDiscoveryStep1:`1 Scan simulated series`,riskDiscoveryStep2:`2 Select candidate`,riskDiscoveryStep3:`3 MOCK analyse`,riskDiscoveryStep4:`4 Human RO review`,riskDiscoveryPending:`Pending RO`,riskDiscoveryCandidates:`Candidates`,riskDiscoveryMonitoring:`In monitoring`,riskDiscoveryLatestScan:`Latest scan`,riskDiscoveryMonitorsTitle:`Simulated Monitor 2.0 spine`,riskDiscoveryMonitorsSub:`48×5m window with late-window spikes on LP / FEED / HEDGE / MRG so discovery always finds work.`,riskDiscoveryScan:`Run discovery now`,riskDiscoveryScanning:`Scanning…`,riskDiscoveryAnalyse:`Analyse selected (MOCK)`,riskDiscoveryAnalysing:`Analysing…`,riskDiscoveryCandidate:`Candidate`,riskDiscoveryReviewer:`Reviewer`,riskDiscoveryNote:`Question / reason`,riskDiscoveryApproveValidation:`Approve for validation`,riskDiscoveryAskMore:`Ask for more info`,riskDiscoveryDismiss:`Dismiss`,riskDiscoveryApproveMonitoring:`Approve for monitoring`,riskDiscoveryReviewHint:`Ask for more info may refresh the suggestion card; that response is never approval. A human owns every review decision.`,riskDiscoverySuggestionTitle:`MOCK suggestion card`,riskDiscoveryAssessment:`Assessment`,riskDiscoveryPriority:`Priority`,riskDiscoveryValidation:`Validation steps`,riskDiscoveryQueueTitle:`Candidate queue`,riskDiscoveryQueueEmpty:`No candidates in this filter — run discovery or switch filter.`,riskDiscoveryAuditTitle:`Audit trail`,paKicker:`价差告警 · Price alarm`,paTitle:`Price spread alarm`,paSub:`Ingest Quote API (sym / bid / ask / priceTime), take mid=(bid+ask)/2, compare to similar market mids, archive, classify without guessing, and alert when mid deviation or stale priceTime exceeds threshold.`,paSubShort:`Pull quotes → classify → match sources → % spread alarms. Stale priceTime is rejected.`,paIngestHintShort:`LAN URLs need Paste JSON / sample, or HTTP desk on the same network.`,paIngestShow:`Expand`,paIngestHide:`Collapse`,paActiveAlarms:`Active alarms`,paStaleTitle:`Stale priceTime — data not adopted`,paStaleBody:`Hourly feed priceTime did not change vs last accepted snapshot. Spreads were not updated. Click Pull again to retry (force accept), or dismiss this alert.`,paPullRetry:`Pull again (force)`,paDismiss:`Dismiss`,paTabMonitor:`Monitor`,paTabIngest:`Ingest`,paTabSources:`Peer sources`,paTabLogs:`Logs`,paTabAria:`Price alarm sections`,paMonitorStrip:`Last scan`,paMonitorGoIngest:`Pull / ingest`,paIngestTitle:`API ingest & archive`,paIngestHint:`LAN URLs (e.g. 192.168.x) cannot be proxied from Vercel HTTPS — paste JSON, use sample, or open the desk over HTTP on the same network.`,paApiUrl:`Quote API URL`,paPull:`Pull data`,paPulling:`Pulling…`,paPasteJson:`Paste JSON`,paLoadSample:`Load sample`,paApplyPaste:`Apply pasted JSON`,paGlobalThreshold:`Global spread threshold`,paLastAccepted:`Last accepted`,paSymbols:`symbols`,paComparing:`comparing sources…`,paSearchPh:`Filter symbol…`,paFilterAll:`All classes`,paAlarmsOnly:`Alarms / review only`,paRefreshSpreads:`Refresh vs sources`,paColSymbol:`Symbol`,paColBaseSymbol:`Bare symbol`,paColClass:`Asset class`,paColBidAsk:`Bid / Ask`,paColPriceTime:`Price time`,paColSource:`Quote source`,paColInternal:`API bid/ask width`,paColVsSource:`Mid vs market`,paColThr:`Threshold`,paColActions:`Actions`,paEmpty:`No symbols yet — pull API, paste JSON, or load sample.`,paNoSource:`No match`,paAlarmActive:`Spread alarm active`,paReview:`Review`,paArchiveTitle:`Archive (recent pulls)`,paArchiveEmpty:`No archived pulls yet.`,paAccepted:`accepted`,paRejected:`rejected`,paReviewTitle:`Review / reconfigure`,paNoGuess:`will not invent a class`,paPerSymbolThreshold:`Per-symbol threshold % (blank = global)`,paNotes:`Notes`,paSourceCatalog:`Quote sources (≥10, by popularity)`,paNoSourceCatalog:`No catalog — asset class unmatched.`,paResetSuggest:`Reset to suggested source`,paSaveReview:`Save`,paLarkTitle:`Lark · Yan private DM`,paLarkHint:`Over-threshold breaches push immediately to @Yan Haixiang private DM (symbol · spread · threshold · timestamp). Hourly cron still runs. Preview dry-run or send the full table now.`,paLarkDry:`Preview card (dry)`,paLarkSend:`Send to Yan now`,paLarkBusy:`Calling Lark…`,paCrawlAll:`Crawl all ServerUno`,paServerStats:`Servers`,paFilterAllServers:`All servers`,paColServer:`Server`,paScanAt:`Scan time`,paScanSymbols:`Symbols`,paScanNoPrice:`No price`,paScanNotUpdated:`Price not updated`,paScanServers:`Servers OK`,paScanHealth:`Server health`,paScanHealthy:`All healthy`,paScanUnhealthy:`{n} unhealthy`,paScanEmptyServer:`no rows`,paSourceHealthTitle:`Quote source health`,paSourceHealthSub:`Each ServerUno: health, last pull time, and latest upload priceTime.`,paSourceHealthStatus:`Health`,paSourcePullAt:`Pull time`,paSourceUploadAt:`Upload priceTime`,paSourceUploadHint:`Latest priceTime reported by this quote source (feed/upload clock)`,paSourceHealthy:`Healthy`,paCoverageTitle:`Peer quote sources by asset class`,paCoverageSub:`Crypto / equity / forex / commodity / index — default live peer feed, assigned sources, and full catalog.`,paCoverageRematch:`Rematch all sources`,paCoverageSummary:`Classified {matched}/{total} · unmatched {unmatched}`,paCoverageDefault:`Default peer`,paCoverageLive:`live`,paCoverageLiveOk:`live API`,paCoverageCatalogOnly:`catalog only`,paCoverageNoSymbols:`No symbols in this class yet`,paCoverageCatalog:`Catalog ({n})`,paCoverageUnmatched:`{n} symbols still unmatched — open Review or Rematch after classifier updates.`,paLogsTitle:`Scan & spread logs`,paLogsScan:`Scan logs`,paLogsSpread:`Spread logs`,paLogsExport:`Export JSON`,paLogsClear:`Clear tab`,paLogsScanEmpty:`No scan logs yet.`,paLogsSpreadEmpty:`No spread logs yet.`,paLogsSpreadRun:`Spread check`,paLogsBreaches:`breaches`,paLangSwitch:`Language`,paErrNoRows:`No quote rows parsed`,paCrawlDone:`Done: {ok}/{total} servers · {rows} rows`,paCrawlAllFailed:`All servers failed ({n}). Use same-network desk or paste JSON.`,paCrawlErrorLog:`Pull error log`,paCrawlPartialWarn:`{fail}/{total} servers failed — see log.`,paNoSourceMatched:`No quote source matched`,paPriceTimeMax:`priceTime max`,paSrcNoPublicApi:`No public API`,paSrcHours:`Hours`,paSrcClosed:`Closed`,paSrcWeekend:`Weekend/holiday`,paSrcFees:`Fees`,paSrcFreq:`Frequency`,aoTitle:`Alert optimize / General analysis`,aoSub:`Two entries: Alert optimize (three optional data slots + directions) or General analysis (free-form CSV/API + question). Both run live status → readback/charts → answer → data issues → assumptions → report/copy.`,aoModeLabel:`Analysis mode`,aoModeAlert:`Alert optimize`,aoModeGeneral:`General analysis`,aoAlertSlotsTitle:`Data sources (alert optimize)`,aoAlertSlotsSub:`Three slots — underlying data, alert logs, human labels (valid?). None is required alone; add at least one to continue. Each slot accepts CSV upload/paste or HTTPS API.`,aoSlotUnderlyingHint:`Underlying metrics / admin config fields / time series.`,aoSlotLogsHint:`Alert fire history (rule, severity, timestamps, values).`,aoSlotLabelsHint:`Human labels of whether each alert was valid (有效 / 误报).`,aoScopeTitle:`Scope & directions`,aoScopeSub:`Pick an alert name (optional) and one or more optimization directions, then analyze.`,aoAlertName:`Alert name (optional)`,aoAlertNameAny:`All alerts`,aoAlertNameEmpty:`No alert-name column detected yet — ingest data with rule/alert_name first, or leave as All.`,aoDirections:`Optimization directions (multi-select)`,aoDirectionsSub:`Unchecked → default path: optimize thresholds + cut false positives.`,aoDirectionsDefault:`default dirs`,aoNotes:`Extra notes (optional)`,aoNotesPh:`e.g. focus on Asia session; ignore weekend noise…`,aoNeedOneSlot:`Add at least one of: underlying data, alert logs, or human labels.`,aoLimitsHint:`No analysis quota: every row is eligible for the preprocess scan (min/max/P50/P90/P99). Only the RAM working set is reservoir-sampled for charts/LLM. Dataset count is unlimited. Large files stream; API proxy may window for serverless memory only.`,aoLimitFileBytes:`Could not read file “{name}” ({max}).`,aoLimitPasteChars:`Paste is large — preprocess agent will full-scan and keep a RAM working set.`,aoLimitGeneralDatasets:`Dataset count is unlimited.`,aoLimitSlotDatasets:`Slot dataset count is unlimited.`,aoLimitTotalRows:`Large row count is fine — preprocess agent full-scans then keeps a working set.`,aoPreprocessTitle:`Data preprocessing (agent)`,aoOptimizeTitle:`Optimization suggestions`,aoPreprocessHit:`{n} dataset(s) preprocessed (full-scan + working set)`,aoPreprocessSkip:`Full set fits in working memory — no downsample`,aoIngestTitle:`Data sources`,aoIngestSub:`CSV upload/paste and/or HTTPS API fetch (server proxy; public hosts only).`,aoCsvUpload:`Upload CSV`,aoCsvPaste:`Or paste CSV text`,aoCsvPasteNamePh:`pasted.csv`,aoCsvPastePh:`header1,header2,…
row1col1,row1col2,…`,aoCsvPasteAdd:`Add pasted CSV`,aoApiUrl:`API URL`,aoApiNamePh:`Dataset name`,aoApiHeaders:`Optional request headers (JSON)`,aoFetchApi:`Fetch API`,aoRemove:`Remove`,aoNoDatasets:`No datasets yet — upload a CSV or fetch an API.`,aoQuestionTitle:`What to analyze`,aoQuestionSub:`Describe the question or pattern you want explained.`,aoQuestionPh:`e.g. Which depth-alert thresholds look too sensitive vs the last 7 days of logs?`,aoAnalyze:`Analyze`,aoAnalyzing:`Analyzing…`,aoNeedData:`Add at least one CSV or API dataset before analyzing.`,aoLiveStatus:`Live analysis status`,aoReadbackTitle:`What I read`,aoNoCharts:`No plottable numeric/category columns found.`,aoAnswerTitle:`Answer`,aoIssuesTitle:`Data issues`,aoNoIssues:`None flagged.`,aoAssumptionsTitle:`Assumptions`,aoFollowUpTitle:`Continue the analysis`,aoFollowUpSub:`Ask follow-ups about thresholds, FP rate, a specific alert, gaps, or rollout. Uses the current report as context (LLM when connected; otherwise local rules).`,aoFollowUpEmpty:`No follow-ups yet — ask something about the conclusion above.`,aoFollowUpPh:`e.g. Why raise to P75? What if we only look at depth_gap_bps FPs?`,aoFollowUpSend:`Send follow-up`,aoFollowUpSending:`Thinking…`,aoFollowUpYou:`You`,aoFollowUpAssistant:`Assistant`,aoExportTitle:`Export`,aoExportIncludesFollowUp:`Full report includes the follow-up thread below the base conclusion.`,aoGenReport:`Generate full report`,aoCopy:`Copy output`,aoCopied:`Copied`,aoCopyFail:`Clipboard unavailable — download the report instead.`,aoApiNonJson:`Response was not JSON — stored as a single raw field.`,navReports:`Alerts & Reports`,navReportsShort:`Board`,reportsTitle:`Alerts & reports dashboard`,reportsSub:"Realtime RCA statistics plus past alerts and investigation reports from the desk archive and Lark bot. Call `review` / `dashboard` in Lark, or open this page anytime.",reportsRefresh:`Refresh`,reportsTotal:`Total`,reportsOpen:`Open`,reportsArchived:`Archived`,reportsAtRisk:`At risk`,reportsNoRisk:`No risk`,reportsRiskUnset:`Unset / unclear`,reportsSources:`Desk / Lark`,reportsLoadingLark:`loading Lark…`,reportsLarkUnavailable:`Lark API unavailable`,reportsBySeverity:`By severity`,reportsTimeline:`Activity (SGT days)`,reportsTimelineCaption:`Last up to 14 Singapore calendar days with updates.`,reportsTopSkills:`Top skills hit`,reportsFilterStatus:`Status`,reportsFilterSource:`Source`,reportsFilterSeverity:`Severity`,reportsFilterAll:`All`,reportsSourceDesk:`Desk`,reportsSourceLark:`Lark`,reportsSearch:`Search`,reportsSearchPh:`Title, skill, summary…`,reportsListTitle:`Past alerts & reports`,reportsDetailTitle:`Report detail`,reportsDetailEmpty:`Select a row to inspect facts, conclusion, and next steps.`,reportsCreated:`Created`,reportsUpdated:`Updated`,reportsFacts:`Facts / alert`,reportsConclusion:`Conclusion / summary`,reportsNextSteps:`Steps & preferred actions`,reportsSkills:`Skills`,reportsEmpty:`No alerts or reports yet — run Investigate or ask Lark to investigate, then refresh.`,reportsFootnote:`Desk RCAs persist in this browser. Lark incidents are an ops buffer (serverless /tmp) — export regularly. Full board: /#/reports`,navLark:`Lark Bot`,navLarkShort:`Lark`,larkSub:`Same 报价 AI排查助手 on Lark — CFD pricing alerts, text, images, tables; adaptive investigation; web desk stays live.`,larkStatusTitle:`Webhook status`,larkStatusWebhook:`Event endpoint`,larkStatusCreds:`Lark credentials`,larkSetupTitle:`Connect your Lark app`,larkCapabilitiesTitle:`What the bot does`,larkCap1:`Answers multi-asset market trend & CFD pricing condition questions.`,larkCap2:`Gently declines the safety negative list — trained for CFD pricing risk control.`,larkCap3:`Responds when @mentioned in groups; always replies in DMs.`,larkCap4:`Retrieves Skills + knowledge RAG (quote-ops CFD Broker Pricing KB) for investigation, reports, and archive.`,larkCap5:"Accumulates incidents/reports; `review` / `dashboard` opens the alerts & reports board (`/#/reports`).",larkCap6:`Pulls internal catalog + external market APIs to answer.`,larkCap7:`Guides investigation adaptively — steps change with each reply / new evidence.`,larkCap8:`Price alarm (价差告警): Quote API spread / stale priceTime → optimized card to @Yan Haixiang private DM only (hourly).`,larkSmokeTitle:`Local smoke (no Lark needed)`,larkSmokeSub:`Simulates bot turns via /api/lark/incidents — useful before wiring credentials.`,navCopilot:`Investigate`,llmFallbackRules:`LLM gateway unavailable — used local rules instead.`,llmNeedKey:`Open the permanent Vercel desk (quote-ai-troubleshooting-bot.vercel.app). OpenAI runs server-side — no browser API key.`,llmOpenAiHint:`OpenAI gpt-4o-mini via permanent Vercel /api/chat — no API key entry.`,llmConnected:`OpenAI connected`,llmConnecting:`Connecting…`,authTitle:`Sign in — CFD Pricing Risk Desk`,authSub:`Hytech email required. Demo accounts are seeded for this desk.`,authEmail:`Hytech email`,authPassword:`Password`,authShowPassword:`Show`,authHidePassword:`Hide`,authLogin:`Log in`,authLogout:`Log out`,menuOpen:`Menu`,menuClose:`Close`,menuAccount:`Account`,menuLanguage:`Language`,menuNav:`Navigation`,menuAbout:`About this desk`,authHytechOnly:`Use a Hytech email (@hytech.com / @hytechc.com / @hytechpro.com).`,authFailed:`Email or password incorrect. Check demo credentials in README.`,authDemoHint:`Demo: ops@hytech.com / OpsDemo2026! · admin@hytech.com / AdminDemo2026! (also risk.ops@ / analyst@ with RiskDemo2026!)`,adminOnlyWrite:`Read-only for your role. Only Admin can write Skills, RAG knowledge (memory), and related overrides. Ops/Analyst may still run Investigate.`,roleAdmin:`Admin`,roleOps:`Ops`,roleAnalyst:`Analyst`,skillsTitle:`Skills`,skillsSub:`Create, edit, disable, and archive L1/L2 investigation skills. Stored in this browser; localhost/API can replace the store later.`,skillsCreate:`Create skill`,skillsEdit:`Edit`,skillsSave:`Save skill`,skillsCancel:`Cancel`,skillsId:`Skill id`,skillsLevel:`Level`,skillsName:`Name`,skillsDescription:`Description`,skillsMatchHints:`Match hints / triggers`,skillsFilterAll:`All levels`,skillsShowArchived:`Show archived`,skillsDisabled:`disabled`,skillsArchived:`archived`,skillsCustom:`custom`,skillsEnable:`Enable`,skillsDisable:`Disable`,skillsCount:`{n} skills shown`,kbTitle:`Knowledge Base (RAG)`,kbSub:`Tree of knowledge nodes used by Investigate. Expand/collapse, select a node to edit, create children, reorder, or move.`,kbTree:`Knowledge tree`,kbEditor:`Node editor`,kbNewNode:`New node`,kbAddChild:`Add child`,kbAddSibling:`Add sibling`,kbMoveUp:`Move up`,kbMoveDown:`Move down`,kbMoveUnder:`Move under`,kbSelectNode:`Select a node in the tree.`,investigateTitle:`Investigate`,investigateSub:`Upload alert screenshot(s) and paste facts — relevant market events are auto-bound, and severity is recommended for you to confirm or edit. Every run feeds realtime stats.`,investigateScreenshots:`Alert screenshot(s)`,investigateUploadCta:`Tap to upload alert screenshot(s)`,investigateUploadSelected:`{n} selected · tap to change`,investigateRun:`Run investigation`,investigateAutoBoundLabel:`Market events (auto-bound)`,investigateAutoBoundHint:`You do not need to pick briefings. Matching Market Condition events are attached automatically when you run RCA.`,investigateAutoBoundPending:`Type facts or add a screenshot — matching events appear here.`,investigateAutoBoundThinking:`Auto-bound {n} market event(s)`,investigateAutoBoundNone:`No market events auto-bound for this input.`,investigateBoundEvents:`Bound market events`,investigateDataSources:`Data sources used (direct links)`,investigateDataSourcesHint:`Every row is a concrete API, venue page, or article URL from the bound market scan — open to verify.`,investigateDataSourcesNone:`No clickable citations on the bound briefings yet — open Market → Briefings after a scan.`,investigatePath:`Investigation path`,investigateRecommendations:`Recommendations (approval required)`,investigateSeverityHint:`Severity is recommended from your input after you run — then you can change it on the report.`,investigateSeverityRecommended:`Recommended severity`,investigateSeverityCanEdit:`Suggested from analysis — change if needed.`,investigateSeverityOverride:`Severity updated by operator`,investigateSkillsUsed:`Skills used`,investigateKbUsed:`Knowledge tree nodes used`,investigateThinking:`Thinking process`,investigateThinkingLive:`Thinking…`,investigateThinkMatch:`Matching market events…`,investigateThinkSkills:`Matching skills and knowledge…`,investigateThinkLlm:`Calling OpenAI for RCA…`,investigateThinkDone:`Analysis complete — assembling report…`,investigateTimeline:`Timeline`,investigateNextSteps:`Step-by-step next steps`,investigateFullReport:`Full report text`,investigateNoneMatched:`None matched — add clearer facts or maintain Skills / Knowledge Base.`,investigateArchiveNote:`Archive gates weekly optimisation only. Unarchived RCAs stay out of weekly opt inputs but still count on Alerts & Reports.`,investigateStatsNote:`Every triggered RCA is auto-counted on Alerts & Reports.`,investigateFollowUpHint:`Ask to understand more. The bot will say when it does not know. Internal admin info retrieval is Phase 2 — it will not invent admin DB answers.`,investigateArchivedBadge:`archived (weekly opt)`,investigateOpenBadge:`open`,statsWeeklyOpt:`Weekly opt inputs`,statsSkillHits:`Skill hit rates`,copilotTitle:`Investigate`,copilotSub:`Drop CFD pricing alert screenshots + known facts (and import market briefings). Get root-cause hypotheses, investigation paths, preferred actions, and follow-up optimizations.`,copilotTabIncident:`Incident`,copilotTabArchive:`RCA archive`,copilotTabSkills:`L1 / L2 skills`,copilotTabKnowledge:`Knowledge`,copilotTabSettings:`Settings`,copilotNewIncident:`New incident`,copilotIncidentTitle:`Title`,copilotScreenshot:`Alert screenshot`,copilotBriefingImport:`Import from market price-move briefings`,copilotNoBriefings:`No briefings in this browser yet — open Briefings tab or enable Stress demo.`,copilotBriefingArchived:`archived`,copilotImportBriefings:`Append selected briefings into facts`,copilotFacts:`Alert text / known context`,copilotFactsPh:`Paste alert OCR, contract, values, timestamps, actions already taken…`,copilotSeverity:`Severity`,copilotProvider:`Model provider`,copilotProviderRules:`Local rules (no LLM)`,copilotModel:`Model`,copilotAnalyze:`Analyze & save`,copilotAnalyzing:`Analyzing…`,copilotClear:`Clear`,copilotReport:`Analysis report`,copilotReportEmpty:`Run an analysis to see root cause, path, actions, and optimizations.`,copilotRecent:`Recent RCAs`,copilotArchiveRca:`Archive this RCA`,copilotCopy:`Copy report`,copilotFollowUp:`Follow-up chat`,copilotSendFollowUp:`Send follow-up`,copilotFollowUpNeedLlm:`Follow-up chat needs an LLM provider (not local rules).`,copilotNeedFacts:`Enter facts and/or select briefings first.`,copilotUntitled:`Untitled incident`,copilotArchiveTitle:`Archived RCA analyses`,copilotArchiveSub:`All attribution reports you archived. Unarchive restores them to Recent.`,copilotArchiveEmpty:`No archived RCAs yet.`,copilotOpen:`Open`,copilotL1Title:`L1 metric skills`,copilotL2Title:`L2 risk chains`,copilotSkillSearch:`Search skill id / name`,copilotEditSkill:`Edit skill`,copilotLinked:`Linked L1`,copilotCheck:`Investigate`,copilotAction:`Action`,copilotOpt:`Optimize`,copilotKbTitle:`Editable business knowledge (RAG)`,copilotKbSub:`You have edit rights in this browser. Entries are retrieved by keyword into every analysis; later you can upgrade to vector RAG.`,copilotKbItemTitle:`Knowledge title`,copilotKbBody:`Knowledge body`,copilotKbSave:`Save knowledge`,copilotKbEdit:`Edit`,copilotKbDelete:`Delete`,copilotKbDeleteConfirm:`Delete this knowledge entry?`,copilotSettingsTitle:`LLM & proxy settings`,copilotSettingsSub:`OpenAI is server-managed on the permanent Vercel host. Browser API keys are not used.`,copilotProxyBase:`Optional LLM proxy base (Vercel)`,copilotSettingsHint:`Use https://quote-ai-troubleshooting-bot.vercel.app — /api/chat holds OPENAI_API_KEY. No browser key entry.`,healthTitle:`Live source health — CFD pricing`,healthSub:`Composite of healthy pricing feeds. Live anchors: Binance / OKX / Yahoo (equities·FX·commodities). LP / PE / MT path health uses desk probes when direct public feeds are unavailable.`,healthSubShort:`Composite of healthy feeds. Anchors: Binance · OKX · Yahoo multi-asset.`,jumpChart:`Chart`,jumpSources:`Sources`,livePolling:`Live polling`,paused:`Paused`,refreshNow:`Refresh now`,pause:`Pause`,resume:`Resume`,stressOn:`Stress demo ON`,stressOff:`Stress demo`,feedError:`Feed error`,composite:`Composite`,spotXau:`Spot XAU`,move5m:`5m move`,healthAvg:`Health avg`,alertsLive:`Alerts / live`,lastTick:`Last tick (SGT)`,triggerEvaluator:`Trigger evaluator`,anchors:`Anchors`,colSource:`Source`,colKind:`Kind`,colPrice:`Price`,colDev:`Dev (bps)`,colHealth:`Health`,colScore:`Score`,colMode:`Mode`,colLatency:`Latency`,kindExchange:`Exchange`,kindExchangeIndex:`Exchange index`,kindLp:`Liquidity provider`,kindComposite:`Composite index`,healthHealthy:`healthy`,healthWatch:`watch`,healthAlert:`alert`,healthStale:`stale`,healthOffline:`offline`,modeLive:`live`,modeDerived:`derived`,modeOffline:`offline`,rulesTitle:`Trigger rules`,rulesSub:`Defined for CFD Broker Pricing across LPs and venues. Briefings fire only when multi-source or composite-shock conditions clear — not on a single noisy feed.`,tunableTitle:`Tunable thresholds`,tunableSub:`Changes apply to the live evaluator in this browser session.`,watchDev:`Watch deviation (bps)`,alertDev:`Alert deviation (bps)`,minAlertSources:`Min alert sources`,minExchangeWatch:`Min exchange watch`,minLpWatch:`Min LP watch`,compositeMove:`Composite 5m move (bps)`,staleAfter:`Stale after (ms)`,cooldown:`Cooldown (ms)`,pollInterval:`Poll interval (ms)`,ruleWatchTitle:`Per-source watch`,ruleWatchDetail:`A source enters Watch when its mid vs the healthy composite median exceeds 8 bps (0.08%).`,ruleAlertTitle:`Per-source alert`,ruleAlertDetail:`A source enters Alert when deviation exceeds 15 bps (0.15%). Alert sources drive briefing eligibility.`,ruleMultiTitle:`Multi-source alert trigger`,ruleMultiDetail:`Fire a briefing when ≥3 sources are simultaneously in Alert — reduces single-venue noise.`,ruleCrossTitle:`Cross-tier watch trigger`,ruleCrossDetail:`Or fire when ≥2 exchange venues AND ≥1 LP are in Watch or worse — captures exchange/LP dislocation.`,ruleShockTitle:`Composite shock`,ruleShockDetail:`Or fire when the composite median itself moves ≥35 bps (0.35%) over 5 minutes.`,ruleStaleTitle:`Stale / offline`,ruleStaleDetail:`Quotes older than 45s are Stale; failed pulls are Offline. They lower health score but do not alone fire briefings.`,ruleCooldownTitle:`Cooldown`,ruleCooldownDetail:`After a briefing, wait 10 minutes before the next auto-briefing unless severity escalates to Critical.`,archiveTitle:`Active briefings`,archiveSub:`Cards start folded — tap to expand. Tag: red / yellow / green. Tap Archive to move a briefing to the Archive page (saved in this browser).`,archiveEmpty:`No active briefings. Enable Stress demo on Health, or all items were archived.`,archiveAction:`Archive`,archiveActionDone:`Archived — moved to Archive page`,archivedCount:`{n} archived — open the Archive tab to review`,vaultTitle:`Archived briefings`,vaultSub:`Every briefing you archived. Expand to re-read causes / observations. Unarchive restores it to the active Briefings list.`,vaultEmpty:`No archived briefings yet. Archive a card from the Briefings tab.`,unarchiveAction:`Unarchive`,archivedAtLabel:`Archived`,sevLegendTitle:`Urgency legend`,sev_red:`RED`,sev_yellow:`YELLOW`,sev_green:`GREEN`,sevHint_red:`Extreme impact on our exchange — handle immediately (index/mark/liq risk).`,sevHint_yellow:`Elevated dislocation — investigate and prepare safeguards.`,sevHint_green:`Common catalyst — no special risk points; monitor only.`,trigger:`Trigger`,breached:`Breached`,whyTitle:`Why prices moved`,causesTitle:`Price-move causes (news / macro)`,causesSub:`Root drivers only: news articles, macro indicators (DXY, yields), policy. Not venue bps or basis.`,observationsTitle:`Price-move observations`,observationsSub:`What the monitor saw in prices and venues (bps, basis, lag). Observations are not causes.`,impactTitle:`Impact on CFD pricing (≤3 dense points)`,actionsTitle:`Next steps / safeguards (≤3 dense points)`,impactSub:`Exactly three bullets — risks packed, not dropped.`,actionsSub:`Exactly three bullets — verify, risk, restore.`,consultedTitle:`Sources consulted`,citationsTitle:`Verify sources (clickable)`,citationsSub:`Every row is a concrete API endpoint, instrument/history page, or single news article URL — not a homepage. Tap any link to verify.`,citationCat_price_api:`Price API`,citationCat_venue:`Venue`,citationCat_macro:`Macro / futures`,citationCat_news:`News article`,citationCat_positioning:`Event map`,openLink:`Open`,citationCount:`{n} verifiable source URLs`,expandBriefing:`Tap to expand details + all source links`,collapseBriefing:`Tap to collapse`,chartTitle:`Realtime composite vs spot`,chartSub:`Live ticks update every poll. Vertical markers = briefing times (SGT); tap a mark for tooltip (title, trigger, breached sources).`,chartSubShort:`Live ticks. Tap briefing marks for tooltip.`,chartEmpty:`Collecting ticks… chart appears after two samples.`,chartBriefingMark:`Briefing mark`,chartLive:`Live`,chartNoMarks:`No briefing markers in the current window yet — trigger Stress demo or wait for a multi-source fire.`,infoSourcesTitle:`All info sources & health checks`,infoSourcesSub:`Lean desk set: CORS-readable JSON APIs (Binance / OKX / Yahoo charts / Fed JSON), venue pages, and curated macro/news. HTML that blocks CORS but is still openable counts as healthy (opaque reachability).`,infoSourcesSubShort:`JSON APIs + venues + Fed + curated Kitco. Opaque-reachable HTML = healthy.`,probing:`Probing…`,probeNow:`Probe all now`,infoTotal:`Sources`,infoCheckMethod:`Check`,infoCheckedAt:`Checked`,infoMonitorCheck:`Monitor health`,checkJson:`JSON + CORS`,checkHttp:`HTTP GET`,checkOpaque:`Opaque reachability`,infoKind_monitor:`Monitor venue health (index inputs)`,infoKind_monitorSub:`Live vs derived pricing feeds used for the composite — deviation, score, mode.`,infoKind_price:`Price APIs`,infoKind_priceSub:`Ticker / funding / spot / COMEX chart JSON endpoints used for marks and basis.`,infoKind_venue:`Venue instrument pages`,infoKind_venueSub:`Exact crypto / FX / futures instrument pages for human verification.`,infoKind_macro:`Macro / futures`,infoKind_macroSub:`DXY & US10Y Yahoo chart JSON for rates & dollar context (no duplicate HTML history pages).`,infoKind_policy:`Policy`,infoKind_policySub:`Fed press JSON index + FOMC statement HTML.`,infoKind_news:`News articles`,infoKind_newsSub:`Curated Kitco metals hub + key opinion articles used by the hourly scan.`,probe_ok:`ok`,probe_degraded:`degraded`,probe_down:`down`,probe_checking:`checking`,footer:`Public permanent desk for CFD Broker Pricing risk ops. Live anchors: Binance / OKX crypto majors + Yahoo Finance equities, FX, and commodity futures. Derived mirrors may apply when browser CORS or geo blocks prevent direct pulls.`,footerShort:`Live anchors: Binance · OKX · Yahoo Finance. Other feeds may use derived mirrors.`,noTrigger:`No trigger`,waitingEval:`Waiting for first evaluation…`,more:`More`,less:`Less`,subtitleShort:`CFD Pricing Risk Desk — multi-asset market, skills, RAG, investigate, stats.`},Yn={brand:`报价 AI排查助手`,title:`CFD 定價風控台`,subtitle:`CFD Broker Pricing 定價風控作業：跨資產行情監控、LP→PE→MT Skills、知識庫 RAG、告警截圖 RCA 與即時排查統計。`,navMarket:`行情條件`,navMarketShort:`行情`,navHourly:`小時掃報`,navHealth:`健康度`,navRules:`規則`,navBriefings:`簡報`,navArchive:`歸檔`,multiAssetKicker:`CFD 定價 · 即時行情板`,multiAssetTitle:`跨資產行情板`,multiAssetSub:`CFD 定價風控用的加密／股指／外匯／商品主要指數。來源：Binance·OKX（加密）；Yahoo／Stooq／Frankfurter（股指·外匯·商品）。`,multiAssetAsOf:`更新於 {time}（SGT）`,multiAssetRefresh:`重新整理`,multiAssetMovers:`波動亮點`,hourlyTitle:`小時行情掃報`,hourlySub:`每個新加坡整點自動掃描。TL;DR ≤4 行：即時報價、走勢、重大事件（如有）、可選關注——不截斷粘貼機會段全文。機會／風險各最多 4 條、每條約 ≤3 行完整高資訊句子（不半截截斷）；無要點時明示，不編造。`,hourlyScanNow:`立即掃描`,hourlyScanning:`掃描中…`,hourlyEmpty:`尚無小時報告 — 請點「立即掃描」。`,hourlyReportKicker:`EN + 繁中 · 按緊急度排序`,hourlyReportTitle:`小時報告`,hourlyBilingualNote:`在頂部切換 EN／繁中，可閱讀同一組排序要點的另一語言。`,hourlySentiment:`🌡️ 情緒`,hourlySentimentHow:`此分數如何定義`,hourlyKlineTitle:`📈 K 線`,hourlyKlineSub:`{symbol} · {interval} · 最近 {n} 根（OKX）`,hourlyKlineEmpty:`本小時無 K 線 — 蠟燭數據源不可達。`,hourlyKlineInterval:`K 線週期`,hourlyKlineLoading:`載入中…`,hourlyTldr:`📋 TL;DR`,hourlyOpportunity:`✨ 機會`,hourlyRisk:`⚠️ 風險`,hourlyVexTitle:`📊 CFD 定價指標`,hourlyViewSources:`數據來源（{n}）`,hourlyAllSources:`全部來源（{n}）`,hourlySourcesTitle:`數據來源`,hourlySourcesSub:`涵蓋主要新聞、KOL 社群、LP／場所公告、API 與報價（CFD 定價：加密／股指／外匯／商品）。每列顯示健康狀態與上次刷新（SGT）。點擊開啟。`,hourlySourcesPointSub:`僅顯示此要點關聯的 {n} 個來源。點擊列開啟原文。完整目錄請用「全部來源」。`,hourlyNoSources:`本報告未附來源。`,hourlyLastRefreshed:`上次刷新：{time}`,hourlyHealthOk:`正常`,hourlyHealthDegraded:`降級`,hourlyHealthDown:`中斷`,hourlyHealthUnchecked:`未檢查`,hourlyKind_news:`新聞`,hourlyKind_social:`KOL／社群`,hourlyKind_exchange:`交易所`,hourlyKind_announcement:`公告`,hourlyKind_api:`API`,hourlyKind_price:`報價`,hourlyKind_macro:`宏觀`,hourlyKind_indicator:`指標`,hourlyClose:`關閉`,hourlyHistory:`更早時段`,navSkills:`Skills`,navSkillsShort:`Skills`,navKnowledge:`知識庫`,navKnowledgeShort:`知識`,navInvestigate:`排查`,navInvestigateShort:`排查`,navAlertOptimize:`告警優化`,navAlertOptimizeShort:`優化`,navPriceAlarm:`价差告警`,navPriceAlarmShort:`价差`,navLpQuality:`LP 質量自動評估`,navLpQualityShort:`LP評估`,lpQualityKicker:`LP Scanner · Vantage CFD`,lpQualityTitle:`LP 質量自動評估`,lpQualitySub:`按產品或 LP 名稱掃描、對 Vantage 在用與候選 LP 排序，並跑分步流動性質量研究 — 與 lp-scanner.vercel.app 同一套工具。`,lpQualityOpenExternal:`打開完整 LP Scanner`,navRiskDiscovery:`未知風險發現`,navRiskDiscoveryShort:`發現`,riskDiscoveryKicker:`CRMP · 未知風險發現`,riskDiscoveryTitle:`未知風險發現`,riskDiscoverySub:`模擬 Monitor 2.0 歷史序列 + 統計／ML 異常方法（孤立森林、CUSUM、Mahalanobis、LOF、子群切片、領先—滯後、相關網路）→ 候選隊列 → MOCK 分析 → 人工 RO 複核是否構成新風險。核准不會自動部署。`,riskDiscoverySimBadge:`模擬數據 · 離線桌面鏈路（localStorage）`,riskDiscoveryOpenExternal:`打開完整 CRMP Discovery`,riskDiscoveryNotebookHtml:`Notebook（HTML）`,riskDiscoveryNotebookIpynb:`.ipynb`,riskDiscoveryNotebookColab:`Colab`,riskDiscoveryReset:`重置模擬`,riskDiscoveryStep1:`1 掃描模擬序列`,riskDiscoveryStep2:`2 選擇候選`,riskDiscoveryStep3:`3 MOCK 分析`,riskDiscoveryStep4:`4 人工 RO 複核`,riskDiscoveryPending:`待 RO`,riskDiscoveryCandidates:`候選數`,riskDiscoveryMonitoring:`已進監控`,riskDiscoveryLatestScan:`最近掃描`,riskDiscoveryMonitorsTitle:`模擬 Monitor 2.0 脊柱`,riskDiscoveryMonitorsSub:`48×5 分鐘窗；LP／FEED／HEDGE／MRG 末段注入尖刺，確保探索一定有結果。`,riskDiscoveryScan:`立即執行探索`,riskDiscoveryScanning:`掃描中…`,riskDiscoveryAnalyse:`分析所選（MOCK）`,riskDiscoveryAnalysing:`分析中…`,riskDiscoveryCandidate:`候選`,riskDiscoveryReviewer:`審查人`,riskDiscoveryNote:`問題／理由`,riskDiscoveryApproveValidation:`核准進入驗證`,riskDiscoveryAskMore:`要求更多資訊`,riskDiscoveryDismiss:`駁回`,riskDiscoveryApproveMonitoring:`核准納入監控`,riskDiscoveryReviewHint:`要求更多資訊可能刷新建議卡；該回覆絕不視為核准。每次審查決策皆由人類負責。`,riskDiscoverySuggestionTitle:`MOCK 建議卡`,riskDiscoveryAssessment:`評估`,riskDiscoveryPriority:`優先級`,riskDiscoveryValidation:`驗證步驟`,riskDiscoveryQueueTitle:`候選隊列`,riskDiscoveryQueueEmpty:`此篩選無候選 — 請執行探索或切換篩選。`,riskDiscoveryAuditTitle:`審計軌跡`,paKicker:`价差告警 · Price alarm`,paTitle:`价差告警`,paSub:`接入 Quote API（sym / bid / ask / priceTime）；取中间价 mid=(bid+ask)/2 再与市场相似中间价比较；存檔、分類（無匹配不亂配）、≥10 熱門報價源；閾值預設 5%；priceTime 未變則拒收。`,paSubShort:`拉取 → mid=(bid+ask)/2 → 对比市场中间价 → 超阈告警；priceTime 未更新则拒收。`,paIngestHintShort:`內網地址請貼 JSON／樣例，或同網段用 HTTP 打開桌面再拉取。`,paIngestShow:`展開`,paIngestHide:`收起`,paActiveAlarms:`進行中告警`,paStaleTitle:`priceTime 未更新 — 未採納本次數據`,paStaleBody:`相對上次已採納快照，priceTime 沒有變化。價差未更新。請再點「拉取」強制重試，或點掉本告警。`,paPullRetry:`再次拉取（強制採納）`,paDismiss:`點掉`,paTabMonitor:`監控`,paTabIngest:`拉取`,paTabSources:`友商源`,paTabLogs:`日誌`,paTabAria:`價差告警分頁`,paMonitorStrip:`最近掃描`,paMonitorGoIngest:`去拉取`,paIngestTitle:`API 接入與存檔`,paIngestHint:`內網地址（如 192.168.x）無法經 Vercel HTTPS 代理 — 請貼 JSON、載入樣例，或在同網段用 HTTP 打開桌面再拉取。`,paApiUrl:`Quote API 連結`,paPull:`拉取數據`,paPulling:`拉取中…`,paPasteJson:`貼上 JSON`,paLoadSample:`載入樣例`,paApplyPaste:`套用貼上內容`,paGlobalThreshold:`全局價差閾值`,paLastAccepted:`上次採納`,paSymbols:`個商品`,paComparing:`對比報價源中…`,paSearchPh:`篩選 symbol…`,paFilterAll:`全部類別`,paAlarmsOnly:`僅告警／待審核`,paRefreshSpreads:`刷新 vs 報價源`,paColSymbol:`Symbol`,paColBaseSymbol:`無後綴商品`,paColClass:`資產類別`,paColBidAsk:`Bid / Ask`,paColPriceTime:`Price time`,paColSource:`報價源`,paColInternal:`API 買賣寬度`,paColVsSource:`中间价 vs 市场`,paColThr:`閾值`,paColActions:`操作`,paEmpty:`尚無商品 — 請拉取 API、貼 JSON 或載入樣例。`,paNoSource:`沒有匹配`,paAlarmActive:`價差告警中`,paReview:`Review`,paArchiveTitle:`存檔（近期拉取）`,paArchiveEmpty:`尚無存檔。`,paAccepted:`已採納`,paRejected:`已拒收`,paReviewTitle:`審核／重新配置`,paNoGuess:`不會亂配類別`,paPerSymbolThreshold:`單商品閾值 %（空白＝用全局）`,paNotes:`備註`,paSourceCatalog:`報價源目錄（≥10，按熱門）`,paNoSourceCatalog:`無目錄 — 資產類別未匹配。`,paResetSuggest:`重置為建議報價源`,paSaveReview:`保存`,paLarkTitle:`Lark · 僅 Yan 私聊`,paLarkHint:`超過價差閾值時立即推送 @Yan Haixiang 私聊（商品 · 價差 · 閾值 · 時間戳）。每小時 cron 仍會巡檢。可預覽 dry-run 或以當前表整表發送。`,paLarkDry:`預覽卡片（dry）`,paLarkSend:`立即推給 Yan`,paLarkBusy:`呼叫 Lark…`,paCrawlAll:`爬取全部 ServerUno`,paServerStats:`伺服器`,paFilterAllServers:`全部 Server`,paColServer:`Server`,paScanAt:`掃描時間`,paScanSymbols:`商品數`,paScanNoPrice:`無價格`,paScanNotUpdated:`價格未更新`,paScanServers:`Servers OK`,paScanHealth:`Server 健康`,paScanHealthy:`全部健康`,paScanUnhealthy:`{n} 台不健康`,paScanEmptyServer:`無報價行`,paSourceHealthTitle:`報價數據源健康`,paSourceHealthSub:`每個 ServerUno：健康狀態、最近拉取時間、最新上傳 priceTime。`,paSourceHealthStatus:`健康`,paSourcePullAt:`拉取時間`,paSourceUploadAt:`上傳 priceTime`,paSourceUploadHint:`該報價源回報的最新 priceTime（上傳／源端時鐘）`,paSourceHealthy:`健康`,paCoverageTitle:`友商報價源（按資產類別）`,paCoverageSub:`加密 / 股票 / 外匯 / 大宗商品 / 指數 — 預設即時對照源、已分配來源與完整目錄。`,paCoverageRematch:`重新匹配全部來源`,paCoverageSummary:`已分類 {matched}/{total} · 未匹配 {unmatched}`,paCoverageDefault:`預設友商源`,paCoverageLive:`即時`,paCoverageLiveOk:`可拉即時價`,paCoverageCatalogOnly:`僅目錄`,paCoverageNoSymbols:`此類暫無商品`,paCoverageCatalog:`目錄（{n}）`,paCoverageUnmatched:`仍有 {n} 個未匹配 — 可點「重新匹配」或單個 Review。`,paLogsTitle:`掃描與價差日誌`,paLogsScan:`掃描日誌`,paLogsSpread:`價差日誌`,paLogsExport:`導出 JSON`,paLogsClear:`清空本頁`,paLogsScanEmpty:`尚無掃描日誌。`,paLogsSpreadEmpty:`尚無價差日誌。`,paLogsSpreadRun:`價差檢查`,paLogsBreaches:`超閾`,paLangSwitch:`語言`,paErrNoRows:`沒有解析到報價列`,paCrawlDone:`完成：{ok}/{total} 台 · {rows} 行`,paCrawlAllFailed:`全部 Server 拉取失敗（{n} 台）。請確認同網段或改用貼 JSON。`,paCrawlErrorLog:`拉取錯誤日誌`,paCrawlPartialWarn:`{fail}/{total} 台 Server 拉取失敗 — 見日誌。`,paNoSourceMatched:`沒有匹配報價源`,paPriceTimeMax:`priceTime max`,paSrcNoPublicApi:`無公開 API`,paSrcHours:`時段`,paSrcClosed:`休盤`,paSrcWeekend:`週末/假期`,paSrcFees:`收費`,paSrcFreq:`頻率`,aoTitle:`告警優化／通用分析`,aoSub:`兩個入口：告警優化（三槽數據源 + 優化方向）或通用分析（自由 CSV／API + 問題）。均走即時狀態 → 讀到什麼／圖表 → 答案 → 數據問題 → 假設 → 報告／複製。`,aoModeLabel:`分析模式`,aoModeAlert:`告警優化`,aoModeGeneral:`通用分析`,aoAlertSlotsTitle:`數據來源（告警優化）`,aoAlertSlotsSub:`三個槽位：底層數據、告警日誌、人工標註（是否有效）。單項非必須，但至少有一項數據才可繼續。每槽支援 CSV 上傳／貼上或 HTTPS API。`,aoSlotUnderlyingHint:`底層指標／後管配置字段／時序。`,aoSlotLogsHint:`告警觸發歷史（規則、嚴重度、時間、數值）。`,aoSlotLabelsHint:`人工標註該告警是否有效（有效／誤報）。`,aoScopeTitle:`範圍與優化方向`,aoScopeSub:`可選告警名稱，並多選優化方向，然後點分析。`,aoAlertName:`告警名稱（選填）`,aoAlertNameAny:`全部告警`,aoAlertNameEmpty:`尚未偵測到告警名列 — 請先摄入含 rule／alert_name 的數據，或維持「全部告警」。`,aoDirections:`候選優化方向（可多選）`,aoDirectionsSub:`未勾選時預設走：優化閾值 + 降低誤報。`,aoDirectionsDefault:`預設方向`,aoNotes:`補充說明（選填）`,aoNotesPh:`例如：聚焦亞洲時段；忽略週末噪音…`,aoNeedOneSlot:`請至少加入一項：底層數據、告警日誌或人工標註。`,aoLimitsHint:`無分析配額：每一行都可進入預處理掃描（min/max/P50/P90/P99）；僅 RAM 工作集做水庫抽樣供圖表／LLM。數據集數量不限。大文件走流式；API 代理窗口僅因 serverless 記憶體。`,aoLimitFileBytes:`無法讀取文件「{name}」（{max}）。`,aoLimitPasteChars:`貼上內容很大 — 預處理 Agent 會全量掃描並保留 RAM 工作集。`,aoLimitGeneralDatasets:`數據集數量不限。`,aoLimitSlotDatasets:`槽位數據集數量不限。`,aoLimitTotalRows:`行數再大也可分析 — 預處理 Agent 全量掃描後保留工作集。`,aoPreprocessTitle:`數據預處理（Agent）`,aoOptimizeTitle:`優化建議`,aoPreprocessHit:`已對 {n} 個數據集做預處理（全量掃描 + 工作集）`,aoPreprocessSkip:`全集可放入工作記憶體 — 無需降採樣`,aoIngestTitle:`數據來源`,aoIngestSub:`支援 CSV 上傳／貼上與 HTTPS API（經伺服器代理；僅公開主機）。`,aoCsvUpload:`上傳 CSV`,aoCsvPaste:`或貼上 CSV 文字`,aoCsvPasteNamePh:`pasted.csv`,aoCsvPastePh:`欄1,欄2,…
列1欄1,列1欄2,…`,aoCsvPasteAdd:`加入貼上的 CSV`,aoApiUrl:`API 網址`,aoApiNamePh:`數據集名稱`,aoApiHeaders:`可選請求頭（JSON）`,aoFetchApi:`拉取 API`,aoRemove:`移除`,aoNoDatasets:`尚未加入數據集 — 請上傳 CSV 或拉取 API。`,aoQuestionTitle:`想分析什麼`,aoQuestionSub:`描述想解釋的問題或模式。`,aoQuestionPh:`例如：過去 7 天深度告警閾值是否過敏？哪些字段與後管配置不一致？`,aoAnalyze:`分析`,aoAnalyzing:`分析中…`,aoNeedData:`請先加入至少一個 CSV 或 API 數據集。`,aoLiveStatus:`即時分析狀態`,aoReadbackTitle:`我讀到了什麼`,aoNoCharts:`未找到可繪製的數值／類別列。`,aoAnswerTitle:`分析結論`,aoIssuesTitle:`數據問題`,aoNoIssues:`未標註問題。`,aoAssumptionsTitle:`假設`,aoFollowUpTitle:`继续交互分析`,aoFollowUpSub:`可就阈值、误报率、某一告警、数据缺口或落地步骤继续追问。以当前报告为上下文（已接 LLM 时走模型；否则本地规则）。`,aoFollowUpEmpty:`尚无追问 — 针对上方结论提问即可。`,aoFollowUpPh:`例如：为什么上调到 P75？只看 depth_gap_bps 误报会怎样？`,aoFollowUpSend:`发送追问`,aoFollowUpSending:`思考中…`,aoFollowUpYou:`你`,aoFollowUpAssistant:`助手`,aoExportTitle:`匯出`,aoExportIncludesFollowUp:`完整报告会在结论后附上追问对话。`,aoGenReport:`一鍵生成完整報告`,aoCopy:`一鍵複製產出`,aoCopied:`已複製`,aoCopyFail:`無法寫入剪貼簿 — 請改下載報告。`,aoApiNonJson:`回應不是 JSON — 已存成單一 raw 字段。`,navReports:`告警與報告`,navReportsShort:`報告`,reportsTitle:`告警與報告看板`,reportsSub:"即時 RCA 統計，加上桌面歸檔與 Lark 機器人累積的歷史告警／排查報告。在 Lark 輸入 `review`／`dashboard`，或隨時打開本頁。",reportsRefresh:`重新整理`,reportsTotal:`合計`,reportsOpen:`進行中`,reportsArchived:`已歸檔`,reportsAtRisk:`有風險`,reportsNoRisk:`無風險`,reportsRiskUnset:`未判定／不明確`,reportsSources:`桌面 / Lark`,reportsLoadingLark:`載入 Lark…`,reportsLarkUnavailable:`Lark API 不可用`,reportsBySeverity:`依嚴重度`,reportsTimeline:`活動（SGT 日）`,reportsTimelineCaption:`最近最多 14 個新加坡日曆日有更新的紀錄。`,reportsTopSkills:`Skills 命中排行`,reportsFilterStatus:`狀態`,reportsFilterSource:`來源`,reportsFilterSeverity:`嚴重度`,reportsFilterAll:`全部`,reportsSourceDesk:`桌面`,reportsSourceLark:`Lark`,reportsSearch:`搜尋`,reportsSearchPh:`標題、Skill、摘要…`,reportsListTitle:`歷史告警與報告`,reportsDetailTitle:`報告詳情`,reportsDetailEmpty:`點選一筆以查看事實、結論與下一步。`,reportsCreated:`建立`,reportsUpdated:`更新`,reportsFacts:`事實／告警`,reportsConclusion:`結論／摘要`,reportsNextSteps:`步驟與 Preferred Action`,reportsSkills:`Skills`,reportsEmpty:`尚無告警或報告 — 先在 Investigate 或 Lark 排查，再重新整理。`,reportsFootnote:`桌面 RCA 保存在本瀏覽器。Lark 事故為 ops 緩衝（serverless /tmp）— 請定期匯出。完整看板：/#/reports`,navLark:`Lark 機器人`,navLarkShort:`Lark`,larkSub:`同一套 报价 AI排查助手 的 Lark 版——CFD 定價告警／文字／圖片／表格；自適應排查；網頁版照常可用。`,larkStatusTitle:`Webhook 狀態`,larkStatusWebhook:`事件端點`,larkStatusCreds:`Lark 憑證`,larkSetupTitle:`連接你的 Lark 應用`,larkCapabilitiesTitle:`機器人能力`,larkCap1:`回答跨資產市況與 CFD 定價條件問題。`,larkCap2:`僅對安全負面清單客氣拒絕——專為 CFD 定價風控訓練。`,larkCap3:`群聊 @ 時回覆；私聊直接回覆。`,larkCap4:`從 Skills／知識庫 RAG（quote-ops CFD Broker Pricing 庫）做排查、報告與歸檔。`,larkCap5:"累積事故與報告；`review`／`dashboard` 打開告警與報告看板（`/#/reports`）。",larkCap6:`結合內部目錄與外部行情 API 作答。`,larkCap7:`引導排查並依每步回覆／新證據調整建議，而非機械貼清單。`,larkCap8:`价差告警：Quote API 價差超閾／priceTime 未更新 → 優化卡片僅推 @Yan Haixiang 私聊（每小時）。`,larkSmokeTitle:`本地冒煙（無需 Lark）`,larkSmokeSub:`透過 /api/lark/incidents 模擬對話——接憑證前可先驗證邏輯。`,navCopilot:`排查`,llmFallbackRules:`LLM 閘道不可用 — 已改用本地規則。`,llmNeedKey:`請打開永久 Vercel 工作台（quote-ai-troubleshooting-bot.vercel.app）。OpenAI 在服務端運行 — 無需在瀏覽器輸入 API Key。`,llmOpenAiHint:`OpenAI gpt-4o-mini 經永久 Vercel /api/chat — 無需輸入 API Key。`,llmConnected:`OpenAI 已連線`,llmConnecting:`連線中…`,authTitle:`登入 — CFD 定價風控台`,authSub:`需使用 Hytech 郵箱。本工作台已預置示範帳號。`,authEmail:`Hytech 郵箱`,authPassword:`密碼`,authShowPassword:`顯示`,authHidePassword:`隱藏`,authLogin:`登入`,authLogout:`登出`,menuOpen:`選單`,menuClose:`關閉`,menuAccount:`帳戶`,menuLanguage:`語言`,menuNav:`導航`,menuAbout:`關於本工具`,authHytechOnly:`請使用 Hytech 郵箱（@hytech.com / @hytechc.com / @hytechpro.com）。`,authFailed:`郵箱或密碼錯誤。請查看 README 示範帳密。`,authDemoHint:`示範：ops@hytech.com / OpsDemo2026! · admin@hytech.com / AdminDemo2026!（另有 risk.ops@ / analyst@ 密碼 RiskDemo2026!）`,adminOnlyWrite:`你的角色為唯讀。僅 Admin 可寫入 Skills、RAG 知識庫（記憶）與相關覆寫。Ops／Analyst 仍可執行 Investigate。`,roleAdmin:`Admin`,roleOps:`Ops`,roleAnalyst:`Analyst`,skillsTitle:`Skills`,skillsSub:`建立、編輯、停用與歸檔 L1/L2 排查技能。保存在本瀏覽器；之後可由 localhost/API 取代。`,skillsCreate:`新建 Skill`,skillsEdit:`編輯`,skillsSave:`保存 Skill`,skillsCancel:`取消`,skillsId:`Skill 編號`,skillsLevel:`層級`,skillsName:`名稱`,skillsDescription:`描述`,skillsMatchHints:`匹配提示 / 觸發`,skillsFilterAll:`全部層級`,skillsShowArchived:`顯示已歸檔`,skillsDisabled:`已停用`,skillsArchived:`已歸檔`,skillsCustom:`自訂`,skillsEnable:`啟用`,skillsDisable:`停用`,skillsCount:`顯示 {n} 個 Skill`,kbTitle:`知識庫（RAG）`,kbSub:`供排查使用的知識樹。可展開/收合，選節點編輯，新增子節點、重排或移動。`,kbTree:`知識樹`,kbEditor:`節點編輯`,kbNewNode:`新節點`,kbAddChild:`新增子節點`,kbAddSibling:`新增同層`,kbMoveUp:`上移`,kbMoveDown:`下移`,kbMoveUnder:`移動到…`,kbSelectNode:`請在樹中選擇節點。`,investigateTitle:`排查`,investigateSub:`上傳告警截圖並貼上事實即可 — 系統會自動綁定相關行情事件，並依輸入建議嚴重度（可再修改）。每次觸發計入即時統計。`,investigateScreenshots:`告警截圖（可多張）`,investigateUploadCta:`點擊上傳告警截圖`,investigateUploadSelected:`已選 {n} 張 · 點擊更換`,investigateRun:`執行排查`,investigateAutoBoundLabel:`行情事件（自動綁定）`,investigateAutoBoundHint:`無需手動勾選簡報。執行排查時會自動附上相符的行情條件事件。`,investigateAutoBoundPending:`輸入事實或上傳截圖後，相符事件會顯示於此。`,investigateAutoBoundThinking:`已自動綁定 {n} 則行情事件`,investigateAutoBoundNone:`此輸入未自動綁定行情事件。`,investigateBoundEvents:`已綁定行情事件`,investigateDataSources:`使用的數據來源（直連連結）`,investigateDataSourcesHint:`每一列都是綁定行情掃描中的具體 API、場所頁或新聞網址 — 點開即可核對。`,investigateDataSourcesNone:`綁定簡報尚無可點連結 — 請先到「行情 → 簡報」完成一次掃描。`,investigatePath:`排查路徑`,investigateRecommendations:`建議方案（需人工審批）`,investigateSeverityHint:`嚴重度會在執行後依輸入建議，你可在報告上修改。`,investigateSeverityRecommended:`建議嚴重度`,investigateSeverityCanEdit:`由分析建議 — 可依需要調整。`,investigateSeverityOverride:`值班人員已更新嚴重度`,investigateSkillsUsed:`使用的 Skills`,investigateKbUsed:`使用的知識樹節點`,investigateThinking:`思考過程`,investigateThinkingLive:`思考中…`,investigateThinkMatch:`正在匹配行情事件…`,investigateThinkSkills:`正在匹配 Skills 與知識庫…`,investigateThinkLlm:`正在調用 OpenAI 生成 RCA…`,investigateThinkDone:`分析完成 — 正在組裝報告…`,investigateTimeline:`時間線`,investigateNextSteps:`分步建議下一步`,investigateFullReport:`完整報告原文`,investigateNoneMatched:`無匹配 — 請補充事實或維護 Skills / 知識庫。`,investigateArchiveNote:`歸檔只決定是否進入週優化輸入。未歸檔 RCA 不進週優化，但仍計入「告警與報告」。`,investigateStatsNote:`每一次觸發的 RCA 都會自動計入「告警與報告」。`,investigateFollowUpHint:`可追問以了解更多。助手不知道時會明確說明。內部管理台資訊檢索為 Phase 2 — 不會編造 admin DB 答案。`,investigateArchivedBadge:`已歸檔（週優化）`,investigateOpenBadge:`未歸檔`,statsWeeklyOpt:`週優化輸入`,statsSkillHits:`Skill 命中率`,copilotTitle:`排查`,copilotSub:`把 CFD 定價告警截圖與已知情況丟進來（可導入行情異動簡報），產出根因假設、排查路徑、推薦方案與後續優化。`,copilotTabIncident:`事故分析`,copilotTabArchive:`歸因歸檔`,copilotTabSkills:`L1 / L2 Skills`,copilotTabKnowledge:`知識庫`,copilotTabSettings:`設置`,copilotNewIncident:`新事故`,copilotIncidentTitle:`事故標題`,copilotScreenshot:`告警截圖`,copilotBriefingImport:`從行情價格異動簡報導入`,copilotNoBriefings:`本瀏覽器尚無簡報 — 請先到「簡報」頁或開壓力演示。`,copilotBriefingArchived:`已歸檔`,copilotImportBriefings:`將勾選簡報追加到已知情況`,copilotFacts:`告警原文 / 已知情況`,copilotFactsPh:`粘貼截圖文字、合約、數值、時間戳、已執行操作…`,copilotSeverity:`嚴重度`,copilotProvider:`模型提供方`,copilotProviderRules:`本地規則（不調 LLM）`,copilotModel:`模型`,copilotAnalyze:`分析並保存`,copilotAnalyzing:`分析中…`,copilotClear:`清空`,copilotReport:`分析報告`,copilotReportEmpty:`完成分析後顯示根因、排查路徑、方案與優化點。`,copilotRecent:`最近歸因`,copilotArchiveRca:`歸檔此歸因`,copilotCopy:`複製報告`,copilotFollowUp:`追問對話`,copilotSendFollowUp:`發送追問`,copilotFollowUpNeedLlm:`追問需使用大模型（非本地規則）。`,copilotNeedFacts:`請先輸入已知情況或勾選簡報。`,copilotUntitled:`未命名事故`,copilotArchiveTitle:`已歸檔歸因分析`,copilotArchiveSub:`此處列出你歸檔的全部 RCA。「取消歸檔」可回到最近列表。`,copilotArchiveEmpty:`尚無歸檔歸因。`,copilotOpen:`打開`,copilotL1Title:`L1 指標技能庫`,copilotL2Title:`L2 風險鏈路`,copilotSkillSearch:`搜索指標編號 / 名稱`,copilotEditSkill:`編輯 Skill`,copilotLinked:`關聯 L1`,copilotCheck:`排查`,copilotAction:`操作`,copilotOpt:`優化`,copilotKbTitle:`可編輯業務知識庫（RAG）`,copilotKbSub:`你可在本瀏覽器編輯；條目按關鍵詞注入每次分析。之後可升級為向量 RAG。`,copilotKbItemTitle:`知識標題`,copilotKbBody:`知識內容`,copilotKbSave:`保存知識`,copilotKbEdit:`編輯`,copilotKbDelete:`刪除`,copilotKbDeleteConfirm:`刪除此知識條目？`,copilotSettingsTitle:`大模型與代理設置`,copilotSettingsSub:`OpenAI 由永久 Vercel 主機服務端管理。瀏覽器不再輸入 API Key。`,copilotProxyBase:`可選 LLM 代理基址（Vercel）`,copilotSettingsHint:`請使用 https://quote-ai-troubleshooting-bot.vercel.app — /api/chat 持有 OPENAI_API_KEY。無需在瀏覽器貼 Key。`,healthTitle:`即時行情源健康度 — CFD 定價`,healthSub:`以健康來源綜合價為準。即時錨點：Binance／OKX／Yahoo（股指·外匯·商品）。LP／PE／MT 鏈路在無法直接拉取時使用工作台探測。`,healthSubShort:`健康來源綜合價。錨點：Binance · OKX · Yahoo 跨資產。`,jumpChart:`圖表`,jumpSources:`資訊源`,livePolling:`即時輪詢中`,paused:`已暫停`,refreshNow:`立即刷新`,pause:`暫停`,resume:`繼續`,stressOn:`壓力演示 開`,stressOff:`壓力演示`,feedError:`行情錯誤`,composite:`綜合價`,spotXau:`現貨 XAU`,move5m:`5 分鐘變動`,healthAvg:`平均健康分`,alertsLive:`告警 / 即時源`,lastTick:`最近更新（新加坡時間）`,triggerEvaluator:`觸發判定`,anchors:`錨點`,colSource:`行情源`,colKind:`類型`,colPrice:`價格`,colDev:`偏離（bps）`,colHealth:`健康`,colScore:`分數`,colMode:`模式`,colLatency:`延遲`,kindExchange:`交易所`,kindExchangeIndex:`交易所指數`,kindLp:`流動性提供商`,kindComposite:`綜合指數`,healthHealthy:`健康`,healthWatch:`觀察`,healthAlert:`告警`,healthStale:`過期`,healthOffline:`離線`,modeLive:`即時`,modeDerived:`衍生`,modeOffline:`離線`,rulesTitle:`觸發規則`,rulesSub:`針對 CFD Broker Pricing（LP + 場所）定義。僅在多源或綜合價衝擊條件滿足時才產出簡報，避免單一噪音源誤觸。`,tunableTitle:`可調閾值`,tunableSub:`變更僅套用於本瀏覽器工作階段的即時判定器。`,watchDev:`觀察偏離（bps）`,alertDev:`告警偏離（bps）`,minAlertSources:`最少告警源數量`,minExchangeWatch:`最少交易所觀察數`,minLpWatch:`最少 LP 觀察數`,compositeMove:`綜合價 5 分鐘變動（bps）`,staleAfter:`過期時間（毫秒）`,cooldown:`冷卻時間（毫秒）`,pollInterval:`輪詢間隔（毫秒）`,ruleWatchTitle:`單源觀察`,ruleWatchDetail:`相對健康綜合中位數偏離超過 8 bps（0.08%）時進入觀察。`,ruleAlertTitle:`單源告警`,ruleAlertDetail:`偏離超過 15 bps（0.15%）時進入告警；告警源決定是否可觸發簡報。`,ruleMultiTitle:`多源告警觸發`,ruleMultiDetail:`同時 ≥3 個來源處於告警時觸發簡報，降低單一場所噪音。`,ruleCrossTitle:`跨層級觀察觸發`,ruleCrossDetail:`或當 ≥2 個交易所來源且 ≥1 個 LP 處於觀察/告警時觸發，捕捉交易所與 LP 錯位。`,ruleShockTitle:`綜合價衝擊`,ruleShockDetail:`或當綜合中位數在 5 分鐘內變動 ≥35 bps（0.35%）時觸發。`,ruleStaleTitle:`過期 / 離線`,ruleStaleDetail:`報價超過 45 秒為過期；拉取失敗為離線。會降低健康分，但不會單獨觸發簡報。`,ruleCooldownTitle:`冷卻`,ruleCooldownDetail:`簡報產出後等待 10 分鐘再自動產出下一則；嚴重程度升至 Critical 可提前觸發。`,archiveTitle:`進行中簡報`,archiveSub:`預設收合 — 點擊展開。紅 / 黃 / 綠標註緊急程度。點「歸檔」後移至「歸檔」頁（保存在本瀏覽器）。`,archiveEmpty:`目前沒有進行中簡報。可在「健康度」開壓力演示，或項目皆已歸檔。`,archiveAction:`歸檔`,archiveActionDone:`已歸檔 — 已移至歸檔頁`,archivedCount:`已歸檔 {n} 則 — 請到「歸檔」頁查看`,vaultTitle:`已歸檔簡報`,vaultSub:`此處列出你歸檔的全部簡報。可展開重看原因／觀察；「取消歸檔」可恢復到進行中簡報。`,vaultEmpty:`尚無歸檔簡報。請在「簡報」頁對卡片點「歸檔」。`,unarchiveAction:`取消歸檔`,archivedAtLabel:`歸檔時間`,sevLegendTitle:`緊急程度圖例`,sev_red:`紅`,sev_yellow:`黃`,sev_green:`綠`,sevHint_red:`對本所影響力極大的突發事件 — 需立刻處理（指數/標記/強平風險）。`,sevHint_yellow:`錯位升高 — 需排查並準備防範措施。`,sevHint_green:`常見誘因 — 無特殊風險點，持續觀察即可。`,trigger:`觸發條件`,breached:`越界來源`,whyTitle:`價格變動原因`,causesTitle:`價格變動原因（新聞 / 宏觀）`,causesSub:`僅根因：新聞文章、宏觀指標（美元指數、收益率）、政策聲明。不是場所 bps 或基差。`,observationsTitle:`價格變動觀察`,observationsSub:`監控所見的價格與場所結構（bps、基差、延遲）。觀察不等於原因。`,impactTitle:`對 CFD 定價的影響（≤3 點高度概括）`,actionsTitle:`下一步 / 防範措施（≤3 點高度概括）`,impactSub:`固定三點：把指數、做市、運維風險濃縮寫入，不刪有用資訊。`,actionsSub:`固定三點：核對 → 風控 → 對沖恢復。`,consultedTitle:`參考資訊源`,citationsTitle:`可驗證來源（可點開）`,citationsSub:`每一條都是具體 API、合約/歷史頁或單篇新聞網址，不是官網首頁。點開即可核對。`,citationCat_price_api:`行情 API`,citationCat_venue:`交易所/合約頁`,citationCat_macro:`宏觀 / 期貨`,citationCat_news:`新聞文章`,citationCat_positioning:`事件對照`,openLink:`開啟`,citationCount:`{n} 條可驗證來源網址`,expandBriefing:`點擊展開詳情與全部來源鏈接`,collapseBriefing:`點擊收起`,chartTitle:`即時綜合價 vs 現貨`,chartSub:`每次輪詢即時更新。垂直標記＝簡報時間（新加坡時間）；點標記可看 tooltip（標題、觸發條件、越界源）。`,chartSubShort:`即時 tick；點簡報標記看 tooltip。`,chartEmpty:`正在收集 tick… 兩筆樣本後顯示圖表。`,chartBriefingMark:`簡報標記`,chartLive:`即時`,chartNoMarks:`目前視窗尚無簡報標記 — 可開壓力演示或等待多源觸發。`,infoSourcesTitle:`全部資訊源與健康檢查`,infoSourcesSub:`精簡工作台來源：可讀 JSON API（Binance／OKX／Yahoo 圖表／聯準會 JSON）、場所頁與精選宏觀／新聞。HTML 若 CORS 擋讀但網址仍可開，計為正常（opaque 可達）。`,infoSourcesSubShort:`JSON API＋合約頁＋聯準會＋精選 Kitco。Opaque 可達＝正常。`,probing:`探測中…`,probeNow:`全部探測`,infoTotal:`來源數`,infoCheckMethod:`檢查方式`,infoCheckedAt:`檢查時間`,infoMonitorCheck:`監控健康`,checkJson:`JSON + CORS`,checkHttp:`HTTP GET`,checkOpaque:`Opaque 可達性`,infoKind_monitor:`監控場所健康（指數輸入）`,infoKind_monitorSub:`用於綜合價的即時/衍生定價源 — 偏離、分數、模式。`,infoKind_price:`行情 API`,infoKind_priceSub:`Ticker / 資金費率 / 現貨 / COMEX 圖表 JSON，用於標記與基差。`,infoKind_venue:`交易所合約頁`,infoKind_venueSub:`可人工核對的加密／外匯／商品期貨交易頁。`,infoKind_macro:`宏觀 / 期貨`,infoKind_macroSub:`美元指數與美債 10 年 Yahoo 圖表 JSON（已去掉重複的歷史 HTML 頁）。`,infoKind_policy:`政策`,infoKind_policySub:`聯準會新聞稿 JSON 索引 + FOMC 聲明 HTML。`,infoKind_news:`新聞文章`,infoKind_newsSub:`精選 Kitco 金屬新聞台 + 小時掃報使用的關鍵評論文。`,probe_ok:`正常`,probe_degraded:`降級`,probe_down:`失敗`,probe_checking:`檢查中`,footer:`CFD Broker Pricing 定價風控公開常駐工作台。即時錨點：Binance／OKX 加密主流 + Yahoo Finance 股指、外匯、商品期貨。瀏覽器 CORS 或地區限制時可使用衍生鏡像。`,footerShort:`即時錨點：Binance · OKX · Yahoo Finance。其餘源可能使用衍生鏡像。`,noTrigger:`未觸發`,waitingEval:`等待首次判定…`,more:`展開`,less:`收起`,subtitleShort:`CFD 定價風控台：跨資產行情、Skills、知識庫、排查與即時統計。`},Xn={en:Jn,"zh-Hans":{...Yn,menuLanguage:`语言`,menuClose:`关闭`,menuOpen:`打开菜单`,menuAccount:`账户`,menuNav:`导航`,menuAbout:`关于`,authLogout:`退出`,paKicker:`价差告警 · Price alarm`,paTitle:`价差告警`,paSub:`接入 Quote API（sym / bid / ask / priceTime）；取中间价 mid=(bid+ask)/2 再与市场相似中间价比较；存档、分类（无匹配不乱配）、≥10 热门报价源；阈值默认 5%；priceTime 未变则拒收。`,paSubShort:`拉取 → mid=(bid+ask)/2 → 对比市场中间价 → 超阈告警；priceTime 未更新则拒收。`,paIngestHintShort:`内网地址请贴 JSON／样例，或同网段用 HTTP 打开桌面再拉取。`,paIngestShow:`展开`,paIngestHide:`收起`,paActiveAlarms:`进行中告警`,paStaleTitle:`priceTime 未更新 — 未采纳本次数据`,paStaleBody:`本次拉取的 max priceTime 与上次已采纳快照相同，数据未写入。可强制再拉，或忽略本次提示。`,paPullRetry:`再次拉取（强制采纳）`,paDismiss:`忽略`,paTabMonitor:`监控`,paTabIngest:`拉取`,paTabSources:`友商源`,paTabLogs:`日志`,paTabAria:`价差告警分页`,paMonitorStrip:`最近扫描`,paMonitorGoIngest:`去拉取`,paIngestTitle:`API 接入与存档`,paIngestHint:`内网地址（如 192.168.x）无法从 Vercel HTTPS 代理 — 请粘贴 JSON、使用样例，或在同网段用 HTTP 打开桌面。`,paApiUrl:`Quote API URL`,paPull:`拉取数据`,paPulling:`拉取中…`,paPasteJson:`粘贴 JSON`,paLoadSample:`加载样例`,paApplyPaste:`应用粘贴的 JSON`,paGlobalThreshold:`全局价差阈值`,paLastAccepted:`上次采纳`,paSymbols:`个商品`,paComparing:`对比报价源中…`,paSearchPh:`筛选 symbol…`,paFilterAll:`全部类别`,paAlarmsOnly:`仅告警／待复核`,paRefreshSpreads:`刷新 vs 报价源`,paColSymbol:`商品`,paColBaseSymbol:`无后缀商品`,paColClass:`资产类别`,paColBidAsk:`Bid / Ask`,paColPriceTime:`Price time`,paColSource:`报价源`,paColInternal:`API 买卖宽度`,paColVsSource:`中间价 vs 市场`,paColThr:`阈值`,paColActions:`操作`,paEmpty:`尚无商品 — 请拉取 API、粘贴 JSON 或加载样例。`,paNoSource:`无匹配`,paAlarmActive:`价差告警进行中`,paReview:`复核`,paArchiveTitle:`存档（近期拉取）`,paArchiveEmpty:`尚无存档。`,paAccepted:`已采纳`,paRejected:`已拒绝`,paReviewTitle:`复核／重配`,paNoGuess:`不会臆造类别`,paPerSymbolThreshold:`单商品阈值 %（空白＝用全局）`,paNotes:`备注`,paSourceCatalog:`报价源目录（≥10，按热门）`,paNoSourceCatalog:`无目录 — 资产类别未匹配。`,paResetSuggest:`重置为建议报价源`,paSaveReview:`保存`,paLarkTitle:`Lark · 仅 Yan 私聊`,paLarkHint:`超过价差阈值时立即推送 @Yan Haixiang 私聊（商品 · 价差 · 阈值 · 时间戳）。每小时 cron 仍会巡检。可预览 dry-run 或以当前表整表发送。`,paLarkDry:`预览卡片（dry）`,paLarkSend:`立即推给 Yan`,paLarkBusy:`呼叫 Lark…`,paCrawlAll:`爬取全部 ServerUno`,paServerStats:`服务器`,paFilterAllServers:`全部 Server`,paColServer:`Server`,paScanAt:`扫描时间`,paScanSymbols:`商品数`,paScanNoPrice:`无价格`,paScanNotUpdated:`价格未更新`,paScanServers:`Servers OK`,paScanHealth:`Server 健康`,paScanHealthy:`全部健康`,paScanUnhealthy:`{n} 台不健康`,paScanEmptyServer:`无报价行`,paSourceHealthTitle:`报价数据源健康`,paSourceHealthSub:`每个 ServerUno：健康状态、最近拉取时间、最新上传 priceTime。`,paSourceHealthStatus:`健康`,paSourcePullAt:`拉取时间`,paSourceUploadAt:`上传 priceTime`,paSourceUploadHint:`该报价源回报的最新 priceTime（上传／源端时钟）`,paSourceHealthy:`健康`,paCoverageTitle:`友商报价源（按资产类别）`,paCoverageSub:`加密 / 股票 / 外汇 / 大宗商品 / 指数 — 默认即时对照源、已分配来源与完整目录。`,paCoverageRematch:`重新匹配全部来源`,paCoverageSummary:`已分类 {matched}/{total} · 未匹配 {unmatched}`,paCoverageDefault:`默认友商源`,paCoverageLive:`即时`,paCoverageLiveOk:`可拉即时价`,paCoverageCatalogOnly:`仅目录`,paCoverageNoSymbols:`此类暂无商品`,paCoverageCatalog:`目录（{n}）`,paCoverageUnmatched:`仍有 {n} 个未匹配 — 可点「重新匹配」或单个 Review。`,paLogsTitle:`扫描与价差日志`,paLogsScan:`扫描日志`,paLogsSpread:`价差日志`,paLogsExport:`导出 JSON`,paLogsClear:`清空本页`,paLogsScanEmpty:`尚无扫描日志。`,paLogsSpreadEmpty:`尚无价差日志。`,paLogsSpreadRun:`价差检查`,paLogsBreaches:`超阈`,paLangSwitch:`语言`,paErrNoRows:`没有解析到报价列`,paCrawlDone:`完成：{ok}/{total} 台 · {rows} 行`,paCrawlAllFailed:`全部 Server 拉取失败（{n} 台）。请确认同网段或改用贴 JSON。`,paCrawlErrorLog:`拉取错误日志`,paCrawlPartialWarn:`{fail}/{total} 台 Server 拉取失败 — 见日志。`,paNoSourceMatched:`没有匹配报价源`,paPriceTimeMax:`priceTime max`,paSrcNoPublicApi:`无公开 API`,paSrcHours:`时段`,paSrcClosed:`休盘`,paSrcWeekend:`周末/假期`,paSrcFees:`收费`,paSrcFreq:`频率`,navLpQuality:`LP 质量自动评估`,navLpQualityShort:`LP评估`,lpQualityKicker:`LP Scanner · Vantage CFD`,lpQualityTitle:`LP 质量自动评估`,lpQualitySub:`按产品或 LP 名称扫描、对 Vantage 在用与候选 LP 排序，并跑分步流动性质量研究 — 与 lp-scanner.vercel.app 同一套工具。`,lpQualityOpenExternal:`打开完整 LP Scanner`,navRiskDiscovery:`未知风险发现`,navRiskDiscoveryShort:`发现`,riskDiscoveryKicker:`CRMP · 未知风险发现`,riskDiscoveryTitle:`未知风险发现`,riskDiscoverySub:`模拟 Monitor 2.0 历史序列 + 统计／ML 异常方法（孤立森林、CUSUM、Mahalanobis、LOF、子群切片、领先—滞后、相关网络）→ 候选队列 → MOCK 分析 → 人工 RO 复核是否构成新风险。核准不会自动部署。`,riskDiscoverySimBadge:`模拟数据 · 离线桌面链路（localStorage）`,riskDiscoveryOpenExternal:`打开完整 CRMP Discovery`,riskDiscoveryNotebookHtml:`Notebook（HTML）`,riskDiscoveryNotebookIpynb:`.ipynb`,riskDiscoveryNotebookColab:`Colab`,riskDiscoveryReset:`重置模拟`,riskDiscoveryStep1:`1 扫描模拟序列`,riskDiscoveryStep2:`2 选择候选`,riskDiscoveryStep3:`3 MOCK 分析`,riskDiscoveryStep4:`4 人工 RO 复核`,riskDiscoveryPending:`待 RO`,riskDiscoveryCandidates:`候选数`,riskDiscoveryMonitoring:`已进监控`,riskDiscoveryLatestScan:`最近扫描`,riskDiscoveryMonitorsTitle:`模拟 Monitor 2.0 脊柱`,riskDiscoveryMonitorsSub:`48×5 分钟窗；LP／FEED／HEDGE／MRG 末段注入尖刺，确保探索一定有结果。`,riskDiscoveryScan:`立即执行探索`,riskDiscoveryScanning:`扫描中…`,riskDiscoveryAnalyse:`分析所选（MOCK）`,riskDiscoveryAnalysing:`分析中…`,riskDiscoveryCandidate:`候选`,riskDiscoveryReviewer:`审查人`,riskDiscoveryNote:`问题／理由`,riskDiscoveryApproveValidation:`核准进入验证`,riskDiscoveryAskMore:`要求更多信息`,riskDiscoveryDismiss:`驳回`,riskDiscoveryApproveMonitoring:`核准纳入监控`,riskDiscoveryReviewHint:`要求更多信息可能刷新建议卡；该回复绝不视为核准。每次审查决策皆由人类负责。`,riskDiscoverySuggestionTitle:`MOCK 建议卡`,riskDiscoveryAssessment:`评估`,riskDiscoveryPriority:`优先级`,riskDiscoveryValidation:`验证步骤`,riskDiscoveryQueueTitle:`候选队列`,riskDiscoveryQueueEmpty:`此筛选无候选 — 请执行探索或切换筛选。`,riskDiscoveryAuditTitle:`审计轨迹`},"zh-Hant":Yn},Zn=[{id:`dev-watch`,title:`ruleWatchTitle`,detail:`ruleWatchDetail`},{id:`dev-alert`,title:`ruleAlertTitle`,detail:`ruleAlertDetail`},{id:`multi-alert`,title:`ruleMultiTitle`,detail:`ruleMultiDetail`},{id:`cross-tier`,title:`ruleCrossTitle`,detail:`ruleCrossDetail`},{id:`composite-move`,title:`ruleShockTitle`,detail:`ruleShockDetail`},{id:`stale`,title:`ruleStaleTitle`,detail:`ruleStaleDetail`},{id:`cooldown`,title:`ruleCooldownTitle`,detail:`ruleCooldownDetail`}],Qn=`xauusd-monitor-lang`,$n=(0,v.createContext)(null);function er(){try{let e=localStorage.getItem(Qn);if(e===`en`||e===`zh-Hans`||e===`zh-Hant`)return e;if(e===`zh`)return`zh-Hans`}catch{}return`en`}function tr(e,t){return Xn[e][t]??(e===`zh-Hans`?Xn[`zh-Hant`][t]:void 0)??Xn.en[t]??t}function nr({children:e}){let[t,n]=(0,v.useState)(()=>er()),r=e=>{n(e);try{localStorage.setItem(Qn,e)}catch{}};(0,v.useEffect)(()=>{document.documentElement.lang=t===`zh-Hans`?`zh-Hans`:t===`zh-Hant`?`zh-Hant`:`en`},[t]);let i=(0,v.useMemo)(()=>{let e=e=>tr(t,e);return{lang:t,setLang:r,t:e,tf:(t,n)=>{let r=e(t);for(let[e,t]of Object.entries(n))r=r.replaceAll(`{${e}}`,String(t));return r},langLabel:Gn,zh:Kn(t),larkLang:qn(t)}},[t]);return(0,R.jsx)($n.Provider,{value:i,children:e})}function z(){let e=(0,v.useContext)($n);if(!e)throw Error(`useLocale requires LocaleProvider`);return e}function rr(){let{t:e,lang:t,setLang:n,langLabel:r}=z(),{login:i}=Wn(),[a,o]=(0,v.useState)(`ops@hytech.com`),[s,c]=(0,v.useState)(`OpsDemo2026!`),[l,u]=(0,v.useState)(!1),[d,f]=(0,v.useState)(null);return(0,R.jsx)(`div`,{className:`login-shell`,children:(0,R.jsxs)(`div`,{className:`login-card`,children:[(0,R.jsxs)(`div`,{className:`login-top`,children:[(0,R.jsx)(`p`,{className:`brand`,children:e(`brand`)}),(0,R.jsx)(`div`,{className:`lang-switch`,role:`group`,"aria-label":`Language`,children:Object.keys(r).map(e=>(0,R.jsx)(`button`,{type:`button`,className:t===e?`active`:``,onClick:()=>n(e),children:r[e]},e))})]}),(0,R.jsx)(`h1`,{children:e(`authTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`authSub`)}),(0,R.jsxs)(`form`,{onSubmit:t=>{if(t.preventDefault(),f(null),!Fn(a)){f(e(`authHytechOnly`));return}let n=i(a,s);n.ok||f(e(n.error===`invalid_email`?`authHytechOnly`:`authFailed`))},className:`login-form`,children:[(0,R.jsx)(`label`,{className:`field-label`,htmlFor:`login-email`,children:e(`authEmail`)}),(0,R.jsx)(`input`,{id:`login-email`,type:`email`,autoComplete:`username`,value:a,onChange:e=>o(e.target.value),placeholder:`name@hytech.com`}),(0,R.jsx)(`label`,{className:`field-label`,htmlFor:`login-password`,children:e(`authPassword`)}),(0,R.jsxs)(`div`,{className:`password-field`,children:[(0,R.jsx)(`input`,{id:`login-password`,className:`password-input`,type:l?`text`:`password`,autoComplete:`current-password`,value:s,onChange:e=>c(e.target.value),spellCheck:!1}),(0,R.jsx)(`button`,{type:`button`,className:`password-reveal`,"aria-pressed":l,"aria-label":e(l?`authHidePassword`:`authShowPassword`),onClick:()=>u(e=>!e),children:e(l?`authHidePassword`:`authShowPassword`)})]}),d?(0,R.jsx)(`p`,{className:`feed-error`,children:d}):null,(0,R.jsx)(`button`,{type:`submit`,className:`archive-btn primary-archive login-submit`,children:e(`authLogin`)})]}),(0,R.jsx)(`p`,{className:`sub login-hint`,children:e(`authDemoHint`)})]})})}var ir={watchDeviationBps:8,alertDeviationBps:15,minAlertSources:3,minExchangeWatch:2,minLpWatch:1,compositeMoveBps5m:35,staleAfterMs:45e3,cooldownMs:6e5,pollIntervalMs:4e3},ar=`https://www.okx.com/api/v5/market/ticker?instId=XAU-USDT-SWAP`,or=`https://www.okx.com/api/v5/public/funding-rate?instId=XAU-USDT-SWAP`,sr=`https://www.tradingview.com/chart/?symbol=OKX%3AXAUUSDT.P`,cr=`https://api.bitget.com/api/v2/mix/market/ticker?productType=USDT-FUTURES&symbol=XAUUSDT`,lr=`https://www.bitget.com/futures/usdt/XAUUSDT`,ur=`https://api.gold-api.com/price/XAU`,dr=`https://www.bybit.com/trade/usdt/XAUUSDT`,fr=`https://www.binance.com/en/futures/XAUUSDT`,pr=`https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d`,mr=`https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?interval=1m&range=1d`,hr=`https://query1.finance.yahoo.com/v8/finance/chart/%5ETNX?interval=1m&range=1d`,gr=`https://www.federalreserve.gov/json/ne-press.json`,_r=`https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm`,vr=[{id:`kitco-metals-hub`,en:`Kitco: Metals news desk`,zh:`Kitco：金屬新聞台`,url:`https://www.kitco.com/news/category/metals`},{id:`kitco-survey`,en:`Kitco survey: Wall Street turns bearish after gold sinks below $3,900`,zh:`Kitco 調查：金價跌破 3,900 後華爾街轉空`,url:`https://www.kitco.com/news/article/2026-10-30/wall-street-abandons-ship-after-gold-sinks-below-3900oz-main-street`},{id:`kitco-paradox`,en:`Kitco: Gold's paradox — falling yields/weaker USD can't stop selloff`,zh:`Kitco：收益率下行與美元走弱仍擋不住金價拋售`,url:`https://www.kitco.com/news/article/2026-10-30/golds-frustrating-paradox-falling-yields-and-weaker-dollar-cant-stop`},{id:`kitco-hawkish-pause`,en:`Kitco / TDS: Gold stuck as Fed takes hawkish pause`,zh:`Kitco / TDS：聯準會鷹派暫停，金價受困`,url:`https://www.kitco.com/news/article/2026-10-29/gold-remains-stuck-fed-takes-hawkish-pause-tds-melek`},{id:`kitco-rates-holdback`,en:`Kitco: Higher-rate threat holding gold rally back`,zh:`Kitco：利率上行威脅壓制金價反彈`,url:`https://www.kitco.com/news/article/2026-10-30/gold-wants-rally-threat-higher-interest-rates-holding-it-back-catalyst`}];function yr(e){let t=e===`zh-Hant`,n=[{id:`okx-ticker-api`,label:t?`OKX API：XAU-USDT-SWAP 最新成交價 JSON`:`OKX API: XAU-USDT-SWAP last price JSON`,url:ar,category:`price_api`},{id:`okx-funding-api`,label:t?`OKX API：XAU-USDT-SWAP 資金費率 JSON`:`OKX API: XAU-USDT-SWAP funding-rate JSON`,url:or,category:`price_api`},{id:`bitget-ticker-api`,label:t?`Bitget API：XAUUSDT 永續 ticker JSON`:`Bitget API: XAUUSDT perpetual ticker JSON`,url:cr,category:`price_api`},{id:`gold-api-xau`,label:t?`gold-api：XAU 現貨美元價 JSON`:`gold-api: XAU spot USD JSON`,url:ur,category:`price_api`},{id:`yahoo-gc-chart-api`,label:t?`Yahoo chart API：COMEX 黃金 GC=F（1 分鐘×1 日 JSON）`:`Yahoo chart API: COMEX gold GC=F (1m×1d JSON)`,url:pr,category:`price_api`},{id:`okx-trade`,label:t?`OKX 交易頁：XAU-USDT-SWAP`:`OKX trade page: XAU-USDT-SWAP`,url:sr,category:`venue`},{id:`bitget-trade`,label:t?`Bitget 合約頁：XAUUSDT`:`Bitget futures page: XAUUSDT`,url:lr,category:`venue`},{id:`bybit-trade`,label:t?`Bybit 交易頁：XAUUSDT`:`Bybit trade page: XAUUSDT`,url:dr,category:`venue`},{id:`binance-futures`,label:t?`Binance 合約頁：XAUUSDT`:`Binance futures page: XAUUSDT`,url:fr,category:`venue`},{id:`yahoo-dxy-chart-api`,label:t?`Yahoo chart API：美元指數 DX-Y.NYB（1 分鐘 JSON）`:`Yahoo chart API: Dollar Index DX-Y.NYB (1m JSON)`,url:mr,category:`macro`},{id:`yahoo-tnx-chart-api`,label:t?`Yahoo chart API：美國 10 年期收益率 ^TNX（1 分鐘 JSON）`:`Yahoo chart API: US 10Y yield ^TNX (1m JSON)`,url:hr,category:`macro`},{id:`fed-press-json`,label:t?`聯準會新聞稿 JSON 索引（ne-press.json）`:`Fed press-release JSON index (ne-press.json)`,url:gr,category:`macro`},{id:`fed-fomc`,label:t?`聯準會 FOMC 聲明全文（政策 HTML）`:`Federal Reserve FOMC statement (policy HTML)`,url:_r,category:`macro`}];for(let e of vr)n.push({id:e.id,label:t?e.zh:e.en,url:e.url,category:`news`});return n}async function br(){try{let e=await fetch(gr,{cache:`no-store`});if(!e.ok)return null;let t=(await e.json()).find(e=>(e.pt||``).toLowerCase().includes(`monetary`)&&(e.t||``).toLowerCase().includes(`fomc`));if(!t?.l)return null;let n=t.l.startsWith(`http`)?t.l:`https://www.federalreserve.gov${t.l}`;return{id:`fed-fomc`,label:`Fed FOMC statement — ${t.d??`latest`}`,url:n,category:`macro`,note:t.t}}catch{return null}}async function xr(e,t){try{let n=await fetch(e,{cache:`no-store`});return n.ok?t(await n.json())??void 0:void 0}catch{return}}async function Sr(e){let{lang:t,health:n,composite:r,spot:i,createdAt:a}=e,o=t===`zh-Hant`,s=new Date(a).toISOString(),c=yr(t),[l,u,d,f]=await Promise.all([xr(ar,e=>{let t=e?.data?.[0]?.last;return t?`last=${t} @ ${s}`:null}),xr(cr,e=>{let t=e?.data?.[0]?.lastPr;return t?`lastPr=${t} @ ${s}`:null}),xr(ur,e=>{let t=e?.price;return t==null?null:`price=${t} @ ${s}`}),br()]),p=(e,t)=>{let n=c.find(t=>t.id===e);n&&t&&(n.note=t)};if(p(`okx-ticker-api`,l),p(`bitget-ticker-api`,u),p(`gold-api-xau`,d??(i==null?void 0:`monitor spot=${i.toFixed(2)}; composite=${r.toFixed(2)}`)),f){let e=c.findIndex(e=>e.id===`fed-fomc`);e>=0&&(c[e]={...f,label:o?`聯準會 FOMC 聲明 — ${f.note??f.label}`:f.label})}let m=n.filter(e=>e.health===`alert`||e.health===`watch`);return m.length&&c.push({id:`breach-map`,label:o?`本次越界來源對照：${m.map(e=>`${e.id} ${e.deviationBps?.toFixed(1)??`?`}bps`).join(` · `)}`:`Breached sources this event: ${m.map(e=>`${e.id} ${e.deviationBps?.toFixed(1)??`?`}bps`).join(` · `)}`,url:ar,category:`positioning`,note:o?`點上方各交易所 API/交易頁與單篇新聞核對；衍生 LP 請以綜合錨點交叉驗證。`:`Open the venue API/trade links and article URLs above to verify; derived LPs should be cross-checked vs anchors.`}),c}function Cr(e){return e.map(e=>`${e.label} — ${e.url}${e.note?` (${e.note})`:``}`)}function wr(e){return e===`zh-Hans`||wr(e)}function Tr(e,t){return wr(t)?e>5?`買盤上抬 / 賣盤被抬`:e<-5?`賣盤下壓 / 買盤被打`:`雙向但分布不均`:e>5?`bid higher / offer lifted`:e<-5?`offer lower / bid hit`:`two-way but uneven`}function Er(e=new Date,t=`en`){let n=e.getUTCHours();return wr(t)?n>=0&&n<7?`亞洲尾盤 / 倫敦開盤前`:n>=7&&n<12?`倫敦現貨黃金時段`:n>=12&&n<17?`倫敦–紐約重疊時段`:`紐約午後 / 亞洲開盤前`:n>=0&&n<7?`Asia late / London pre-open`:n>=7&&n<12?`London cash gold hours`:n>=12&&n<17?`London–NY overlap`:`NY afternoon / Asia pre-open`}function Dr(e,t,n){if(e.length<5)return wr(n)?`本地 tick 不足以計算 RSI/MA；改以跨場所結構為主。`:`Insufficient local ticks for RSI/MA; relying on cross-venue structure.`;let r=e.slice(-30),i=r[0].px,a=t,o=(a-i)/i*100,s=r.map(e=>e.px),c=Math.max(...s),l=Math.min(...s),u=(c-l)/a*1e4;return wr(n)?`本地 ${r.length} tick 視窗：${o>=0?`+`:``}${o.toFixed(3)}%，振幅 ${u.toFixed(1)} bps；最新 ${a.toFixed(2)} vs 高 ${c.toFixed(2)} / 低 ${l.toFixed(2)}。`:`Local ${r.length}-tick window: ${o>=0?`+`:``}${o.toFixed(3)}%, range ${u.toFixed(1)} bps; last ${a.toFixed(2)} vs window high ${c.toFixed(2)} / low ${l.toFixed(2)}.`}function Or(e){return e.external?.en&&e.external.zh?{kind:`known`,en:e.external.en,zh:e.external.zh}:{kind:`undeclared`}}function kr(e){let{lang:t,severity:n,breachedCount:r,cause:i}=e,a=i.kind===`undeclared`?wr(t)?`排查後未發現造成異常變動的明確原因`:`no clear cause found after checks`:null,o=i.kind===`known`?wr(t)?i.zh:i.en:null;return wr(t)?n===`critical`?a?`【紅】突發衝擊 — ${r} 源越界；${a}`:`【紅】突發衝擊 — ${r} 源越界；${o}`:n===`alert`?a?`【黃】多源錯位升高 — ${a}`:`【黃】多源錯位升高 — ${o}`:a?`【綠】跨層級觀察 — ${a}`:`【綠】常見誘因 — ${o}`:n===`critical`?a?`[RED] Sudden stress — ${r} sources breached; ${a}`:`[RED] Sudden stress — ${r} sources breached; ${o}`:n===`alert`?a?`[YELLOW] Elevated multi-source dislocation — ${a}`:`[YELLOW] Elevated multi-source dislocation — ${o}`:a?`[GREEN] Cross-tier watch — ${a}`:`[GREEN] Common catalyst — ${o}`}async function Ar(e){let{trigger:t,health:n,composite:r,spot:i,history:a}=e,o=e.lang??`en`,s=n.filter(e=>t.breachedSources.includes(e.id)),c=s.filter(e=>e.kind===`exchange`||e.kind===`exchange_index`),l=s.filter(e=>e.kind===`lp`),u=s.reduce((e,t)=>e+Math.abs(t.deviationBps??0),0)/Math.max(1,s.length),d=t.compositeMoveBps5m,f=i!=null&&Number.isFinite(i)?(r-i)/i*1e4:null,p=Er(new Date(t.firedAt),o),m=t.severity,h=await Sr({lang:o,health:n,composite:r,spot:i,createdAt:t.firedAt}),g=Or({external:null}),_=kr({lang:o,severity:m,breachedCount:s.length,cause:g}),v=[],y=[];if(wr(o)){v.push(`觸發：${t.reason}。時段背景：${p}（UTC）。`),v.push(`綜合中位數 ${r.toFixed(2)}；5 分鐘綜合變動 ${d>=0?`+`:``}${d.toFixed(1)} bps；越界源平均 |偏離| ${u.toFixed(1)} bps（${Tr(d,o)}）。`),c.length&&v.push(`涉及交易所/指數：${c.map(e=>`${e.id} (${(e.deviationBps??0)>=0?`+`:``}${(e.deviationBps??0).toFixed(1)} bps)`).join(`、`)}。永續/指數簿相對 LP 可能領先或落後。`),l.length&&v.push(`涉及 LP：${l.map(e=>`${e.id} (${(e.deviationBps??0)>=0?`+`:``}${(e.deviationBps??0).toFixed(1)} bps)`).join(`、`)}。屬報價結構觀察，不等同外部原因。`),f!=null&&v.push(`永續綜合價相對現貨（gold-api XAU）基差 ${f>=0?`+`:``}${f.toFixed(1)} bps。`),v.push(`技術（本地監控序列）：${Dr(a,r,o)}`);let e=h.filter(e=>e.category===`news`).length,n=h.filter(e=>e.category===`macro`).length;y.push(`已排查新聞（Kitco 等 ${e} 篇）與宏觀指標（DXY、美債 10Y、聯準會聲明等 ${n} 項）— 未發現可對應此次價格異常變動的明確外部原因。`),y.push(`標題已標註「排查後未發現造成異常變動的明確原因」。上方「價格變動觀察」僅描述市場結構，不可視為原因。`)}else{v.push(`Trigger: ${t.reason}. Session context: ${p} (UTC).`),v.push(`Composite median ${r.toFixed(2)}; 5m composite move ${d>=0?`+`:``}${d.toFixed(1)} bps; average |deviation| of breached sources ${u.toFixed(1)} bps (${Tr(d,o)}).`),c.length&&v.push(`Exchange / index venues: ${c.map(e=>`${e.id} (${(e.deviationBps??0)>=0?`+`:``}${(e.deviationBps??0).toFixed(1)} bps)`).join(`, `)}. Perp/index books may lead or lag LPs.`),l.length&&v.push(`LP quotes: ${l.map(e=>`${e.id} (${(e.deviationBps??0)>=0?`+`:``}${(e.deviationBps??0).toFixed(1)} bps)`).join(`, `)}. Structure observation — not an external cause.`),f!=null&&v.push(`Perp composite vs spot (gold-api XAU): basis ${f>=0?`+`:``}${f.toFixed(1)} bps.`),v.push(`Technical (local monitor series): ${Dr(a,r,o)}`);let e=h.filter(e=>e.category===`news`).length,n=h.filter(e=>e.category===`macro`).length;y.push(`Checked news (Kitco etc., ${e} articles) and macro (DXY, US10Y, Fed statements — ${n} items): no clear external driver for this abnormal move.`),y.push(`Title states “no clear cause found after checks”. The Observations section is market structure only — not a root cause.`)}let b=[...y,...v],{impact:x,actions:S}=Nr({lang:o,severity:m,breached:s,exch:c,lps:l,avgDev:u,move:d,basis:f});return{id:`brf_${t.firedAt}`,createdAt:t.firedAt,severity:m,lang:o,title:_,triggerReason:t.reason,breachedSources:t.breachedSources,compositePrice:r,why:b,observations:v,causes:y,impact:x.slice(0,3),actions:S.slice(0,3),sourcesConsulted:Cr(h),citations:h}}var jr=`xauusd-monitor-briefings-v8`;function Mr(e){return yr(e)}function Nr(e){let{lang:t,severity:n,breached:r,exch:i,lps:a,avgDev:o,move:s,basis:c}=e,l=r.map(e=>e.id).join(`/`)||`—`,u=i.map(e=>e.id).join(`/`)||`—`,d=a.map(e=>e.id).join(`/`)||`—`,f=`${s>=0?`+`:``}${s.toFixed(1)}`,p=c==null?null:`${c>=0?`+`:``}${c.toFixed(1)} bps`,m=n===`critical`||n===`alert`;return wr(t)?{impact:[`指數/標記/交易者：越界源 ${l}（均偏 ${o.toFixed(1)} bps，5m ${f}）若仍入籃，公允與標記相對同行漂移；高槓桿 XAUUSD 永續易見跳動、對手基差擴大與強平風險上升。`,`做市/資金：${i.length?`交易所側 ${u} 領先時，`:``}${a.length?`LP ${d} `:`LP `}對沖（LMAX/ISPrime 等）落後 → 庫存與資金費逆向選擇；${p?`相對現貨基差 ${p}。`:`需交叉核對現貨基差。`}`,`運維/競品：價差·深度·無成交監控在錯位解除前更易誤報佔用值班；同時對照 Binance/OKX/Bybit 標記與指數，避免誤判為單源故障。`],actions:[`核對：即時錨點（OKX/Bitget/gold-api）vs 衍生鏡像；≥3 源持續 >15 bps 逾 2 分鐘 → 暫剔最差離群、重跑試算並記錄權重變更。`,`風控：收緊 ${l} 觀察/重啟窗口，避免尖峰後自動加回過期 LP；${m?`Alert/Critical`:`Watch`} 若升 Critical 且持續 >5 分鐘 → 降槓桿/吃單檔並暫停新開倉。`,`對沖恢復：通知做市商擴大報價、優先在健康場所對沖；冷卻後須試算成功 + 健康分恢復，才恢復完整權重（點「可驗證來源」核對 API/單篇新聞）。`]}:{impact:[`Index/mark/traders: breached ${l} (avg |dev| ${o.toFixed(1)} bps, 5m ${f}) still in the basket drift fair/mark vs peers — XAUUSD MVP perps see jumps, wider competitor basis, and higher liquidation risk at high leverage.`,`MM/funding: ${i.length?`exchange-side ${u} leading → `:``}${a.length?`LP ${d} `:`LP `}hedges (LMAX/ISPrime etc.) lag → inventory & funding adverse selection; ${p?`spot basis ${p}.`:`cross-check spot basis.`}`,`Ops/peers: spread·depth·no-trade monitors false-fire until dislocation clears (on-call noise); cross-check Binance/OKX/Bybit mark/index so this is not misread as a single-venue outage.`],actions:[`Verify: live anchors (OKX/Bitget/gold-api) vs derived mirrors; if ≥3 sources stay >15 bps for >2m → temporarily drop worst outlier(s), re-run trial calc, log weight changes.`,`Risk: tighten observation/re-enable windows on ${l} (avoid auto-reintroducing a stale LP after a spike); if severity hits Critical >5m → cut leverage/market-take and pause new opens.`,`Hedge/restore: tell MMs to widen quotes and hedge on healthy venues; restore full weights only after successful trial calc + healthy scores (use Verify sources for API/article deep links).`]}}function Pr(e){let t=e.lang===`zh-Hans`||e.lang===`zh-Hant`?e.lang:`en`,n=e.citations?.length?e.citations:Mr(t),r=e.observations?.length?e.observations:e.why?.length?e.why:[],i=e.causes?.length?e.causes:wr(t)?[`（舊版簡報）未分欄「原因」；請以可驗證來源中的新聞/宏觀鏈接自行核對。`]:[`(Legacy briefing) Causes were not split; verify news/macro links below.`];return{...e,citations:n,sourcesConsulted:e.sourcesConsulted?.length?e.sourcesConsulted:Cr(n),observations:r,causes:i,why:e.why?.length?e.why:[...i,...r]}}function Fr(){try{let e=localStorage.getItem(jr);if(!e)return Vr();let t=JSON.parse(e);return Array.isArray(t)?t.map(Pr):Vr()}catch{return Vr()}}function Ir(e){localStorage.setItem(jr,JSON.stringify(e.slice(0,100)))}function Lr(e){return e.archivedAt==null}function Rr(e){return e.archivedAt!=null}function zr(e,t,n=Date.now()){return e.map(e=>e.id===t?{...e,archivedAt:n}:e)}function Br(e,t){return e.map(e=>{if(e.id!==t)return e;let{archivedAt:n,...r}=e;return r})}function Vr(){let e=Date.now();return[{id:`brf_seed_0_en`,createdAt:e-72e5,severity:`critical`,lang:`en`,title:`[RED] Sudden stress — 6 sources breached; no clear cause found after checks`,triggerReason:`6 sources in Alert; composite 5m move +52 bps`,breachedSources:[`BINANCE`,`BYBIT`,`OKEX`,`BITGET`,`ISPRIME`,`VELOCITY`],compositePrice:3861.4,observations:[`Simultaneous exchange + LP alerts with a >50 bps composite jump in 5 minutes — beyond routine open noise.`,`Live anchors and derived mirrors printed away from spot; basis briefly >60 bps.`,`Index-input stress pattern: traders face mark jumps / liquidation risk if basket weights stay unchanged.`],causes:[`Checked Kitco articles, Yahoo DXY / US10Y charts, and Fed FOMC statements for a matching external driver — none explain this 5m multi-venue shock.`,`No clear news or macro cause found after checks (stated in the title). Observations above are market structure only.`],impact:[`Index/mark/traders: fair/mark can gap vs peers within seconds — high-leverage XAUUSD perps at immediate liquidation risk.`,`MM/funding: hedges across LMAX/ISPrime lag the crypto print → adverse selection and inventory blowouts until weights cut.`,`Ops: treat as exchange-critical — auto monitors will flood; decision window is minutes, not hours.`],actions:[`Immediately drop worst outliers from the index basket and re-run trial calc; pause new opens if Critical holds >2m.`,`Cut max leverage / market-take; notify MM desk to widen and hedge only on healthy venues.`,`Restore weights only after trial calc + healthy scores; verify OKX/Bitget/gold-api deep links in Verify sources.`],citations:Mr(`en`),sourcesConsulted:Cr(Mr(`en`))},{id:`brf_seed_0_zh`,createdAt:e-72e5+1,severity:`critical`,lang:`zh-Hant`,title:`【紅】突發衝擊 — 6 源越界；排查後未發現造成異常變動的明確原因`,triggerReason:`6 個來源告警；綜合價 5 分鐘 +52 bps`,breachedSources:[`BINANCE`,`BYBIT`,`OKEX`,`BITGET`,`ISPRIME`,`VELOCITY`],compositePrice:3861.4,observations:[`交易所與 LP 同時告警，且綜合價 5 分鐘跳動 >50 bps — 已超出例行開盤噪音。`,`即時錨點與衍生鏡像相對現貨同步偏離；基差短暫 >60 bps。`,`屬需立刻處理的指數輸入事件：若不調權重，交易者面臨標記跳動/強平。`],causes:[`已排查 Kitco 新聞、Yahoo DXY／美債 10Y 與聯準會 FOMC 聲明 — 未見可對應此次 5 分鐘多源衝擊的明確外部原因。`,`標題已標註「排查後未發現造成異常變動的明確原因」。上方觀察僅描述市場結構，不是原因。`],impact:[`指數/標記/交易者：公允與標記可在數秒內相對同行跳空 — 高槓桿 XAUUSD 永續強平風險立即上升。`,`做市/資金：LMAX/ISPrime 對沖落後加密成交 → 逆向選擇與庫存衝擊，直到降權。`,`運維：按本所緊急事件處理 — 監控會暴衝；決策窗口是分鐘級。`],actions:[`立刻剔除最差離群源並重跑試算；Critical 持續 >2 分鐘則暫停新開倉。`,`降低最大槓桿/吃單檔；通知做市商擴大報價、僅在健康場所對沖。`,`須試算成功 + 健康分恢復才恢復權重；並核對可驗證來源中的 OKX/Bitget/gold-api。`],citations:Mr(`zh-Hant`),sourcesConsulted:Cr(Mr(`zh-Hant`))},{id:`brf_seed_1_en`,createdAt:e-1296e5,severity:`alert`,lang:`en`,title:`[YELLOW] Elevated multi-source dislocation — Kitco: Wall Street selloff / liquidation`,triggerReason:`4 sources in Alert (≥3 required)`,breachedSources:[`BINANCE`,`BYBIT`,`ISPRIME`,`VELOCITY`],compositePrice:3884.2,observations:[`London cash open: crypto XAUUSDT catching up to spot after a quiet Asia session.`,`Exchange perps reprinted higher first; LP quotes lagged ~10–20 bps for ~3 minutes.`,`Basis vs spot briefly widened then compressed — open-auction microstructure observation.`],causes:[`News: Kitco PM report — Wall Street selloff triggered precious-metals liquidation into the London window (30 Oct 2026).`,`Macro checked: DXY / US10Y moves were secondary; primary attributed driver is the equity-led liquidation narrative above.`],impact:[`Index/mark/traders: BINANCE/BYBIT/ISPRIME/VELOCITY in basket risked a short mark bounce vs peers; high-leverage XAUUSD perps saw jump + liquidation risk for ~3m.`,`MM/funding: exchange perps led; LP hedges (LMAX/ISPrime path) lagged ~10–20 bps → inventory/funding adverse selection until catch-up.`,`Ops/peers: spread/depth monitors noisier at London open; cross-checked OKX/Bitget/gold-api — open-auction microstructure, not a lasting basket fault.`],actions:[`Verified live anchors vs derived mirrors; held basket after 5m normalization (no permanent exclusion); logged LP lag for weight review.`,`Tightened observation/re-enable on ISPRIME/VELOCITY to avoid auto-reintroducing stale LP quotes after the open spike.`,`MM desk widened briefly and hedged on healthier venues; restore full weights only after trial calc + healthy scores (see Verify sources).`],citations:Mr(`en`),sourcesConsulted:Cr(Mr(`en`))},{id:`brf_seed_1_zh`,createdAt:e-1296e5+1,severity:`alert`,lang:`zh-Hant`,title:`【黃】多源錯位升高 — Kitco：華爾街拋售引發清算`,triggerReason:`4 個來源處於告警（需 ≥3）`,breachedSources:[`BINANCE`,`BYBIT`,`ISPRIME`,`VELOCITY`],compositePrice:3884.2,observations:[`倫敦現貨開盤時，加密 XAUUSDT 在亞洲安靜時段後追上現貨。`,`交易所永續先上修；LP 報價落後約 10–20 bps，持續約 3 分鐘。`,`相對現貨基差短暫走闊後收斂 — 屬開盤追價的市場結構觀察。`],causes:[`新聞：Kitco 午後報導 — 華爾街拋售引發貴金屬清算，疊加倫敦時段（2026-10-30）。`,`宏觀核對：DXY／美債 10Y 變動為次要；主要歸因上述股票拋售清算敘事。`],impact:[`指數/標記/交易者：BINANCE/BYBIT/ISPRIME/VELOCITY 仍入籃時標記相對同行短暫上跳；高槓桿 XAUUSD 永續約 3 分鐘內跳動與強平風險上升。`,`做市/資金：交易所永續領先，LP（LMAX/ISPrime 路徑）落後約 10–20 bps → 庫存與資金費逆向選擇，直至追價完成。`,`運維/競品：倫敦開盤價差·深度監控更易誤報；已交叉核對 OKX/Bitget/gold-api — 屬開盤微結構，非持久籃子故障。`],actions:[`核對即時錨點 vs 衍生鏡像；5 分鐘恢復後維持籃子（未永久剔除），並記錄 LP 延遲供權重覆核。`,`收緊 ISPRIME/VELOCITY 觀察/重啟窗口，避免開盤尖峰後自動加回過期 LP 報價。`,`做市商短暫擴大報價並改在健康場所對沖；須試算成功 + 健康分恢復才恢復完整權重（見可驗證來源）。`],citations:Mr(`zh-Hant`),sourcesConsulted:Cr(Mr(`zh-Hant`))},{id:`brf_seed_2_en`,createdAt:e-18e6,severity:`watch`,lang:`en`,title:`[GREEN] Cross-tier watch — no clear cause found after checks`,triggerReason:`Cross-tier dislocation: 2 exchange + 1 LP at Watch/Alert`,breachedSources:[`OKEX`,`BITGET`,`STARPRIME`],compositePrice:3890.55,observations:[`STARPRIME quoted soft vs OKX/Bitget while indexes stayed tight.`,`Isolated LP inventory skew; composite move under shock threshold.`],causes:[`Checked news + DXY/US10Y/Fed links: no matching external driver for this single-LP soft quote.`,`No clear news or macro cause found after checks (stated in the title). LP softness is an observation, not a root cause.`],impact:[`Index/mark/traders: STARPRIME soft vs OKEX/BITGET — limited mark drift if LP weight is low; traders unlikely to see a multi-venue liquidation spike from this alone.`,`MM/funding: isolated LP inventory skew; hedges on other LPs stay intact, but copycat widening would raise adverse-selection risk.`,`Ops/peers: keep as Watch (not multi-source Alert); cross-check OKX/Bitget tickers so ops does not escalate a single-LP soft quote.`],actions:[`Raised watch on STARPRIME only; no basket exclusion and no leverage/take change while composite shock stays below threshold.`,`Tighten STARPRIME observation window; re-check in 5–10m for copycat LP widening before any weight cut.`,`Verify OKX/Bitget ticker JSON + gold-api before escalating; restore normal watch only after healthy scores (see Verify sources).`],citations:Mr(`en`),sourcesConsulted:Cr(Mr(`en`))},{id:`brf_seed_2_zh`,createdAt:e-18e6+1,severity:`watch`,lang:`zh-Hant`,title:`【綠】跨層級觀察 — 排查後未發現造成異常變動的明確原因`,triggerReason:`跨層級錯位：2 個交易所 + 1 個 LP 處於觀察/告警`,breachedSources:[`OKEX`,`BITGET`,`STARPRIME`],compositePrice:3890.55,observations:[`STARPRIME 相對 OKX/Bitget 報價偏弱，指數源仍緊密。`,`屬單一 LP 庫存偏斜；綜合價變動未達衝擊閾值。`],causes:[`已排查新聞與 DXY／美債 10Y／聯準會鏈接 — 未見可解釋此單一 LP 軟報價的外部原因。`,`標題已標註「排查後未發現明確原因」。LP 偏弱是觀察，不是原因。`],impact:[`指數/標記/交易者：STARPRIME 相對 OKEX/BITGET 偏弱 — LP 權重不高則標記漂移有限，不足以單獨觸發多場所強平潮。`,`做市/資金：屬單一 LP 庫存偏斜，其他 LP 對沖仍可用；若出現跟進擴大價差才會抬升逆向選擇。`,`運維/競品：維持 Watch（非多源 Alert）；交叉核對 OKX/Bitget ticker，避免把單 LP 軟報價升級為系統事件。`],actions:[`僅提高 STARPRIME 觀察；綜合衝擊未超閾值前不剔除籃子、不改槓桿/吃單檔。`,`收緊 STARPRIME 觀察窗口；5–10 分鐘內複查是否有其他 LP 跟進擴大，再決定是否降權。`,`升級前核對 OKX/Bitget ticker JSON 與 gold-api；健康分恢復後才解除加強觀察（見可驗證來源）。`],citations:Mr(`zh-Hant`),sourcesConsulted:Cr(Mr(`zh-Hant`))}].map(e=>({...e,why:[...e.causes,...e.observations]}))}var Hr=[{id:`BINANCE`,label:`BINANCE`,kind:`exchange`,basisBps:1.2,noiseBps:1.5},{id:`OKEX`,label:`OKEX`,kind:`exchange`,basisBps:0,noiseBps:.8},{id:`BITGET`,label:`BITGET`,kind:`exchange`,basisBps:-.8,noiseBps:1.2},{id:`BYBIT`,label:`BYBIT`,kind:`exchange`,basisBps:.6,noiseBps:1.1},{id:`BINANCE_INDEX`,label:`BINANCE_INDEX`,kind:`exchange_index`,basisBps:.4,noiseBps:.6},{id:`OKEX_INDEX`,label:`OKEX_INDEX`,kind:`exchange_index`,basisBps:-.2,noiseBps:.5},{id:`BYBIT_INDEX`,label:`BYBIT_INDEX`,kind:`exchange_index`,basisBps:.3,noiseBps:.6},{id:`BITGET_INDEX`,label:`BITGET_INDEX`,kind:`exchange_index`,basisBps:-.4,noiseBps:.7},{id:`RC_INDEX`,label:`RC_INDEX`,kind:`composite_index`,basisBps:.1,noiseBps:.4},{id:`LMAX`,label:`LMAX`,kind:`lp`,basisBps:-.5,noiseBps:.9},{id:`ISPRIME`,label:`ISPRIME`,kind:`lp`,basisBps:.7,noiseBps:1.4},{id:`STARPRIME`,label:`STARPRIME`,kind:`lp`,basisBps:-.9,noiseBps:1.6},{id:`VELOCITY`,label:`VELOCITY`,kind:`lp`,basisBps:1.1,noiseBps:1.8}];async function Ur(e,t=8e3){let n=new AbortController,r=setTimeout(()=>n.abort(),t),i=performance.now();try{let t=await fetch(e,{signal:n.signal,cache:`no-store`}),r=performance.now()-i;if(!t.ok)throw Error(`HTTP ${t.status}`);return{json:await t.json(),ms:r}}finally{clearTimeout(r)}}async function Wr(){let e={okx:null,bitget:null,spot:null,errors:{},latency:{}},t=[(async()=>{try{let{json:t,ms:n}=await Ur(`https://www.okx.com/api/v5/market/ticker?instId=XAU-USDT-SWAP`),r=Number(t?.data?.[0]?.last);if(!Number.isFinite(r))throw Error(`bad payload`);e.okx=r,e.latency.okx=n}catch(t){e.errors.okx=t instanceof Error?t.message:`okx failed`}})(),(async()=>{try{let{json:t,ms:n}=await Ur(`https://api.bitget.com/api/v2/mix/market/ticker?productType=USDT-FUTURES&symbol=XAUUSDT`),r=Number(t?.data?.[0]?.lastPr);if(!Number.isFinite(r))throw Error(`bad payload`);e.bitget=r,e.latency.bitget=n}catch(t){e.errors.bitget=t instanceof Error?t.message:`bitget failed`}})(),(async()=>{try{let{json:t,ms:n}=await Ur(`https://api.gold-api.com/price/XAU`),r=Number(t?.price);if(!Number.isFinite(r))throw Error(`bad payload`);e.spot=r,e.latency.spot=n}catch(t){e.errors.spot=t instanceof Error?t.message:`spot failed`}})()];return await Promise.all(t),e}function Gr(e,t,n){let r=Math.floor(t/3e3),i=2166136261,a=`${e}:${r}`;for(let e=0;e<a.length;e++)i^=a.charCodeAt(e),i=Math.imul(i,16777619);return((i>>>0)%1e4/1e4*2-1)*n}function Kr(e){if(!e.length)return null;let t=[...e].sort((e,t)=>e-t),n=Math.floor(t.length/2);return t.length%2?t[n]:(t[n-1]+t[n])/2}function qr(e,t,n){let r=100;return e===`offline`?5:(e===`stale`&&(r-=45),e===`alert`&&(r-=40),e===`watch`&&(r-=18),t!=null&&(r-=Math.min(30,t*.8)),n!=null&&n>1500&&(r-=10),n!=null&&n>3e3&&(r-=15),Math.max(0,Math.min(100,Math.round(r))))}var Jr=new Map;async function Yr(e,t=Date.now()){let n=await Wr(),r=Kr([n.okx,n.bitget,n.spot].filter(e=>e!=null&&Number.isFinite(e))),i=Hr.map(e=>{if(e.id===`OKEX`&&n.okx!=null)return{id:e.id,price:n.okx,updatedAt:t,latencyMs:n.latency.okx??null,mode:`live`};if(e.id===`BITGET`&&n.bitget!=null)return{id:e.id,price:n.bitget,updatedAt:t,latencyMs:n.latency.bitget??null,mode:`live`};if(e.id===`RC_INDEX`&&r!=null){let i=Gr(e.id,t,e.noiseBps);return{id:e.id,price:r*(1+(e.basisBps+i)/1e4),updatedAt:t,latencyMs:Math.round(((n.latency.okx??120)+(n.latency.bitget??120))/2),mode:n.okx!=null||n.bitget!=null?`live`:`derived`}}if(r==null)return{id:e.id,price:null,updatedAt:t,latencyMs:null,mode:`offline`,error:`no live anchors`};let i=Gr(e.id,t,e.noiseBps),a=Math.floor(t/6e4)%17==0&&(e.kind===`lp`||e.id.includes(`BINANCE`))?Gr(`${e.id}-stress`,t,22):0;return{id:e.id,price:r*(1+(e.basisBps+i+a)/1e4),updatedAt:t,latencyMs:Math.round(80+Math.abs(Gr(e.id,t,40))),mode:`derived`}}),a=Kr(i.filter(e=>e.price!=null&&e.mode!==`offline`).map(e=>e.price));return{quotes:i,health:i.map(n=>{let r=Hr.find(e=>e.id===n.id),i=null,o=`healthy`;if(n.price==null||n.mode===`offline`)o=`offline`,Jr.set(n.id,0);else if(t-n.updatedAt>e.staleAfterMs)o=`stale`;else if(a!=null){i=(n.price-a)/a*1e4;let t=Math.abs(i);o=t>=e.alertDeviationBps?`alert`:t>=e.watchDeviationBps?`watch`:`healthy`}let s=Jr.get(n.id)??0,c=o===`alert`||o===`watch`?s+1:0;return Jr.set(n.id,c),{...n,label:r.label,kind:r.kind,deviationBps:i,health:o,score:qr(o,i==null?null:Math.abs(i),n.latencyMs),consecutiveBreaches:c}}),composite:a,spot:n.spot,anchorsLive:{okx:n.okx!=null,bitget:n.bitget!=null,spot:n.spot!=null},tickAt:t}}function Xr(e,t,n,r,i=Date.now(),a=`en`){let o=e.filter(e=>e.health===`alert`),s=e.filter(e=>e.health===`alert`||e.health===`watch`),c=s.filter(e=>e.kind===`exchange`||e.kind===`exchange_index`),l=s.filter(e=>e.kind===`lp`),u=0;if(t!=null&&n.length){let e=[...n].reverse().find(e=>i-e.t>=3e5)??n[0];e&&(u=(t-e.px)/e.px*1e4)}let d=[...new Set([...o,...s].map(e=>e.id))],f=a===`zh-Hant`;return o.length>=r.minAlertSources?{shouldFire:!0,severity:o.length>=5||Math.abs(u)>=r.compositeMoveBps5m?`critical`:`alert`,reason:f?`${o.length} 個來源處於告警（需 ≥${r.minAlertSources}）`:`${o.length} sources in Alert (≥${r.minAlertSources} required)`,breachedSources:o.map(e=>e.id),compositeMoveBps5m:u}:c.length>=r.minExchangeWatch&&l.length>=r.minLpWatch?{shouldFire:!0,severity:`watch`,reason:f?`跨層級錯位：${c.length} 個交易所 + ${l.length} 個 LP 處於觀察/告警`:`Cross-tier dislocation: ${c.length} exchange + ${l.length} LP at Watch/Alert`,breachedSources:d,compositeMoveBps5m:u}:Math.abs(u)>=r.compositeMoveBps5m?{shouldFire:!0,severity:Math.abs(u)>=r.compositeMoveBps5m*1.5?`critical`:`alert`,reason:f?`綜合價 5 分鐘變動 ${u.toFixed(1)} bps（閾值 ${r.compositeMoveBps5m} bps）`:`Composite moved ${u.toFixed(1)} bps over 5m (threshold ${r.compositeMoveBps5m} bps)`,breachedSources:s.map(e=>e.id),compositeMoveBps5m:u}:{shouldFire:!1,severity:`watch`,reason:f?`未觸發`:`No trigger`,breachedSources:[],compositeMoveBps5m:u}}function Zr(e,t,n=Date.now()){return{id:`trg_${n}`,firedAt:n,severity:e.severity,reason:e.reason,breachedSources:e.breachedSources,compositePrice:t,compositeMoveBps5m:e.compositeMoveBps5m}}function Qr(e,t=ir){let[n,r]=(0,v.useState)(t),[i,a]=(0,v.useState)([]),[o,s]=(0,v.useState)(null),[c,l]=(0,v.useState)(null),[u,d]=(0,v.useState)(null),[f,p]=(0,v.useState)({okx:!1,bitget:!1,spot:!1}),[m,h]=(0,v.useState)(()=>Fr()),[g,_]=(0,v.useState)(``),[y,b]=(0,v.useState)(0),[x,S]=(0,v.useState)(!0),[C,w]=(0,v.useState)(null),[T,E]=(0,v.useState)(!1),[D,O]=(0,v.useState)(()=>ni()),ee=(0,v.useRef)(ni()),k=(0,v.useRef)(0),A=(0,v.useRef)(null),te=(0,v.useRef)(!1),ne=(0,v.useRef)(!1),j=(0,v.useRef)(e);j.current=e;let re=(0,v.useCallback)(async()=>{if(!te.current){te.current=!0;try{let e=await Yr(n),t=e.health;if(T&&e.composite!=null&&(t=e.health.map(t=>{if(t.kind!==`lp`&&t.id!==`BINANCE`&&t.id!==`BYBIT`)return t;let n=e.composite*(1+(t.kind===`lp`?.0022:.0018)),r=(n-e.composite)/e.composite*1e4;return{...t,price:n,deviationBps:r,health:`alert`,score:Math.max(10,t.score-40),consecutiveBreaches:t.consecutiveBreaches+1}})),a(t),s(e.composite),l(e.spot),d(e.tickAt),p(e.anchorsLive),w(null),e.composite!=null){if(!ne.current){ne.current=!0;let t=Fr().filter(t=>Lr(t)&&e.tickAt-t.createdAt<1728e5).map(t=>({t:t.createdAt,px:t.compositePrice,spot:e.spot??void 0}));ee.current=ti([...t,...ee.current])}ee.current=ti([...ee.current.filter(t=>e.tickAt-t.t<72e5),{t:e.tickAt,px:e.composite,spot:e.spot??void 0}]),O(ee.current),ri(ee.current)}let r=Xr(t,e.composite,ee.current,n,e.tickAt,j.current);if(_(r.reason),b(r.compositeMoveBps5m),r.shouldFire&&e.composite!=null){let i=e.tickAt-k.current,a=A.current!=null&&$r(r.severity)>$r(A.current);if(i>=n.cooldownMs||a||k.current===0){let n=await Ar({trigger:Zr(r,e.composite,e.tickAt),health:t,composite:e.composite,spot:e.spot,history:ee.current,lang:j.current});k.current=e.tickAt,A.current=r.severity,h(e=>{let t=[n,...e.filter(e=>e.id!==n.id)].slice(0,100);return Ir(t),t})}}}catch(e){w(e instanceof Error?e.message:`Tick failed`)}finally{te.current=!1}}},[T,n]);return(0,v.useEffect)(()=>{if(!x)return;re();let e=window.setInterval(()=>void re(),n.pollIntervalMs);return()=>window.clearInterval(e)},[x,n.pollIntervalMs,re]),{rules:n,setRules:r,health:i,composite:o,spot:c,tickAt:u,anchorsLive:f,briefings:m,archiveBriefing:(0,v.useCallback)(e=>{h(t=>{let n=zr(t,e);return Ir(n),n})},[]),unarchiveBriefing:(0,v.useCallback)(e=>{h(t=>{let n=Br(t,e);return Ir(n),n})},[]),lastTriggerReason:g,compositeMoveBps5m:y,polling:x,setPolling:S,error:C,forceStress:T,setForceStress:E,refresh:re,priceHistory:D}}function $r(e){return e===`watch`?1:e===`alert`?2:3}var ei=`xauusd-monitor-price-history-v1`;function ti(e){let t=new Map;for(let n of e){let e=Math.round(n.t/1e3)*1e3;t.set(e,n)}return[...t.values()].sort((e,t)=>e.t-t.t)}function ni(){try{let e=sessionStorage.getItem(ei);if(!e)return[];let t=JSON.parse(e);if(!Array.isArray(t))return[];let n=Date.now()-72e5;return t.filter(e=>e&&typeof e.t==`number`&&typeof e.px==`number`&&e.t>=n)}catch{return[]}}function ri(e){try{sessionStorage.setItem(ei,JSON.stringify(e.slice(-500)))}catch{}}function ii(e){return e===`critical`?`red`:e===`alert`?`yellow`:`green`}function ai(e){return`sev_${ii(e)}`}function oi(e){return`sevHint_${ii(e)}`}function si(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,year:`numeric`,month:`short`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`})}function ci(e){return`citationCat_${e}`}function li({severity:e,t,showHint:n=!1}){let r=ii(e);return(0,R.jsxs)(`div`,{className:`severity-badge tone-${r}`,children:[(0,R.jsx)(`span`,{className:`pill sev-${r}`,children:t(ai(e))}),n?(0,R.jsx)(`span`,{className:`sev-hint`,children:t(oi(e))}):null]})}function ui({citations:e,t}){return(0,R.jsx)(`div`,{className:`citation-groups`,children:[`price_api`,`venue`,`macro`,`news`,`positioning`].map(n=>{let r=e.filter(e=>e.category===n);return r.length?(0,R.jsxs)(`div`,{className:`citation-group`,children:[(0,R.jsx)(`h5`,{children:t(ci(n))}),(0,R.jsx)(`ul`,{className:`citation-list`,children:r.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`a`,{href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:e.label}),(0,R.jsx)(`div`,{className:`citation-url`,children:(0,R.jsx)(`a`,{href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:e.url})}),e.note?(0,R.jsx)(`div`,{className:`citation-note`,children:e.note}):null]},e.id))})]},n):null})})}function di({title:e,caption:t,lines:n}){return n.length?(0,R.jsxs)(`section`,{children:[(0,R.jsx)(`h4`,{children:e}),t?(0,R.jsx)(`p`,{className:`sub section-cap`,children:t}):null,(0,R.jsx)(`ul`,{children:n.map(e=>(0,R.jsx)(`li`,{children:e},e))})]}):null}function fi({briefing:e,mode:t,onArchive:n,onUnarchive:r}){let{t:i}=z(),[a,o]=(0,v.useState)(!1),s=e.citations?.length||e.sourcesConsulted?.length||0,c=(e.citations||[]).slice(0,2).map(e=>e.url),l=ii(e.severity),u=e.observations?.length?e.observations:e.why||[],d=e.causes?.length?e.causes:[];return(0,R.jsxs)(`article`,{className:`briefing tone-${l} ${a?`open`:`collapsed`}`,children:[(0,R.jsxs)(`div`,{className:`briefing-actions`,children:[t===`active`&&n?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:t=>{t.stopPropagation(),n(e.id)},children:i(`archiveAction`)}):null,t===`vault`&&r?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:t=>{t.stopPropagation(),r(e.id)},children:i(`unarchiveAction`)}):null]}),(0,R.jsxs)(`button`,{type:`button`,className:`briefing-toggle`,"aria-expanded":a,onClick:()=>o(e=>!e),children:[(0,R.jsxs)(`div`,{className:`briefing-toggle-row`,children:[(0,R.jsxs)(`header`,{children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(li,{severity:e.severity,t:i,showHint:!0}),(0,R.jsx)(`h3`,{style:{marginTop:8},children:e.title})]}),(0,R.jsxs)(`time`,{dateTime:new Date(e.createdAt).toISOString(),children:[si(e.createdAt),` SGT`,e.archivedAt?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`br`,{}),(0,R.jsxs)(`span`,{className:`archived-at`,children:[i(`archivedAtLabel`),`: `,si(e.archivedAt),` SGT`]})]}):null]})]}),(0,R.jsx)(`span`,{className:`fold-chevron ${a?`open`:``}`,"aria-hidden":!0,children:`▾`})]}),(0,R.jsxs)(`p`,{className:`sub briefing-summary`,children:[i(`trigger`),`: `,e.triggerReason,` · `,i(`composite`),` `,e.compositePrice.toFixed(2),` ·`,` `,i(`breached`),`: `,e.breachedSources.join(`, `)||`—`]}),a?null:(0,R.jsxs)(`p`,{className:`sub citation-preview`,children:[i(`citationCount`).replace(`{n}`,String(s)),c.length?(0,R.jsxs)(R.Fragment,{children:[` · `,(0,R.jsx)(`span`,{className:`mono`,children:c[0]})]}):null]}),(0,R.jsx)(`span`,{className:`fold-hint ${a?`is-open`:``}`,children:i(a?`collapseBriefing`:`expandBriefing`)})]}),a?(0,R.jsxs)(`div`,{className:`briefing-body`,id:`briefing-body-${e.id}`,children:[(0,R.jsx)(di,{title:i(`causesTitle`),caption:i(`causesSub`),lines:d}),(0,R.jsx)(di,{title:i(`observationsTitle`),caption:i(`observationsSub`),lines:u}),(0,R.jsxs)(`section`,{children:[(0,R.jsx)(`h4`,{children:i(`impactTitle`)}),(0,R.jsx)(`p`,{className:`sub section-cap`,children:i(`impactSub`)}),(0,R.jsx)(`ul`,{children:e.impact.slice(0,3).map(e=>(0,R.jsx)(`li`,{children:e},e))})]}),(0,R.jsxs)(`section`,{children:[(0,R.jsx)(`h4`,{children:i(`actionsTitle`)}),(0,R.jsx)(`p`,{className:`sub section-cap`,children:i(`actionsSub`)}),(0,R.jsx)(`ul`,{children:e.actions.slice(0,3).map(e=>(0,R.jsx)(`li`,{children:e},e))})]}),(0,R.jsxs)(`section`,{className:`citations-section`,children:[(0,R.jsx)(`h4`,{children:i(`citationsTitle`)}),(0,R.jsx)(`p`,{className:`sub`,style:{marginTop:0},children:i(`citationsSub`)}),e.citations?.length?(0,R.jsx)(ui,{citations:e.citations,t:i}):(0,R.jsx)(`ul`,{children:e.sourcesConsulted.map(e=>(0,R.jsx)(`li`,{children:e},e))})]}),(0,R.jsxs)(`div`,{className:`briefing-body-actions`,children:[t===`active`&&n?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:()=>n(e.id),children:i(`archiveAction`)}):null,t===`vault`&&r?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:()=>r(e.id),children:i(`unarchiveAction`)}):null,(0,R.jsx)(`button`,{type:`button`,className:`fold-hint is-open bottom-fold`,onClick:()=>o(!1),children:i(`collapseBriefing`)})]})]}):null]})}function pi(){let{t:e}=z();return(0,R.jsxs)(`div`,{className:`sev-legend`,"aria-label":e(`sevLegendTitle`),children:[(0,R.jsx)(`div`,{className:`sev-legend-title`,children:e(`sevLegendTitle`)}),[`critical`,`alert`,`watch`].map(t=>(0,R.jsxs)(`div`,{className:`sev-legend-row tone-${ii(t)}`,children:[(0,R.jsx)(`span`,{className:`pill sev-${ii(t)}`,children:e(ai(t))}),(0,R.jsx)(`span`,{children:e(oi(t))})]},t))]})}function mi({briefings:e,onArchive:t}){let{t:n,lang:r}=z(),i=e.filter(e=>!e.lang||e.lang===r),a=i.filter(Lr),o=i.filter(Rr).length;return(0,R.jsxs)(`div`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:n(`archiveTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:n(`archiveSub`)}),o>0?(0,R.jsx)(`p`,{className:`sub archived-count`,children:n(`archivedCount`).replace(`{n}`,String(o))}):null,(0,R.jsx)(pi,{}),a.length===0?(0,R.jsx)(`p`,{className:`sub`,children:n(`archiveEmpty`)}):a.map(e=>(0,R.jsx)(fi,{briefing:e,mode:`active`,onArchive:t},e.id))]})}function hi({briefings:e,onUnarchive:t}){let{t:n,lang:r}=z(),i=e.filter(e=>!e.lang||e.lang===r).filter(Rr).slice().sort((e,t)=>(t.archivedAt??0)-(e.archivedAt??0));return(0,R.jsxs)(`div`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:n(`vaultTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:n(`vaultSub`)}),(0,R.jsx)(pi,{}),i.length===0?(0,R.jsx)(`p`,{className:`sub`,children:n(`vaultEmpty`)}):i.map(e=>(0,R.jsx)(fi,{briefing:e,mode:`vault`,onUnarchive:t},e.id))]})}var gi=6e3,_i=8e3;function vi(e){return e.category===`price_api`?`price`:e.category===`venue`?`venue`:e.category===`news`?`news`:e.category===`macro`?e.id.startsWith(`fed-`)||e.url.includes(`federalreserve.gov`)?`policy`:`macro`:null}function yi(e){return e.includes(`/api/`)||e.includes(`api.`)||e.includes(`query1.finance.yahoo.com`)||e.endsWith(`.json`)||e.includes(`ne-press.json`)?`json`:`http`}function bi(e){let t=yr(e).map(e=>{let t=vi(e);return t?{id:e.id,kind:t,en:e.label,zh:e.label,url:e.url,check:yi(e.url)}:null}).filter(e=>e!=null),n=new Set,r=[];for(let e of t)n.has(e.id)||n.has(e.url)||(n.add(e.id),n.add(e.url),r.push(e));return r}function xi(e,t,n){return{id:e.id,label:t===`zh-Hant`?e.zh:e.en,url:e.url,kind:e.kind,check:n.check,status:n.status,latencyMs:n.latencyMs,detail:n.detail,checkedAt:n.checkedAt}}async function Si(e,t){let n=performance.now(),r=Date.now();if(e.check===`json`)try{let i=new AbortController,a=setTimeout(()=>i.abort(),1e4),o=await fetch(e.url,{signal:i.signal,cache:`no-store`,mode:`cors`});clearTimeout(a);let s=Math.round(performance.now()-n);if(!o.ok)return o.status===401||o.status===403||o.status===429?Ci(e,t,n,r,`HTTP ${o.status} → opaque`):xi(e,t,{check:e.check,status:o.status>=500?`down`:`degraded`,latencyMs:s,detail:`HTTP ${o.status}`,checkedAt:r});await o.json();let c=s>gi;return xi(e,t,{check:e.check,status:c?`degraded`:`ok`,latencyMs:s,detail:c?t===`zh-Hant`?`JSON 可讀但偏慢（${s}ms）`:`JSON readable but slow (${s}ms)`:t===`zh-Hant`?`JSON 可讀、CORS 正常`:`JSON readable, CORS ok`,checkedAt:r})}catch(i){try{return await Ci(e,t,n,r,i instanceof Error?i.message:`cors failed`)}catch{return xi(e,t,{check:e.check,status:`down`,latencyMs:null,detail:i instanceof Error?i.message:`failed`,checkedAt:r})}}try{let i=new AbortController,a=setTimeout(()=>i.abort(),1e4),o=await fetch(e.url,{signal:i.signal,cache:`no-store`,mode:`cors`,method:`GET`});clearTimeout(a);let s=Math.round(performance.now()-n);if(!o.ok)return o.status===401||o.status===403||o.status===429?Ci(e,t,n,r,`HTTP ${o.status} → opaque`):xi(e,t,{check:e.check,status:o.status>=500?`down`:`degraded`,latencyMs:s,detail:`HTTP ${o.status}`,checkedAt:r});let c=s>_i;return xi(e,t,{check:e.check,status:c?`degraded`:`ok`,latencyMs:s,detail:c?t===`zh-Hant`?`HTTP 可讀但偏慢（${s}ms）`:`HTTP readable but slow (${s}ms)`:t===`zh-Hant`?`HTTP 可讀`:`HTTP readable`,checkedAt:r})}catch{return Ci(e,t,n,r)}}async function Ci(e,t,n,r,i){let a=new AbortController,o=setTimeout(()=>a.abort(),1e4);try{return await fetch(e.url,{signal:a.signal,cache:`no-store`,mode:`no-cors`,method:`GET`}),clearTimeout(o),xi(e,t,{check:`cors_opaque`,status:`ok`,latencyMs:Math.round(performance.now()-n),detail:t===`zh-Hant`?`網址可達（瀏覽器 CORS 無法讀正文${i?`；${i}`:``}）`:`URL reachable (browser CORS cannot read body${i?`; ${i}`:``})`,checkedAt:r})}catch(n){return clearTimeout(o),e.kind===`venue`||e.kind===`news`?xi(e,t,{check:`cors_opaque`,status:`degraded`,latencyMs:null,detail:t===`zh-Hant`?`來源已列入目錄；瀏覽器自動化探測被擋，請手動開啟核對`:`Listed in catalog; browser automation blocked — open manually to verify`,checkedAt:r}):xi(e,t,{check:e.check,status:`down`,latencyMs:null,detail:n instanceof Error?n.message:`unreachable`,checkedAt:r})}}async function wi(e){let t=bi(e);return Promise.all(t.map(t=>Si(t,e)))}function Ti(e){return e?new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`}):`—`}function Ei({title:e,sub:t,count:n,defaultOpen:r,children:i}){let[a,o]=(0,v.useState)(r);return(0,R.jsxs)(`div`,{className:`info-group ${a?`open`:`collapsed`}`,children:[(0,R.jsxs)(`button`,{type:`button`,className:`info-group-toggle`,"aria-expanded":a,onClick:()=>o(e=>!e),children:[(0,R.jsxs)(`h3`,{children:[e,` `,n==null?null:(0,R.jsxs)(`span`,{className:`kind-count`,children:[`(`,n,`)`]})]}),(0,R.jsx)(`span`,{className:`fold-chevron ${a?`open`:``}`,"aria-hidden":!0,children:`▾`})]}),a?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`p`,{className:`sub`,children:t}),i]}):null]})}function Di({monitorHealth:e}){let{t,lang:n}=z(),[r,i]=(0,v.useState)([]),[a,o]=(0,v.useState)(!1),[s,c]=(0,v.useState)(()=>typeof window<`u`&&window.matchMedia(`(max-width: 720px)`).matches);(0,v.useEffect)(()=>{let e=window.matchMedia(`(max-width: 720px)`),t=()=>c(e.matches);return t(),e.addEventListener(`change`,t),()=>e.removeEventListener(`change`,t)},[]);let l=(0,v.useCallback)(async()=>{o(!0);try{let e=await wi(n);i(e)}finally{o(!1)}},[n]);(0,v.useEffect)(()=>{l();let e=window.setInterval(()=>void l(),6e4);return()=>window.clearInterval(e)},[l]);let u=[`price`,`venue`,`macro`,`policy`,`news`],d=(0,v.useMemo)(()=>({ok:r.filter(e=>e.status===`ok`).length,degraded:r.filter(e=>e.status===`degraded`).length,down:r.filter(e=>e.status===`down`).length,total:r.length}),[r]),f=e=>t(e===`json`?`checkJson`:e===`cors_opaque`?`checkOpaque`:`checkHttp`);return(0,R.jsxs)(`div`,{className:`panel`,id:`info-sources`,children:[(0,R.jsx)(`h2`,{children:t(`infoSourcesTitle`)}),(0,R.jsx)(`p`,{className:`sub desktop-copy`,children:t(`infoSourcesSub`)}),(0,R.jsx)(`p`,{className:`sub mobile-copy`,children:t(`infoSourcesSubShort`)}),(0,R.jsxs)(`div`,{className:`info-summary`,children:[(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`infoTotal`)}),(0,R.jsx)(`div`,{className:`value`,children:d.total||`—`})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`probe_ok`)}),(0,R.jsx)(`div`,{className:`value`,children:d.ok})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`probe_degraded`)}),(0,R.jsx)(`div`,{className:`value`,children:d.degraded})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`probe_down`)}),(0,R.jsx)(`div`,{className:`value`,children:d.down})]})]}),(0,R.jsx)(`div`,{className:`toolbar`,children:(0,R.jsx)(`button`,{type:`button`,className:`primary`,onClick:()=>void l(),disabled:a,children:t(a?`probing`:`probeNow`)})}),e&&e.length>0?(0,R.jsx)(Ei,{title:t(`infoKind_monitor`),sub:t(`infoKind_monitorSub`),count:e.length,defaultOpen:!s,children:(0,R.jsx)(`div`,{className:`info-cards`,children:e.map(e=>(0,R.jsxs)(`article`,{className:`info-card status-${e.health===`healthy`?`ok`:e.health===`watch`?`degraded`:`down`}`,children:[(0,R.jsxs)(`header`,{children:[(0,R.jsxs)(`strong`,{children:[e.label,` · `,e.id]}),(0,R.jsx)(`span`,{className:`pill ${e.health}`,children:e.health})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`colPrice`)}),(0,R.jsx)(`span`,{className:`mono`,children:e.price==null?`—`:e.price.toFixed(2)})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`colDev`)}),(0,R.jsx)(`span`,{className:`mono`,children:e.deviationBps==null?`—`:`${e.deviationBps>=0?`+`:``}${e.deviationBps.toFixed(1)}`})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`colMode`)}),(0,R.jsx)(`span`,{className:`mono`,children:e.mode})]}),(0,R.jsxs)(`div`,{className:`citation-note`,children:[t(`infoMonitorCheck`),`: score `,e.score,` ·`,` `,e.latencyMs==null?`—`:`${Math.round(e.latencyMs)}ms`]})]},e.id))})}):null,u.map(e=>{let n=r.filter(t=>t.kind===e);return n.length?(0,R.jsx)(Ei,{title:t(`infoKind_${e}`),sub:t(`infoKind_${e}Sub`),count:n.length,defaultOpen:!s&&(e===`price`||e===`news`),children:(0,R.jsx)(`div`,{className:`info-cards`,children:n.map(e=>(0,R.jsxs)(`article`,{className:`info-card status-${e.status}`,children:[(0,R.jsxs)(`header`,{children:[(0,R.jsx)(`strong`,{children:e.label}),(0,R.jsx)(`span`,{className:`pill ${e.status===`ok`?`healthy`:e.status===`degraded`?`watch`:`alert`}`,children:t(`probe_${e.status}`)})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`infoCheckMethod`)}),(0,R.jsx)(`span`,{children:f(e.check)})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`colLatency`)}),(0,R.jsx)(`span`,{className:`mono`,children:e.latencyMs==null?`—`:`${e.latencyMs}ms`})]}),(0,R.jsxs)(`div`,{className:`source-row`,children:[(0,R.jsx)(`span`,{children:t(`infoCheckedAt`)}),(0,R.jsxs)(`span`,{className:`mono`,children:[Ti(e.checkedAt),` SGT`]})]}),e.detail?(0,R.jsx)(`div`,{className:`citation-note`,children:e.detail}):null,(0,R.jsx)(`a`,{className:`info-link`,href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:e.url})]},e.id))})},e):null})]})}function Oi(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,hour:`2-digit`,minute:`2-digit`,second:`2-digit`})}function ki(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,hour:`2-digit`,minute:`2-digit`})}function Ai(e){let{t,lang:n}=z(),{history:r,briefings:i,composite:a,spot:o}=e,[s,c]=(0,v.useState)(null),l=(0,v.useMemo)(()=>i.filter(e=>Lr(e)&&(!e.lang||e.lang===n)).slice(0,40),[i,n]),u=(0,v.useMemo)(()=>{let e=Date.now(),t=l.filter(t=>e-t.createdAt<1728e5).map(e=>({t:e.createdAt,px:e.compositePrice,spot:o??void 0})),n=new Map;for(let e of[...t,...r]){let t=Math.round(e.t/1e3)*1e3,r=n.get(t);n.set(t,r?{...r,...e,px:e.px}:e)}let i=[...n.values()].sort((e,t)=>e.t-t.t);if(i.length<2&&r.length<2&&t.length<1)return null;let s=i;if(s.length<2){let t=s[0]??{t:e,px:a??3900,spot:o??void 0};s=[{t:t.t-3e5,px:t.px*.9994,spot:t.spot},t,{t:Math.max(t.t+6e4,e),px:a??t.px,spot:o??t.spot}]}let c=s.map(e=>e.t),u=l.map(e=>e.createdAt),d=Math.min(...c,...u,e-3e5),f=Math.max(...c,...u,e),p=s.flatMap(e=>[e.px,e.spot??e.px]),m=Math.min(...p),h=Math.max(...p),g=Math.max(1,f-d),_=Math.max(.05,(h-m)*1.12),v=m-_*.06,y=e=>48+(e-d)/g*578,b=e=>18+(1-(e-v)/_)*194,x=s.map((e,t)=>`${t===0?`M`:`L`} ${y(e.t).toFixed(1)} ${b(e.px).toFixed(1)}`).join(` `),S=s.filter(e=>e.spot!=null);return{compositePath:x,spotPath:S.length>1?S.map((e,t)=>`${t===0?`M`:`L`} ${y(e.t).toFixed(1)} ${b(e.spot).toFixed(1)}`).join(` `):``,markers:l.filter(e=>e.createdAt>=d-6e4&&e.createdAt<=f+6e4).map(e=>{let t=s.reduce((t,n)=>Math.abs(n.t-e.createdAt)<Math.abs(t.t-e.createdAt)?n:t),n=y(e.createdAt),r=b(t.px);return{briefing:e,x:n,y:r,xPct:n/640*100,yPct:r/248*100,label:ki(e.createdAt)}}),ticks:[0,.5,1].map(e=>{let t=d+g*e;return{t,x:y(t),label:ki(t)}}),minY:v,maxY:v+_,pointCount:s.length}},[l,r,a,o]),d=(e,n)=>{let r=ii(e.briefing.severity);c({xPct:e.xPct,yPct:e.yPct,title:e.briefing.title,severity:r,pinned:n,lines:[`${t(ai(e.briefing.severity))} · ${Oi(e.briefing.createdAt)} SGT`,`${t(`composite`)} ${e.briefing.compositePrice.toFixed(2)}`,e.briefing.triggerReason,`${t(`breached`)}: ${e.briefing.breachedSources.join(`, `)||`—`}`]})};return u?(0,R.jsxs)(`div`,{className:`panel chart-panel`,id:`price-chart`,children:[(0,R.jsxs)(`div`,{className:`chart-heading`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h2`,{children:t(`chartTitle`)}),(0,R.jsx)(`p`,{className:`sub desktop-copy`,children:t(`chartSub`)}),(0,R.jsx)(`p`,{className:`sub mobile-copy`,children:t(`chartSubShort`)})]}),(0,R.jsxs)(`span`,{className:`pill healthy chart-live`,children:[(0,R.jsx)(`span`,{className:`pulse`}),t(`chartLive`),a==null?``:` · ${a.toFixed(2)}`]})]}),(0,R.jsxs)(`div`,{className:`chart-legend`,children:[(0,R.jsxs)(`span`,{children:[(0,R.jsx)(`i`,{className:`swatch composite`}),` `,t(`composite`),a==null?``:` ${a.toFixed(2)}`]}),(0,R.jsxs)(`span`,{children:[(0,R.jsx)(`i`,{className:`swatch spot`}),` `,t(`spotXau`),o==null?``:` ${o.toFixed(2)}`]}),(0,R.jsxs)(`span`,{children:[(0,R.jsx)(`i`,{className:`swatch briefing`}),` `,t(`chartBriefingMark`),` (`,u.markers.length,`)`]})]}),(0,R.jsxs)(`div`,{className:`chart-wrap`,children:[(0,R.jsxs)(`svg`,{viewBox:`0 0 640 248`,className:`price-chart`,role:`img`,"aria-label":t(`chartTitle`),children:[(0,R.jsx)(`line`,{x1:48,y1:212,x2:626,y2:212,className:`axis`}),(0,R.jsx)(`line`,{x1:48,y1:18,x2:48,y2:212,className:`axis`}),u.ticks.map(e=>(0,R.jsxs)(`g`,{children:[(0,R.jsx)(`line`,{x1:e.x,y1:18,x2:e.x,y2:212,className:`grid`}),(0,R.jsx)(`text`,{x:e.x,y:236,textAnchor:`middle`,className:`axis-label`,children:e.label})]},e.t)),(0,R.jsx)(`path`,{d:u.compositePath,className:`line-composite`}),u.spotPath?(0,R.jsx)(`path`,{d:u.spotPath,className:`line-spot`}):null,u.markers.map(e=>(0,R.jsxs)(`g`,{className:`briefing-mark`,children:[(0,R.jsx)(`line`,{x1:e.x,y1:18,x2:e.x,y2:212,className:`briefing-guide`}),(0,R.jsx)(`circle`,{cx:e.x,cy:e.y,r:14,className:`briefing-hit`,onMouseEnter:()=>d(e,s?.pinned??!1),onMouseLeave:()=>{s?.pinned||c(null)},onClick:t=>{t.stopPropagation(),s?.pinned&&s.title===e.briefing.title?c(null):d(e,!0)},onTouchEnd:t=>{t.preventDefault(),s?.pinned&&s.title===e.briefing.title?c(null):d(e,!0)}}),(0,R.jsx)(`circle`,{cx:e.x,cy:e.y,r:6,className:`briefing-dot tone-${ii(e.briefing.severity)}`}),(0,R.jsx)(`text`,{x:e.x,y:e.y-10,textAnchor:`middle`,className:`mark-time`,children:e.label})]},e.briefing.id)),(0,R.jsx)(`text`,{x:8,y:24,className:`axis-label`,children:u.maxY.toFixed(1)}),(0,R.jsx)(`text`,{x:8,y:208,className:`axis-label`,children:u.minY.toFixed(1)})]}),s?(0,R.jsxs)(`div`,{className:`chart-tooltip severity-${s.severity}`,style:{left:`${Math.min(72,Math.max(4,s.xPct+2))}%`,top:`${Math.min(62,Math.max(4,s.yPct-8))}%`},onClick:()=>c(null),children:[(0,R.jsxs)(`div`,{className:`tip-top`,children:[(0,R.jsx)(`span`,{className:`pill sev-${s.severity}`,children:t(`sev_${s.severity}`)}),s.pinned?(0,R.jsx)(`span`,{className:`tip-pin`,children:n===`zh-Hant`?`已固定`:`pinned`}):null]}),(0,R.jsx)(`strong`,{children:s.title}),s.lines.map(e=>(0,R.jsx)(`div`,{children:e},e)),(0,R.jsx)(`div`,{className:`tip-hint`,children:n===`zh-Hant`?`點標記固定 tooltip；再點關閉`:`Tap mark to pin tooltip; tap again to close`})]}):null]}),u.markers.length===0?(0,R.jsx)(`p`,{className:`sub chart-empty-marks`,children:t(`chartNoMarks`)}):(0,R.jsx)(`ul`,{className:`chart-mark-list`,children:u.markers.slice(0,6).map(e=>(0,R.jsx)(`li`,{children:(0,R.jsxs)(`button`,{type:`button`,className:`mark-chip`,onClick:()=>d(e,!0),children:[(0,R.jsx)(`span`,{className:`pill sev-${ii(e.briefing.severity)}`,children:t(ai(e.briefing.severity))}),(0,R.jsxs)(`span`,{className:`mono`,children:[e.label,` SGT`]}),(0,R.jsx)(`span`,{className:`mark-chip-title`,children:e.briefing.title})]})},e.briefing.id))})]}):(0,R.jsxs)(`div`,{className:`panel chart-panel`,id:`price-chart`,children:[(0,R.jsx)(`h2`,{children:t(`chartTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:t(`chartEmpty`)})]})}function ji(e){return e==null||!Number.isFinite(e)?`—`:e.toFixed(2)}function Mi(e){return e==null||!Number.isFinite(e)?`—`:`${e>=0?`+`:``}${e.toFixed(1)}`}function Ni(e,t=!1){return e?t?new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`}):new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}):`—`}function Pi(e){let{t}=z(),{health:n,composite:r,spot:i,tickAt:a,compositeMoveBps5m:o,lastTriggerReason:s,anchorsLive:c,polling:l,setPolling:u,forceStress:d,setForceStress:f,refresh:p,error:m,priceHistory:h,briefings:g}=e,_=n.length===0?0:Math.round(n.reduce((e,t)=>e+t.score,0)/n.length),v=n.filter(e=>e.health===`alert`).length,y=n.filter(e=>e.mode===`live`).length,b=e=>t(e===`exchange`?`kindExchange`:e===`exchange_index`?`kindExchangeIndex`:e===`lp`?`kindLp`:`kindComposite`),x=e=>t(e===`healthy`?`healthHealthy`:e===`watch`?`healthWatch`:e===`alert`?`healthAlert`:e===`stale`?`healthStale`:`healthOffline`),S=e=>t(e===`live`?`modeLive`:e===`derived`?`modeDerived`:`modeOffline`);return(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`div`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:t(`healthTitle`)}),(0,R.jsx)(`p`,{className:`sub desktop-copy`,children:t(`healthSub`)}),(0,R.jsx)(`p`,{className:`sub mobile-copy health-sub-short`,children:t(`healthSubShort`)}),(0,R.jsxs)(`div`,{className:`mobile-jump mobile-only`,"aria-label":`Jump`,children:[(0,R.jsx)(`a`,{href:`#price-chart`,children:t(`jumpChart`)}),(0,R.jsx)(`a`,{href:`#info-sources`,children:t(`jumpSources`)})]}),(0,R.jsxs)(`div`,{className:`toolbar`,children:[(0,R.jsxs)(`span`,{className:`pill healthy status-pill`,style:{gap:8},children:[l?(0,R.jsx)(`span`,{className:`pulse`}):null,t(l?`livePolling`:`paused`)]}),(0,R.jsx)(`button`,{type:`button`,className:`primary`,onClick:()=>p(),children:t(`refreshNow`)}),(0,R.jsx)(`button`,{type:`button`,onClick:()=>u(!l),children:t(l?`pause`:`resume`)}),(0,R.jsx)(`button`,{type:`button`,className:d?`primary`:`ghost`,onClick:()=>f(!d),children:t(d?`stressOn`:`stressOff`)})]}),m?(0,R.jsxs)(`p`,{className:`sub`,style:{color:`var(--critical)`},children:[t(`feedError`),`: `,m]}):null,(0,R.jsxs)(`div`,{className:`stats`,children:[(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`composite`)}),(0,R.jsx)(`div`,{className:`value`,children:ji(r)})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`spotXau`)}),(0,R.jsx)(`div`,{className:`value`,children:ji(i)})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`move5m`)}),(0,R.jsxs)(`div`,{className:`value`,children:[Mi(o),` bps`]})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`healthAvg`)}),(0,R.jsx)(`div`,{className:`value`,children:_})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`alertsLive`)}),(0,R.jsxs)(`div`,{className:`value`,children:[v,` / `,y]})]}),(0,R.jsxs)(`div`,{className:`stat`,children:[(0,R.jsx)(`div`,{className:`label`,children:t(`lastTick`)}),(0,R.jsxs)(`div`,{className:`value tick-value`,children:[(0,R.jsx)(`span`,{className:`desktop-copy`,children:Ni(a)}),(0,R.jsx)(`span`,{className:`mobile-copy`,children:Ni(a,!0)})]})]})]}),(0,R.jsxs)(`p`,{className:`sub trigger-line`,children:[t(`triggerEvaluator`),`: `,(0,R.jsx)(`strong`,{children:s||t(`waitingEval`)}),(0,R.jsxs)(`span`,{className:`anchor-line`,children:[t(`anchors`),` — OKX `,c.okx?`●`:`○`,` · Bitget `,c.bitget?`●`:`○`,` `,`· Spot `,c.spot?`●`:`○`]})]}),(0,R.jsx)(`div`,{className:`table-wrap desktop-only`,children:(0,R.jsxs)(`table`,{children:[(0,R.jsx)(`thead`,{children:(0,R.jsxs)(`tr`,{children:[(0,R.jsx)(`th`,{children:t(`colSource`)}),(0,R.jsx)(`th`,{children:t(`colKind`)}),(0,R.jsx)(`th`,{children:t(`colPrice`)}),(0,R.jsx)(`th`,{children:t(`colDev`)}),(0,R.jsx)(`th`,{children:t(`colHealth`)}),(0,R.jsx)(`th`,{children:t(`colScore`)}),(0,R.jsx)(`th`,{children:t(`colMode`)}),(0,R.jsx)(`th`,{children:t(`colLatency`)})]})}),(0,R.jsx)(`tbody`,{children:n.map(e=>(0,R.jsxs)(`tr`,{children:[(0,R.jsx)(`td`,{children:(0,R.jsx)(`strong`,{children:e.label})}),(0,R.jsx)(`td`,{children:b(e.kind)}),(0,R.jsx)(`td`,{className:`mono`,children:ji(e.price)}),(0,R.jsx)(`td`,{className:`mono`,children:Mi(e.deviationBps)}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`span`,{className:`pill ${e.health}`,children:x(e.health)})}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`div`,{className:`bar`,title:`${e.score}`,children:(0,R.jsx)(`span`,{style:{width:`${e.score}%`}})})}),(0,R.jsx)(`td`,{children:S(e.mode)}),(0,R.jsx)(`td`,{className:`mono`,children:e.latencyMs==null?`—`:`${Math.round(e.latencyMs)}ms`})]},e.id))})]})}),(0,R.jsx)(`div`,{className:`source-cards mobile-only`,children:n.map(e=>(0,R.jsxs)(`article`,{className:`source-card tone-${e.health}`,children:[(0,R.jsxs)(`header`,{children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`strong`,{children:e.label}),(0,R.jsxs)(`div`,{className:`source-meta`,children:[b(e.kind),` · `,S(e.mode)]})]}),(0,R.jsx)(`span`,{className:`pill ${e.health}`,children:x(e.health)})]}),(0,R.jsxs)(`div`,{className:`metric-grid`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`span`,{className:`metric-label`,children:t(`colPrice`)}),(0,R.jsx)(`span`,{className:`mono metric-value`,children:ji(e.price)})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`span`,{className:`metric-label`,children:t(`colDev`)}),(0,R.jsx)(`span`,{className:`mono metric-value`,children:Mi(e.deviationBps)})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`span`,{className:`metric-label`,children:t(`colScore`)}),(0,R.jsx)(`span`,{className:`mono metric-value`,children:e.score}),(0,R.jsx)(`div`,{className:`bar`,children:(0,R.jsx)(`span`,{style:{width:`${e.score}%`}})})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`span`,{className:`metric-label`,children:t(`colLatency`)}),(0,R.jsx)(`span`,{className:`mono metric-value`,children:e.latencyMs==null?`—`:`${Math.round(e.latencyMs)}ms`})]})]})]},e.id))})]}),(0,R.jsx)(Ai,{history:h,briefings:g,composite:r,spot:i}),(0,R.jsx)(Di,{monitorHealth:n})]})}var Fi=`xauusd-hourly-scan-reports-v1`,Ii=36e5,Li=`https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?interval=1m&range=1d`,Ri=`https://query1.finance.yahoo.com/v8/finance/chart/%5ETNX?interval=1m&range=1d`,zi=`https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d`,Bi=`https://www.federalreserve.gov/json/ne-press.json`,Vi=`https://api.gold-api.com/price/XAU`,Hi=`https://fapi.binance.com/fapi/v1/ticker/price?symbol=XAUUSDT`,Ui=`https://fapi.binance.com/fapi/v1/premiumIndex?symbol=XAUUSDT`,Wi=`https://fapi.binance.com/fapi/v1/klines?symbol=XAUUSDT&interval=1h&limit=36`,Gi=`https://www.okx.com/api/v5/market/ticker?instId=XAU-USDT-SWAP`,Ki=`https://www.okx.com/api/v5/public/funding-rate?instId=XAU-USDT-SWAP`,qi=`https://www.okx.com/api/v5/market/candles?instId=XAU-USDT-SWAP&bar=1H&limit=36`,Ji=`https://api.bitget.com/api/v2/mix/market/ticker?productType=USDT-FUTURES&symbol=XAUUSDT`,Yi=`https://www.tradingview.com/chart/?symbol=BINANCE%3AXAUUSDT.P`,Xi=`https://www.tradingview.com/chart/?symbol=OKX%3AXAUUSDT.P`,Zi=`https://www.kitco.com/charts/gold`,Qi=`https://www.bitget.com/support`,$i={"User-Agent":`Mozilla/5.0 (compatible; VE-RiskDesk/1.0; +https://quote-ai-troubleshooting-bot.vercel.app)`,Accept:`text/html,application/xhtml+xml,*/*;q=0.8`};function ea(e){return e===404||e===410}async function ta(e,t=8e3){let n=(e||``).trim();if(!/^https?:\/\//i.test(n))return null;try{let e=new AbortController,r=setTimeout(()=>e.abort(),t),i=await fetch(n,{method:`HEAD`,redirect:`follow`,signal:e.signal,headers:$i,cache:`no-store`});return(i.status===405||i.status===501||i.status===403)&&(i=await fetch(n,{method:`GET`,redirect:`follow`,signal:e.signal,headers:$i,cache:`no-store`})),clearTimeout(r),i.status}catch{return null}}function na(e,t=``){let n=e||``,r=t.toLowerCase();return/okx\.com/i.test(n)&&/trade|swap/i.test(n)?Xi:/kitco\.com/i.test(n)?/\/news\//i.test(n)||r.startsWith(`kitco-`)?`https://www.kitco.com/news/category/metals`:Zi:/bitget\.com/i.test(n)&&/support|announc/i.test(n)?Qi:/bitget\.com/i.test(n)?`https://www.bitget.com/futures/usdt/XAUUSDT`:/binance\.com/i.test(n)&&/fapi|\bapi\b/i.test(n)?Yi:/binance\.com/i.test(n)?`https://www.binance.com/en/futures/XAUUSDT`:/bybit\.com/i.test(n)?`https://www.bybit.com/trade/usdt/XAUUSDT`:/federalreserve\.gov/i.test(n)?`https://www.federalreserve.gov/newsevents/pressreleases.htm`:/ecb\.europa\.eu/i.test(n)?`https://www.ecb.europa.eu/press/pr/html/index.en.html`:/treasury\.gov/i.test(n)?`https://home.treasury.gov/news/press-releases`:/imf\.org/i.test(n)?`https://www.imf.org/en/News`:/bis\.org/i.test(n)?`https://www.bis.org/`:/bls\.gov/i.test(n)?`https://www.bls.gov/`:/coindesk\.com/i.test(n)?`https://www.coindesk.com/markets/`:/theblock\.co/i.test(n)?`https://www.theblock.co/latest`:/cointelegraph\.com/i.test(n)?`https://cointelegraph.com/tags/markets`:/decrypt\.co/i.test(n)?`https://decrypt.co/news`:/gold\.org/i.test(n)?`https://www.gold.org/goldhub`:/caixinglobal\.com/i.test(n)?`https://www.caixinglobal.com/`:/fred\.stlouisfed\.org|stlouisfed\.org/i.test(n)?`https://fred.stlouisfed.org/`:/tradingview\.com/i.test(n)&&/BINANCE/i.test(n)?Yi:/tradingview\.com/i.test(n)?Xi:null}async function ra(e,t=``){let n=(e||``).trim();if(!n)return null;let r=await ta(n);if(!ea(r))return{url:n,status:r,rewritten:!1};let i=na(n,t);if(!i||i===n)return null;let a=await ta(i);return ea(a)?null:{url:i,status:a,rewritten:!0}}function ia(e,t){switch(e){case`binance-ticker`:case`binance-candles`:case`binance-funding`:return Yi;case`okx-ticker`:case`okx-candles`:case`okx-funding`:return Xi;case`bitget-ticker`:return`https://www.bitget.com/futures/usdt/XAUUSDT`;case`gold-api`:return Zi;case`yahoo-gc`:return`https://finance.yahoo.com/quote/GC=F`;case`yahoo-dxy`:return`https://finance.yahoo.com/quote/DX-Y.NYB`;case`yahoo-tnx`:return`https://finance.yahoo.com/quote/%5ETNX`;case`fed-press-json`:return`https://www.federalreserve.gov/newsevents/pressreleases.htm`;default:return/\/api\/|query1\.finance\.yahoo|gold-api\.com|ne-press\.json/i.test(t)?`https://quote-ai-troubleshooting-bot.vercel.app/#/market`:t}}var B=[{id:`binance-ticker`,kind:`api`,url:Hi,linkUrl:Yi,captionEn:`Binance XAUUSDT.P K-line (TradingView)`,captionZh:`Binance XAUUSDT.P K线（TradingView）`,json:!0},{id:`binance-candles`,kind:`price`,url:Wi,linkUrl:Yi,captionEn:`Binance XAUUSDT.P 1H K-line (TradingView)`,captionZh:`Binance XAUUSDT.P 1H K线（TradingView）`,json:!0},{id:`binance-funding`,kind:`indicator`,url:Ui,linkUrl:Yi,captionEn:`Binance XAUUSDT.P funding / K-line (TradingView)`,captionZh:`Binance XAUUSDT.P 资金费率／K线（TradingView）`,json:!0},{id:`okx-ticker`,kind:`api`,url:Gi,linkUrl:Xi,captionEn:`OKX XAUUSDT.P K-line (TradingView · backup)`,captionZh:`OKX XAUUSDT.P K线（TradingView · 备用）`,json:!0},{id:`okx-candles`,kind:`price`,url:qi,linkUrl:Xi,captionEn:`OKX XAUUSDT.P 1H K-line (TradingView · backup)`,captionZh:`OKX XAUUSDT.P 1H K线（TradingView · 备用）`,json:!0},{id:`okx-funding`,kind:`indicator`,url:Ki,linkUrl:Xi,captionEn:`OKX XAUUSDT.P funding / K-line (TradingView · backup)`,captionZh:`OKX XAUUSDT.P 资金费率／K线（TradingView · 备用）`,json:!0},{id:`bitget-ticker`,kind:`api`,url:Ji,linkUrl:`https://www.bitget.com/futures/usdt/XAUUSDT`,captionEn:`Bitget XAUUSDT perpetual / K-line`,captionZh:`Bitget XAUUSDT 永续／K线`,json:!0},{id:`gold-api`,kind:`price`,url:Vi,linkUrl:Zi,captionEn:`Kitco gold spot price`,captionZh:`Kitco 黄金现货价`,json:!0},{id:`yahoo-gc`,kind:`price`,url:zi,linkUrl:`https://finance.yahoo.com/quote/GC=F`,captionEn:`Yahoo COMEX gold GC=F chart`,captionZh:`Yahoo COMEX 黄金 GC=F 行情`,json:!0},{id:`yahoo-dxy`,kind:`macro`,url:Li,linkUrl:`https://finance.yahoo.com/quote/DX-Y.NYB`,captionEn:`Yahoo Dollar Index chart`,captionZh:`Yahoo 美元指数行情`,json:!0},{id:`yahoo-tnx`,kind:`macro`,url:Ri,linkUrl:`https://finance.yahoo.com/quote/%5ETNX`,captionEn:`Yahoo US 10Y yield chart`,captionZh:`Yahoo 美债10年收益率行情`,json:!0},{id:`fed-press-json`,kind:`announcement`,url:Bi,linkUrl:`https://www.federalreserve.gov/newsevents/pressreleases.htm`,captionEn:`Federal Reserve press releases`,captionZh:`美联储新闻稿`,json:!0},{id:`okx-trade`,kind:`exchange`,url:Xi,captionEn:`OKX XAUUSDT.P K-line (TradingView)`,captionZh:`OKX XAUUSDT.P K线（TradingView）`},{id:`okx-announcements`,kind:`announcement`,url:`https://www.okx.com/help/section/announcements-latest-announcements`,captionEn:`OKX official announcements`,captionZh:`OKX 官方公告`},{id:`binance-futures`,kind:`exchange`,url:`https://www.binance.com/en/futures/XAUUSDT`,captionEn:`Binance futures: XAUUSDT`,captionZh:`Binance 合約：XAUUSDT`},{id:`binance-announcements`,kind:`announcement`,url:`https://www.binance.com/en/support/announcement`,captionEn:`Binance official announcements`,captionZh:`Binance 官方公告`},{id:`bybit-trade`,kind:`exchange`,url:`https://www.bybit.com/trade/usdt/XAUUSDT`,captionEn:`Bybit trade: XAUUSDT`,captionZh:`Bybit 交易：XAUUSDT`},{id:`bybit-announcements`,kind:`announcement`,url:`https://announcements.bybit.com/`,captionEn:`Bybit official announcements`,captionZh:`Bybit 官方公告`},{id:`bitget-trade`,kind:`exchange`,url:`https://www.bitget.com/futures/usdt/XAUUSDT`,captionEn:`Bitget futures: XAUUSDT`,captionZh:`Bitget 合約：XAUUSDT`},{id:`bitget-announcements`,kind:`announcement`,url:Qi,captionEn:`Bitget announcements / notices`,captionZh:`Bitget 公告／通知`},{id:`reuters-markets`,kind:`news`,url:`https://www.reuters.com/markets/`,captionEn:`Reuters: Markets`,captionZh:`路透：市場`},{id:`reuters-gold`,kind:`news`,url:`https://www.reuters.com/markets/commodities/`,captionEn:`Reuters: Commodities / markets`,captionZh:`路透：大宗商品／市場`},{id:`bloomberg-markets`,kind:`news`,url:`https://www.bloomberg.com/markets`,captionEn:`Bloomberg: Markets`,captionZh:`彭博：市場`},{id:`bloomberg-gold`,kind:`news`,url:`https://www.bloomberg.com/markets/commodities`,captionEn:`Bloomberg: Commodities`,captionZh:`彭博：大宗商品`},{id:`cnbc-markets`,kind:`news`,url:`https://www.cnbc.com/markets/`,captionEn:`CNBC: Markets`,captionZh:`CNBC：市場`},{id:`cnbc-gold`,kind:`news`,url:`https://www.cnbc.com/gold/`,captionEn:`CNBC: Gold`,captionZh:`CNBC：黃金`},{id:`wsj-markets`,kind:`news`,url:`https://www.wsj.com/finance/markets`,captionEn:`WSJ: Markets`,captionZh:`華爾街日報：市場`},{id:`ft-markets`,kind:`news`,url:`https://www.ft.com/markets`,captionEn:`Financial Times: Markets`,captionZh:`金融時報：市場`},{id:`ft-commodities`,kind:`news`,url:`https://www.ft.com/commodities`,captionEn:`Financial Times: Commodities`,captionZh:`金融時報：大宗商品`},{id:`ap-business`,kind:`news`,url:`https://apnews.com/business`,captionEn:`AP News: Business`,captionZh:`美联社：商业／财经`},{id:`nikkei-asia-markets`,kind:`news`,url:`https://asia.nikkei.com/Business/Markets`,captionEn:`Nikkei Asia: Markets`,captionZh:`日经亚洲：市场`},{id:`caixin-global`,kind:`news`,url:`https://www.caixinglobal.com/`,captionEn:`Caixin Global: China finance / macro`,captionZh:`财新国际：中国财经／宏观`},{id:`marketwatch-gold`,kind:`news`,url:`https://www.marketwatch.com/investing/future/gc00`,captionEn:`MarketWatch: Gold continuous (GC00)`,captionZh:`MarketWatch：黃金連續合約 GC00`},{id:`investing-gold`,kind:`news`,url:`https://www.investing.com/commodities/gold`,captionEn:`Investing.com: Gold`,captionZh:`Investing.com：黃金`},{id:`kitco-home`,kind:`news`,url:`https://www.kitco.com/news/category/metals`,captionEn:`Kitco: Metals news desk`,captionZh:`Kitco：金屬新聞台`},{id:`coindesk-markets`,kind:`news`,url:`https://www.coindesk.com/markets/`,captionEn:`CoinDesk: Markets`,captionZh:`CoinDesk：加密市场`},{id:`coindesk-policy`,kind:`news`,url:`https://www.coindesk.com/policy/`,captionEn:`CoinDesk: Policy / regulation`,captionZh:`CoinDesk：政策／监管`},{id:`theblock-news`,kind:`news`,url:`https://www.theblock.co/latest`,captionEn:`The Block: Latest crypto news`,captionZh:`The Block：加密新闻`},{id:`cointelegraph-markets`,kind:`news`,url:`https://cointelegraph.com/tags/markets`,captionEn:`Cointelegraph: Markets`,captionZh:`Cointelegraph：市场`},{id:`decrypt-news`,kind:`news`,url:`https://decrypt.co/news`,captionEn:`Decrypt: Crypto news`,captionZh:`Decrypt：加密新闻`},{id:`binance-research`,kind:`news`,url:`https://www.binance.com/en/research`,captionEn:`Binance Research`,captionZh:`Binance Research 研报`},{id:`coinmarketcap-news`,kind:`news`,url:`https://coinmarketcap.com/headlines/news/`,captionEn:`CoinMarketCap: News headlines`,captionZh:`CoinMarketCap：新闻头条`},{id:`ecb-press`,kind:`announcement`,url:`https://www.ecb.europa.eu/press/pr/html/index.en.html`,captionEn:`ECB: Press releases`,captionZh:`欧洲央行：新闻稿`},{id:`ecb-monetary`,kind:`macro`,url:`https://www.ecb.europa.eu/press/press_conference/html/index.en.html`,captionEn:`ECB: Monetary policy press conferences`,captionZh:`欧洲央行：货币政策记者会`},{id:`ustreasury-press`,kind:`announcement`,url:`https://home.treasury.gov/news/press-releases`,captionEn:`US Treasury: Press releases`,captionZh:`美国财政部：新闻稿`},{id:`bls-cpi`,kind:`macro`,url:`https://www.bls.gov/cpi/`,captionEn:`BLS: Consumer Price Index (CPI)`,captionZh:`美国劳工统计局：CPI 通胀`},{id:`bea-gdp`,kind:`macro`,url:`https://www.bea.gov/data/gdp/gross-domestic-product`,captionEn:`BEA: US GDP`,captionZh:`美国经济分析局：GDP`},{id:`imf-news`,kind:`macro`,url:`https://www.imf.org/en/News`,captionEn:`IMF: News`,captionZh:`国际货币基金组织：新闻`},{id:`bis-speeches`,kind:`macro`,url:`https://www.bis.org/`,captionEn:`BIS: Bank for International Settlements`,captionZh:`国际清算银行（BIS）`},{id:`worldbank-news`,kind:`macro`,url:`https://www.worldbank.org/en/news`,captionEn:`World Bank: News`,captionZh:`世界银行：新闻`},{id:`wgc-news`,kind:`news`,url:`https://www.gold.org/goldhub/gold-focus`,captionEn:`World Gold Council: Gold Focus`,captionZh:`世界黄金协会：Gold Focus`},{id:`fred-home`,kind:`macro`,url:`https://fred.stlouisfed.org/`,captionEn:`FRED: St. Louis Fed economic data`,captionZh:`FRED：圣路易斯联储经济数据`},{id:`kitco-survey`,kind:`news`,url:`https://www.kitco.com/news/article/2026-10-30/wall-street-abandons-ship-after-gold-sinks-below-3900oz-main-street`,captionEn:`Kitco survey: Wall Street turns bearish after gold sinks below $3,900`,captionZh:`Kitco 調查：金價跌破 3,900 後華爾街轉空`,opinion:!0,opinionTone:`risk`,summaryEn:`Kitco News Weekly Gold Survey: after spot gold broke below $3,900 (weekly low near $3,870 — weakest in over a year) amid a hawkish Fed hold, firm GDP/PCE, and Friday tech-led liquidation, Wall Street flipped sharply bearish — only 1 of 16 analysts (6%) expect a rebound next week vs 63% looking for further losses — while Main Street stayed narrowly bullish (53%); several desks flag a possible extension toward roughly $3,750–$3,850 if support fails.`,summaryZh:`Kitco 每週黃金調查：現貨金跌破 3,900（週低約 3,870，逾一年最弱），背景是聯準會鷹派按兵不動、GDP／核心 PCE 偏強，以及週五科技股帶動的貴金屬被迫平倉；華爾街轉空明顯——16 位分析師中僅 1 位（6%）看反彈、63% 看續跌，Main Street 仍以 53% 窄幅偏多；多家機構指出若支撐失守，可能延伸至約 3,750–3,850。`},{id:`kitco-paradox`,kind:`news`,url:`https://www.kitco.com/news/article/2026-10-30/golds-frustrating-paradox-falling-yields-and-weaker-dollar-cant-stop`,captionEn:`Kitco: Gold's paradox — falling yields/weaker USD can't stop selloff`,captionZh:`Kitco：收益率下行與美元走弱仍擋不住金價拋售`,opinion:!0,opinionTone:`opportunity`,summaryEn:`Kitco: even after a Fed hold, sharply lower yields and a softer dollar — the classic support mix for non-yielding gold — prices still fell about 3% on the week below $3,900, their weakest level in over a year, as traders price higher-for-longer policy and Iran-linked oil inflation; Kitco argues the long-term fundamentals are intact and frames the selloff as frustrating short-term action that still leaves lower prices as long-term buying opportunities.`,summaryZh:`Kitco：即便聯準會按兵不動、債息明顯下行、美元走軟——傳統上利好無孳息黃金——金價仍週跌約 3%、跌破 3,900，創逾一年低位，因市場定價「更高更久」利率與伊朗相關油價通脹；文中認為長期基本面未破，將此輪拋售視為短期挫折，並把更低價位視為長期買入機會。`},{id:`kitco-hawkish-pause`,kind:`news`,url:`https://www.kitco.com/news/article/2026-10-29/gold-remains-stuck-fed-takes-hawkish-pause-tds-melek`,captionEn:`Kitco / TDS: Gold stuck as Fed takes hawkish pause`,captionZh:`Kitco / TDS：聯準會鷹派暫停，金價受困`,opinion:!0,opinionTone:`risk`,summaryEn:`Kitco / TD Securities (Bart Melek): the Fed left rates unchanged but kept a hawkish focus on returning inflation to 2%, leaving gold consolidating near key levels with TDS seeing a roughly $3,900–$4,250 range; Melek expects higher carry and opportunity cost while long-end yields stay restrictive, so a material near-term rebound looks unlikely even though TDS is not calling for a rout.`,summaryZh:`Kitco／道明證券（Bart Melek）：聯準會維持利率不變但仍鷹派盯住 2% 通脹目標，金價在關鍵位附近盤整，TDS 預期大致落在 3,900–4,250；Melek 認為長端利率仍偏緊、持有黃金的機會成本上升，短期難有實質反彈，但也未預期崩盤式下跌。`},{id:`kitco-rates-holdback`,kind:`news`,url:`https://www.kitco.com/news/article/2026-10-30/gold-wants-rally-threat-higher-interest-rates-holding-it-back-catalyst`,captionEn:`Kitco: Higher-rate threat holding gold rally back`,captionZh:`Kitco：利率上行威脅壓制金價反彈`,opinion:!0,opinionTone:`risk`,summaryEn:`Kitco / Catalyst Funds (David Miller): spot gold slid below $3,900 (about −3% on the week, weakest in roughly a year) as sticky inflation and higher-for-longer rate expectations outweighed softer yields and a weaker dollar; Miller frames the move as a correction after large 2024–25 gains rather than a broken bull thesis, with speculative flows weak while longer-term holders and sovereign demand still underpin the metal.`,summaryZh:`Kitco／Catalyst Funds（David Miller）：現貨金跌破 3,900（週跌約 3%，約一年低位），黏性通脹與「更高更久」利率預期蓋過債息回落與美元走弱；Miller 將此視為 2024–25 大漲後的回調而非多頭論述破裂，短線投機流偏弱，但長線持有者與官方部門需求仍構成支撐。`},{id:`cme-comex`,kind:`exchange`,url:`https://www.cmegroup.com/markets/metals/precious/gold.html`,captionEn:`CME Group: COMEX Gold futures`,captionZh:`CME Group：COMEX 黃金期貨`},{id:`lbma`,kind:`indicator`,url:`https://www.lbma.org.uk/prices-and-data/precious-metal-prices`,captionEn:`LBMA: Precious metal prices & data`,captionZh:`LBMA：貴金屬價格與數據`},{id:`kol-x-kitco`,kind:`social`,url:`https://x.com/KitcoNewsNow`,captionEn:`KOL · X: Kitco News (@KitcoNewsNow)`,captionZh:`KOL · X：Kitco News（@KitcoNewsNow）`},{id:`kol-x-goldtelegraph`,kind:`social`,url:`https://x.com/GoldTelegraph`,captionEn:`KOL · X: Gold Telegraph (@GoldTelegraph)`,captionZh:`KOL · X：Gold Telegraph（@GoldTelegraph）`},{id:`kol-x-peterschiff`,kind:`social`,url:`https://x.com/PeterSchiff`,captionEn:`KOL · X: Peter Schiff (@PeterSchiff)`,captionZh:`KOL · X：Peter Schiff（@PeterSchiff）`},{id:`kol-x-lynalden`,kind:`social`,url:`https://x.com/LynAldenContact`,captionEn:`KOL · X: Lyn Alden (@LynAldenContact)`,captionZh:`KOL · X：Lyn Alden（@LynAldenContact）`},{id:`kol-x-lukegromen`,kind:`social`,url:`https://x.com/LukeGromen`,captionEn:`KOL · X: Luke Gromen (@LukeGromen)`,captionZh:`KOL · X：Luke Gromen（@LukeGromen）`},{id:`kol-x-zerohedge`,kind:`social`,url:`https://x.com/zerohedge`,captionEn:`KOL · X: ZeroHedge (@zerohedge)`,captionZh:`KOL · X：ZeroHedge（@zerohedge）`},{id:`kol-x-davidlin`,kind:`social`,url:`https://x.com/DavidLin_TV`,captionEn:`KOL · X: David Lin (@DavidLin_TV)`,captionZh:`KOL · X：David Lin（@DavidLin_TV）`},{id:`kol-x-tfmetals`,kind:`social`,url:`https://x.com/TFMetals`,captionEn:`KOL · X: TF Metals Report (@TFMetals)`,captionZh:`KOL · X：TF Metals Report（@TFMetals）`},{id:`kol-x-jsblokland`,kind:`social`,url:`https://x.com/jsblokland`,captionEn:`KOL · X: Jan Nieuwenhuijs / BlindOwl (@jsblokland)`,captionZh:`KOL · X：Jan Nieuwenhuijs／BlindOwl（@jsblokland）`},{id:`kol-x-allthingsgold`,kind:`social`,url:`https://x.com/AllThingsGold`,captionEn:`KOL · X: All Things Gold (@AllThingsGold)`,captionZh:`KOL · X：All Things Gold（@AllThingsGold）`},{id:`kol-x-raoulgmi`,kind:`social`,url:`https://x.com/RaoulGMI`,captionEn:`KOL · X: Raoul Pal / Real Vision (@RaoulGMI)`,captionZh:`KOL · X：Raoul Pal／Real Vision（@RaoulGMI）`},{id:`kol-x-coindesk`,kind:`social`,url:`https://x.com/CoinDesk`,captionEn:`KOL · X: CoinDesk (@CoinDesk)`,captionZh:`KOL · X：CoinDesk（@CoinDesk）`},{id:`kol-x-theblock`,kind:`social`,url:`https://x.com/TheBlock__`,captionEn:`KOL · X: The Block (@TheBlock__)`,captionZh:`KOL · X：The Block（@TheBlock__）`},{id:`kol-x-wublockchain`,kind:`social`,url:`https://x.com/WuBlockchain`,captionEn:`KOL · X: Wu Blockchain (@WuBlockchain)`,captionZh:`KOL · X：吴说区块链（@WuBlockchain）`},{id:`kol-x-adambutton`,kind:`social`,url:`https://x.com/AdamButton`,captionEn:`KOL · X: Adam Button (@AdamButton)`,captionZh:`KOL · X：Adam Button（@AdamButton）`},{id:`kol-x-northmantrader`,kind:`social`,url:`https://x.com/NorthmanTrader`,captionEn:`KOL · X: NorthmanTrader (@NorthmanTrader)`,captionZh:`KOL · X：NorthmanTrader（@NorthmanTrader）`},{id:`kol-yt-kitco`,kind:`social`,url:`https://www.youtube.com/kitconews`,captionEn:`KOL · YouTube: Kitco NEWS`,captionZh:`KOL · YouTube：Kitco NEWS`},{id:`kol-yt-davidlin`,kind:`social`,url:`https://www.youtube.com/@DavidLin`,captionEn:`KOL · YouTube: David Lin`,captionZh:`KOL · YouTube：David Lin`},{id:`kol-yt-realvision`,kind:`social`,url:`https://www.youtube.com/@RealVision`,captionEn:`KOL · YouTube: Real Vision`,captionZh:`KOL · YouTube：Real Vision`},{id:`kol-stocktwits-xauusd`,kind:`social`,url:`https://stocktwits.com/symbol/XAUUSD`,captionEn:`KOL · StockTwits: XAUUSD chatter`,captionZh:`KOL · StockTwits：XAUUSD 社群討論`}];function aa(e){return e.replace(/\?\s*/g,`. `).replace(/\s+\./g,`.`).replace(/\.\s*\./g,`.`).replace(/\s{2,}/g,` `).trim()}function oa(e){try{let t=new URL(e).hostname.replace(/^www\./,``);return t.includes(`yahoo.com`)?`finance.yahoo.com`:t.includes(`okx.com`)?`okx.com`:t.includes(`bitget.com`)?`bitget.com`:t.includes(`binance.com`)?`binance.com`:t.includes(`bybit.com`)?`bybit.com`:t.includes(`federalreserve.gov`)?`federalreserve.gov`:t.includes(`gold-api.com`)?`gold-api.com`:t.includes(`reuters.com`)?`reuters.com`:t.includes(`bloomberg.com`)?`bloomberg.com`:t.includes(`coindesk.com`)?`coindesk.com`:t.includes(`theblock.co`)?`theblock.co`:t.includes(`cointelegraph.com`)?`cointelegraph.com`:t.includes(`ecb.europa.eu`)?`ecb.europa.eu`:t.includes(`treasury.gov`)?`treasury.gov`:t.includes(`imf.org`)?`imf.org`:t.includes(`bis.org`)?`bis.org`:t.includes(`gold.org`)?`gold.org`:t.includes(`stlouisfed.org`)||t.includes(`fred.stlouisfed.org`)?`fred.stlouisfed.org`:t.includes(`cnbc.com`)?`cnbc.com`:t.includes(`kitco.com`)?`kitco.com`:t.includes(`cmegroup.com`)?`cmegroup.com`:t.includes(`lbma.org.uk`)?`lbma.org.uk`:t.includes(`investing.com`)?`investing.com`:t.includes(`marketwatch.com`)?`marketwatch.com`:t.includes(`wsj.com`)?`wsj.com`:t.includes(`ft.com`)?`ft.com`:t===`x.com`||t.includes(`twitter.com`)?`x.com`:t.includes(`youtube.com`)||t===`youtu.be`?`youtube.com`:t.includes(`stocktwits.com`)?`stocktwits.com`:t}catch{return e}}function sa(e){return`https://www.google.com/s2/favicons?domain=${encodeURIComponent(e)}&sz=64`}function ca(e,t,n,r,i,a,o,s){let c=oa(t);return/tradingview\.com/i.test(c)&&/BINANCE/i.test(t)?c=`binance.com`:/tradingview\.com/i.test(c)&&/OKX|XAUUSDT/i.test(t)&&(c=`okx.com`),{id:e,captionEn:n,captionZh:r,url:t,domain:c,logoUrl:sa(c),kind:i,health:a,checkedAt:o,latencyMs:s?.latencyMs,detail:s?.detail}}function la(e){return e.linkUrl||ia(e.id,e.url)}async function ua(e,t,n){let r=await ra(t.url,e.id);return r?r.rewritten?{source:ca(e.id,r.url,e.captionEn,e.captionZh,e.kind,t.health===`ok`?`degraded`:t.health,t.checkedAt,{latencyMs:t.latencyMs,detail:`${t.detail||`ok`} · cite rewritten (primary 404)`}),json:n}:t.url===r.url?{source:t,json:n}:{source:{...t,url:r.url},json:n}:{source:{...t,health:`down`,detail:`${t.detail||`cite`} · cite URL HTTP 404/410 (not linked)`},json:n}}async function da(e){let t=performance.now(),n=Date.now(),r=la(e);if(e.json)try{let i=new AbortController,a=setTimeout(()=>i.abort(),8e3),o=await fetch(e.url,{signal:i.signal,cache:`no-store`,mode:`cors`});clearTimeout(a);let s=Math.round(performance.now()-t);if(!o.ok)return ua(e,ca(e.id,r,e.captionEn,e.captionZh,e.kind,o.status>=500?`down`:`degraded`,n,{latencyMs:s,detail:`HTTP ${o.status}`}),null);let c=await o.json();return ua(e,ca(e.id,r,e.captionEn,e.captionZh,e.kind,`ok`,n,{latencyMs:s,detail:`JSON OK`}),c)}catch(t){return ua(e,ca(e.id,r,e.captionEn,e.captionZh,e.kind,`down`,n,{detail:t instanceof Error?t.message.slice(0,80):`fetch failed`}),null)}try{let i=new AbortController,a=setTimeout(()=>i.abort(),8e3),o=await fetch(e.url,{signal:i.signal,cache:`no-store`,method:`GET`,redirect:`follow`,headers:$i});clearTimeout(a);let s=Math.round(performance.now()-t);if(ea(o.status))return ua(e,ca(e.id,r,e.captionEn,e.captionZh,e.kind,`down`,n,{latencyMs:s,detail:`HTTP ${o.status}`}),null);let c=(o.ok||o.status===401||o.status===403)&&o.ok?`ok`:`degraded`;return ua(e,ca(e.id,r,e.captionEn,e.captionZh,e.kind,c,n,{latencyMs:s,detail:o.ok?`Reachable`:`HTTP ${o.status} (cite kept; not 404)`}),null)}catch(i){if(e.kind===`social`){try{let i=sa(oa(r)),a=new AbortController,o=setTimeout(()=>a.abort(),4e3),s=await fetch(i,{signal:a.signal,cache:`no-store`,mode:`cors`});clearTimeout(o);let c=Math.round(performance.now()-t);if(s.ok)return{source:ca(e.id,r,e.captionEn,e.captionZh,e.kind,`ok`,n,{latencyMs:c,detail:`KOL listed (profile probe blocked; favicon OK)`}),json:null}}catch{}return{source:ca(e.id,r,e.captionEn,e.captionZh,e.kind,`degraded`,n,{detail:`KOL listed — open profile manually (host blocked probe)`}),json:null}}return{source:ca(e.id,r,e.captionEn,e.captionZh,e.kind,`degraded`,n,{detail:i instanceof Error?i.message.slice(0,80):`unreachable`}),json:null}}}function fa(e=Date.now()){let t=new Intl.DateTimeFormat(`en-CA`,{timeZone:`Asia/Singapore`,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,hour12:!1}),n=Object.fromEntries(t.formatToParts(new Date(e)).map(e=>[e.type,e.value]));return`${n.year}-${n.month}-${n.day}T${n.hour}`}var pa=22,ma=42;function ha(e,t){return t*(/[\u4e00-\u9fff]/.test(e)?pa:ma)}function ga(e,t){let n=e.trim().replace(/\s+/g,` `);if(!n)return``;if(n.length<=t)return/[.。!！?？]$/.test(n)?n:`${n.replace(/[,，;；:\-—–…]+$/g,``)}.`;let r=n.slice(0,t),i=Math.max(r.lastIndexOf(`. `),r.lastIndexOf(`。`),r.lastIndexOf(`! `),r.lastIndexOf(`！`),r.lastIndexOf(`? `),r.lastIndexOf(`？`),r.lastIndexOf(`, `),r.lastIndexOf(`，`),r.lastIndexOf(`；`),r.lastIndexOf(`; `),r.lastIndexOf(` `)),a=(i>t*.4?r.slice(0,i):r).trim();return a=a.replace(/\b(the|a|an|on|of|to|for|and|or|as|with|that|this|their|its)\s*$/i,``).replace(/[，,;；:\-—–…]+\s*$/g,``).trim(),a||=r.trim(),/[.。!！?？]$/.test(a)?a:`${a}.`}function _a(e,t){let n=t?.maxLines??3,r=t?.maxChars??ha(e,n),i=t?.maxSentences??3,a=aa(e.trim().replace(/\s+/g,` `));if(!a)return``;let o=a.split(/(?<=[.。!！?？])\s+/).map(e=>e.trim()).filter(Boolean),s=e=>{let t=e.trim();return t?/[.。!！?？]$/.test(t)?t:`${t}.`:``};if(o.length<=1)return ga(a,r);let c=[],l=0;for(let e of o){if(c.length>=i)break;let t=c.length===0?e.length:l+1+e.length;if(c.length>0&&t>r)break;if(c.length===0&&e.length>r)return ga(e,r);c.push(e),l=t}let u=c.join(` `).trim();return u.length>r?u=ga(u,r):u&&!/[.。!！?？]$/.test(u)&&(u=`${u}.`),s(u)}function va(e){return e.slice(0,4).map((e,t)=>({...e,rank:t+1,en:_a(e.en,{maxLines:3,maxSentences:3}),zh:_a(e.zh,{maxLines:3,maxSentences:3})}))}function ya(e,t){let n=aa(e.trim().replace(/\s+/g,` `));if(!n)return``;let r=t??ha(n,3),i=n.split(/(?<=[.。!！])\s+/).filter(Boolean)[0]?.replace(/[.。!！]+$/,``)||n;if(i.length<=r)return i.trim();let a=i.indexOf(` — `);if(a>=Math.min(36,r*.4)&&a<=r)return i.slice(0,a).trim();let o=i.slice(0,r),s=Math.max(o.lastIndexOf(`, `),o.lastIndexOf(`，`),o.lastIndexOf(`; `),o.lastIndexOf(`；`),o.lastIndexOf(` `)),c=(s>r*.45?o.slice(0,s):o).trim();return c=c.replace(/\b(the|a|an|on|of|to|for|and|or|as|with|that|this|their|its)\s*$/i,``).replace(/[，,;；:\-—–…]+\s*$/g,``).trim(),c}function ba(e){return/\b(bps|basis|perp|spot|dislocation|溢价|溢價|基差|永续|永續|现货|現貨)\b/i.test(e)}function xa(e){return/\b(Fed|FOMC|Powell|ECB|BOJ|CPI|NFP|Kitco|Bloomberg|Reuters|war|sanctions|oil|Iran|tariff|election|rate\s*cut|hold|hike|降息|加息|美联储|聯準會|央行|制裁|关税|關稅|战争|戰爭)\b/i.test(e)}function Sa(e){let t=[],n=[],r=[],i=e.venuePx??e.okxPx??null,a=e.venueLabel||(e.venuePx==null?`okx`:`binance`);i!=null&&(a===`binance`?(n.push(`Binance XAU ${i.toFixed(2)}`),r.push(`Binance 金 ${i.toFixed(2)}`),t.push(`binance-ticker`)):(n.push(`OKX XAU ${i.toFixed(2)}`),r.push(`OKX 金 ${i.toFixed(2)}`),t.push(`okx-ticker`))),e.spotLive!=null&&(n.push(`spot ${e.spotLive.toFixed(2)}`),r.push(`现货 ${e.spotLive.toFixed(2)}`),t.push(`gold-api`)),e.dxy!=null&&(n.push(`DXY ${e.dxy.toFixed(2)}`),r.push(`美元指数 ${e.dxy.toFixed(2)}`),t.push(`yahoo-dxy`)),e.tnx!=null&&(n.push(`10Y ${e.tnx.toFixed(2)}%`),r.push(`10Y ${e.tnx.toFixed(2)}%`),t.push(`yahoo-tnx`));let o=[...e.opportunity,...e.risk];for(let e of o.slice(0,6))t.push(...e.sourceIds);let s=o.find(e=>ba(e.en)||ba(e.zh))||null,c=o.find(e=>e!==s&&(xa(e.en)||xa(e.zh)||!ba(e.en)))||null,l=o.find(e=>e!==s&&(xa(e.en)||xa(e.zh)))||c,u=[],d=[];n.length&&(u.push(`Live: ${n.join(` · `)}.`),d.push(`即时：${r.join(` · `)}。`));let f=s||e.opportunity[0]||null;if(f){let e=ya(f.en),t=ya(f.zh||f.en);e&&u.push(`Trend: ${e}.`),t&&d.push(`走势：${t}。`)}if(l&&l!==f){let e=ya(l.en),t=ya(l.zh||l.en);e&&u.push(`Event: ${e}.`),t&&d.push(`事件：${t}。`)}let p=e.risk[0];if(p&&p!==f&&p!==l&&u.length<4){let e=ya(p.en),t=ya(p.zh||p.en);e&&u.push(`Watch: ${e}.`),t&&d.push(`关注：${t}。`)}let m=e=>{let t=e.match(/^(Live:|Trend:|Event:|Watch:|即时：|走势：|事件：|关注：)\s*(.*)$/);if(!t)return _a(e,{maxLines:3,maxSentences:2});let n=_a(t[2]||``,{maxLines:3,maxSentences:2}).replace(/^[•\s]+/,``);return`${t[1]} ${n}`.replace(/\s+/g,` `).trim()},h=u.slice(0,4).map(m),g=d.slice(0,4).map(m);return h.length||(h.push(`Trend: no live prints or ranked points this hour.`),g.push(`走势：本小时暂无报价或排序要点。`)),[{rank:1,en:h.join(`
`),zh:g.join(`
`),sourceIds:[...new Set(t)]}]}function Ca(e){try{let t=e,n=t.chart?.result?.[0]?.meta?.regularMarketPrice;if(typeof n==`number`&&Number.isFinite(n))return n;let r=t.chart?.result?.[0]?.indicators?.quote?.[0]?.close||[];for(let e=r.length-1;e>=0;e--){let t=r[e];if(typeof t==`number`&&Number.isFinite(t))return t}}catch{}return null}function wa(e){try{let t=e;if(!Array.isArray(t))return null;let n=t.find(e=>e?.title&&e?.link);return!n?.title||!n?.link?null:{title:String(n.title),link:String(n.link)}}catch{return null}}function Ta(e){try{let t=e?.data?.[0],n=Number(t?.last);return Number.isFinite(n)?n:null}catch{return null}}function Ea(e){try{let t=e,n=Number(t.price??t.lastPrice);return Number.isFinite(n)?n:null}catch{return null}}function Da(e){try{let t=Number(e?.lastFundingRate);return Number.isFinite(t)?t:null}catch{return null}}function Oa(e){try{if(!Array.isArray(e))return[];let t=[];for(let n of e){if(!Array.isArray(n)||n.length<5)continue;let e=Number(n[0]),r=Number(n[1]),i=Number(n[2]),a=Number(n[3]),o=Number(n[4]),s=Number(n[5]);[e,r,i,a,o].every(e=>Number.isFinite(e))&&t.push({t:e,o:r,h:i,l:a,c:o,v:Number.isFinite(s)?s:void 0})}return t.sort((e,t)=>e.t-t.t)}catch{return[]}}function ka(e){return e===`15m`?`15m`:e===`4H`?`4h`:e===`1D`?`1d`:`1h`}function Aa(e){try{let t=Number(e?.price);return Number.isFinite(t)?t:null}catch{return null}}function ja(e){try{let t=e?.data?.[0],n=Number(t?.fundingRate);return Number.isFinite(n)?n:null}catch{return null}}function Ma(e){try{let t=e?.data,n=Array.isArray(t)?t[0]?.lastPr:t?.lastPr,r=Number(n);return Number.isFinite(r)?r:null}catch{return null}}var Na=[{bar:`15m`,label:`15m`,limit:48},{bar:`1H`,label:`1H`,limit:36},{bar:`4H`,label:`4H`,limit:42},{bar:`1D`,label:`1D`,limit:60}];function Pa(e){try{let t=e?.data;if(!Array.isArray(t))return[];let n=[];for(let e of t){if(!Array.isArray(e)||e.length<5)continue;let t=Number(e[0]),r=Number(e[1]),i=Number(e[2]),a=Number(e[3]),o=Number(e[4]),s=Number(e[5]);[t,r,i,a,o].every(e=>Number.isFinite(e))&&n.push({t,o:r,h:i,l:a,c:o,v:Number.isFinite(s)?s:void 0})}return n.sort((e,t)=>e.t-t.t)}catch{return[]}}async function Fa(e,t,n){let r=Na.find(t=>t.bar===e)||Na[1],i=t??r.limit,a=`https://www.okx.com/api/v5/market/candles?instId=XAU-USDT-SWAP&bar=${encodeURIComponent(e)}&limit=${i}`,o=await fetch(a,{signal:n,cache:`no-store`,mode:`cors`,headers:{Accept:`application/json`}});if(!o.ok)throw Error(`OKX candles HTTP ${o.status}`);let s=await o.json();if(s.code&&s.code!==`0`)throw Error(s.msg||`OKX candles code ${s.code}`);let c=Pa(s);if(c.length===0)throw Error(`OKX candles empty`);return{symbol:`XAU-USDT-SWAP`,interval:e,sourceId:`okx-candles`,bars:c}}async function Ia(e,t,n){let r=Na.find(t=>t.bar===e)||Na[1],i=t??r.limit,a=ka(e),o=`https://fapi.binance.com/fapi/v1/klines?symbol=XAUUSDT&interval=${encodeURIComponent(a)}&limit=${i}`,s=await fetch(o,{signal:n,cache:`no-store`,mode:`cors`,headers:{Accept:`application/json`}});if(!s.ok)throw Error(`Binance candles HTTP ${s.status}`);let c=await s.json();if(c&&typeof c==`object`&&!Array.isArray(c)&&`code`in c){let e=c;if(e.code&&e.code!==200)throw Error(e.msg||`Binance candles code ${e.code}`)}let l=Oa(c);if(l.length===0)throw Error(`Binance candles empty`);return{symbol:`XAUUSDT`,interval:e,sourceId:`binance-candles`,bars:l}}async function La(e,t,n){try{return await Ia(e,t,n)}catch{return Fa(e,t,n)}}function Ra(e,t){return{...e,kind:e.kind||`news`,health:e.health||`unchecked`,checkedAt:typeof e.checkedAt==`number`?e.checkedAt:t}}function za(){try{let e=localStorage.getItem(Fi);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?t.slice(0,48).map(e=>({...e,sources:(e.sources||[]).map(t=>Ra(t,e.createdAt)),sentiment:e.sentiment??Ha(e.opportunity||[],e.risk||[]),kline:e.kline??null})):[]}catch{return[]}}function Ba(e){localStorage.setItem(Fi,JSON.stringify(e.slice(0,48)))}function Va(e){return 25-(Math.max(1,Math.min(4,e))-1)*5}function Ha(e,t){let n=0;for(let t of e)n+=Va(t.rank);for(let e of t)n-=Va(e.rank);let r=Math.max(-100,Math.min(100,Math.round(n))),i=`neutral`;r<=-50?i=`bearish`:r<=-15?i=`cautious`:r>=50?i=`bullish`:r>=15&&(i=`constructive`);let a={bearish:{color:`#991b1b`,labelEn:`Bearish`,labelZh:`偏空`},cautious:{color:`#c2410c`,labelEn:`Cautious`,labelZh:`偏谨慎`},neutral:{color:`#a16207`,labelEn:`Neutral`,labelZh:`中性`},constructive:{color:`#15803d`,labelEn:`Constructive`,labelZh:`偏建设性`},bullish:{color:`#166534`,labelEn:`Bullish`,labelZh:`偏多`}},o=a[i],s=[`Score range: −100 (bearish) → 0 (neutral) → +100 (bullish) for XAUUSD desk tone.`,`Each Opportunity point adds +25 / +20 / +15 / +10 by urgency rank (#1–#4).`,`Each Risk point subtracts the same weights (−25 / −20 / −15 / −10).`,`Bands: ≤−50 Bearish · −49…−15 Cautious · −14…+14 Neutral · +15…+49 Constructive · ≥+50 Bullish.`,`Only scored from listed Opportunity/Risk points this hour — never invented. Empty lists → 0 Neutral.`],c=[`分數區間：−100（偏空）→ 0（中性）→ +100（偏多），針對 XAUUSD 工作台語氣。`,`每條「機會」按緊急度排名加分：#1–#4 為 +25 / +20 / +15 / +10。`,`每條「風險」按同樣權重減分：−25 / −20 / −15 / −10。`,`分檔：≤−50 偏空 · −49…−15 偏謹慎 · −14…+14 中性 · +15…+49 偏建設性 · ≥+50 偏多。`,`僅依據本小時列出的機會／風險要點計分，不編造。兩邊皆空 → 0 中性。`];return e.length===0&&t.length===0?{score:0,band:`neutral`,labelEn:`Neutral`,labelZh:`中性`,color:a.neutral.color,definitionEn:s,definitionZh:c}:{score:r,band:i,labelEn:o.labelEn,labelZh:o.labelZh,color:o.color,definitionEn:s,definitionZh:c}}function Ua(e=Date.now()){let[t,n]=fa(e).split(`T`),r=Number(t.slice(0,4)),i=Number(t.slice(5,7)),a=Number(t.slice(8,10)),o=Number(n),s=Date.UTC(r,i-1,a,o+1,0,0,0)-8*Ii;return Math.max(5e3,s-e+1e3)}async function Wa(e){let t=Date.now(),n=[],r=[],i=await Promise.all(B.map(e=>da(e))),a=new Map(i.map(e=>[e.source.id,e])),o=i.map(e=>e.source),s=(e,t,n)=>{let r=o.find(t=>t.id===e);r&&(r.captionEn=t,r.captionZh=n)},c=Ca(a.get(`yahoo-dxy`)?.json??null);c!=null&&(s(`yahoo-dxy`,`Yahoo DX-Y.NYB last ${c.toFixed(3)}`,`Yahoo 美元指数 DX-Y.NYB 最新 ${c.toFixed(3)}`),c>=104?r.push({en:`Yahoo DX-Y.NYB prints ${c.toFixed(3)}, a firm dollar backdrop that raises the FX opportunity cost of holding gold and typically pressures XAUUSD perps until the index cools.`,zh:`Yahoo 美元指数 DX-Y.NYB 报 ${c.toFixed(3)}，美元偏强推高持有黄金的汇率机会成本，通常会压抑 XAUUSD 永续，直至指数回软。`,sourceIds:[`yahoo-dxy`]}):c<=100&&n.push({en:`Yahoo DX-Y.NYB prints ${c.toFixed(3)}, a soft dollar backdrop that lowers FX headwinds for gold and is constructive for XAUUSD perps while the index stays subdued.`,zh:`Yahoo 美元指数 DX-Y.NYB 报 ${c.toFixed(3)}，美元偏弱减轻黄金的汇率逆风，指数维持偏软期间对 XAUUSD 永续偏建设性。`,sourceIds:[`yahoo-dxy`]}));let l=Ca(a.get(`yahoo-tnx`)?.json??null);l!=null&&(s(`yahoo-tnx`,`Yahoo ^TNX (US 10Y) last ${l.toFixed(3)}%`,`Yahoo ^TNX（美债 10 年）最新 ${l.toFixed(3)}%`),l>=4.2?r.push({en:`Yahoo ^TNX (US 10Y) at ${l.toFixed(3)}% keeps real-rate pressure elevated, increasing the opportunity cost of non-yielding gold and weighing on XAUUSD while yields stay this high.`,zh:`Yahoo ^TNX（美債 10 年）報 ${l.toFixed(3)}%，實質利率壓力偏高，推升無孳息黃金的機會成本，收益率維持高位期間壓抑 XAUUSD。`,sourceIds:[`yahoo-tnx`]}):l<=3.5&&n.push({en:`Yahoo ^TNX (US 10Y) at ${l.toFixed(3)}% softens real-rate headwinds for gold, reducing the opportunity cost of holding XAUUSD while the 10Y stays this subdued.`,zh:`Yahoo ^TNX（美債 10 年）報 ${l.toFixed(3)}%，實質利率逆風減輕，10 年期維持偏軟期間降低持有 XAUUSD 的機會成本。`,sourceIds:[`yahoo-tnx`]}));let u=wa(a.get(`fed-press-json`)?.json??null);if(u){let e=await ra(u.link.startsWith(`http`)?u.link:`https://www.federalreserve.gov${u.link}`,`fed-press-item`);e&&(o.push(ca(`fed-press-item`,e.url,`Fed press: ${u.title}`,`聯準會新聞：${u.title}`,`announcement`,e.rewritten?`degraded`:`ok`,Date.now(),{detail:e.rewritten?`From ne-press.json · cite rewritten (primary 404)`:`From ne-press.json`})),r.push({en:`Federal Reserve press item “${u.title}” is on the calendar feed — treat it as event/policy context for gold rates pricing this hour, not as a confirmed market catalyst yet.`,zh:`聯準會新聞稿「${u.title}」已出現在日程來源——本小時僅作黃金利率定價的事件／政策背景，尚未視為已確認的行情催化。`,sourceIds:[`fed-press-item`,`fed-press-json`]}))}let d=Aa(a.get(`gold-api`)?.json??null);d!=null&&s(`gold-api`,`Kitco gold spot ${d.toFixed(2)}`,`Kitco 黄金现货 ${d.toFixed(2)}`);let f=Ea(a.get(`binance-ticker`)?.json??null),p=Ta(a.get(`okx-ticker`)?.json??null),m=f??p,h=f==null?p==null?null:`okx`:`binance`,g=h===`binance`?`binance-ticker`:`okx-ticker`,_=h===`binance`?`Binance XAUUSDT`:`OKX XAU-USDT-SWAP`,v=h===`binance`?`Binance XAUUSDT`:`OKX XAU-USDT-SWAP`;if(f!=null&&s(`binance-ticker`,`Binance XAUUSDT last ${f.toFixed(2)}`,`Binance XAUUSDT 最新 ${f.toFixed(2)}`),p!=null&&s(`okx-ticker`,`OKX XAU-USDT-SWAP last ${p.toFixed(2)} (backup)`,`OKX XAU-USDT-SWAP 最新 ${p.toFixed(2)}（备用）`),m!=null&&d!=null&&h){let e=(m-d)/d*1e4;Math.abs(e)>=25?r.push({en:`${_} last ${m.toFixed(2)} vs Kitco spot ${d.toFixed(2)} leaves a ${e>=0?`+`:``}${e.toFixed(1)} bps futures–spot basis — wide enough to distort mid marks, venue prints, and LP hedges until the dislocation narrows.`,zh:`${v} 最新 ${m.toFixed(2)}，对 Kitco 现货 ${d.toFixed(2)} 的期现基差为 ${e>=0?`+`:``}${e.toFixed(1)} bps——偏宽，足以扭曲中间价、场所报价与 LP 对冲，直至错位收敛。`,sourceIds:[g,`gold-api`]}):n.push({en:`${_} last ${m.toFixed(2)} vs Kitco spot ${d.toFixed(2)} shows only a ${e>=0?`+`:``}${e.toFixed(1)} bps basis — perp and spot are aligned with no extreme dislocation this hour.`,zh:`${v} 最新 ${m.toFixed(2)}，对 Kitco 现货 ${d.toFixed(2)} 基差仅 ${e>=0?`+`:``}${e.toFixed(1)} bps——永续与现货对齐，本小时无极端错位。`,sourceIds:[g,`gold-api`]})}let y=Da(a.get(`binance-funding`)?.json??null),b=ja(a.get(`okx-funding`)?.json??null),x=y??b,S=y==null?`okx-funding`:`binance-funding`,C=y==null?`OKX XAU-USDT-SWAP`:`Binance XAUUSDT`,w=C;if(x!=null){let e=x*100;s(S,`${C} funding ${e.toFixed(4)}%`,`${w} 资金费率 ${e.toFixed(4)}%`),Math.abs(e)>=.05&&r.push({en:`${C} funding is ${e.toFixed(4)}%, an elevated carry cost that signals crowded perp positioning and raises squeeze / rollover stress for leveraged XAUUSD books this hour.`,zh:`${w} 資金費率報 ${e.toFixed(4)}%，持有成本偏高，顯示永續倉位擁擠，本小時槓桿 XAUUSD 賬本的軋空／展期壓力上升。`,sourceIds:[S]})}let T=Ma(a.get(`bitget-ticker`)?.json??null);if(T!=null&&m!=null&&h){s(`bitget-ticker`,`Bitget XAUUSDT last ${T.toFixed(2)}`,`Bitget XAUUSDT 最新 ${T.toFixed(2)}`);let e=(T-m)/m*1e4;Math.abs(e)>=20&&r.push({en:`Bitget XAUUSDT last ${T.toFixed(2)} vs ${_} ${m.toFixed(2)} is ${e>=0?`+`:``}${e.toFixed(1)} bps apart — a material cross-venue gap that can bias a single mid mark if liquidity is thinner on one side.`,zh:`Bitget XAUUSDT 最新 ${T.toFixed(2)} 與 ${v} ${m.toFixed(2)} 相差 ${e>=0?`+`:``}${e.toFixed(1)} bps——跨場所價差偏大，若單邊流動性較薄，單一中間價可能失真。`,sourceIds:[`bitget-ticker`,g]})}let E=Ca(a.get(`yahoo-gc`)?.json??null);E!=null&&s(`yahoo-gc`,`Yahoo COMEX GC=F last ${E.toFixed(2)}`,`Yahoo COMEX GC=F 最新 ${E.toFixed(2)}`);let D=Oa(a.get(`binance-candles`)?.json??null),O=Pa(a.get(`okx-candles`)?.json??null),ee=null;if(D.length>0){let e=D[D.length-1];s(`binance-candles`,`Binance XAUUSDT 1H K-line · ${D.length} bars · last ${e.c.toFixed(2)}`,`Binance XAUUSDT 1H K线 · ${D.length} 根 · 最新 ${e.c.toFixed(2)}`),ee={symbol:`XAUUSDT`,interval:`1H`,sourceId:`binance-candles`,bars:D}}else if(O.length>0){let e=O[O.length-1];s(`okx-candles`,`OKX XAU-USDT-SWAP 1H K-line · ${O.length} bars · last ${e.c.toFixed(2)} (backup)`,`OKX XAU-USDT-SWAP 1H K线 · ${O.length} 根 · 最新 ${e.c.toFixed(2)}（备用）`),ee={symbol:`XAU-USDT-SWAP`,interval:`1H`,sourceId:`okx-candles`,bars:O}}let k=e.health.filter(e=>e.health===`alert`||e.health===`watch`);if(o.push(ca(`vex-monitor-composite`,`https://quote-ai-troubleshooting-bot.vercel.app/#/market/health`,e.composite==null?`CFD pricing desk composite unavailable`:`CFD pricing desk composite ${e.composite.toFixed(2)}; watch/alert=${k.length}`,e.composite==null?`CFD 定價工作台綜合價不可用`:`CFD 定價工作台綜合價 ${e.composite.toFixed(2)}；關注／警報=${k.length}`,`indicator`,e.composite==null?`degraded`:`ok`,t,{detail:`Local monitor tick`})),k.length>=2&&e.composite!=null){let t=k.slice(0,4).map(e=>e.id);r.push({en:`Desk: ${k.length} watch/alert (${t.join(`, `)}) vs composite ${e.composite.toFixed(2)}.`,zh:`工作台：${k.length} 個關注／警報（${t.join(`、`)}），綜合價 ${e.composite.toFixed(2)}。`,sourceIds:[`vex-monitor-composite`]})}for(let e of B.filter(e=>e.opinion)){let t=a.get(e.id);if(!t||t.source.health!==`ok`)continue;let i={en:aa(e.summaryEn||e.captionEn),zh:aa(e.summaryZh||e.captionZh),sourceIds:[e.id]};e.opinionTone===`opportunity`?n.push(i):r.push(i)}for(let n of e.extraCitations||[]){if(o.some(e=>e.id===n.id||e.url===n.url))continue;let e=await ra(n.url,n.id);e&&o.push(ca(n.id,e.url,n.label,n.label,`news`,e.rewritten?`degraded`:`unchecked`,t,{detail:e.rewritten?`Imported briefing citation · cite rewritten (primary 404)`:`Imported briefing citation`}))}let A=[`price`,`api`,`indicator`,`macro`,`exchange`,`announcement`,`news`,`social`];o.sort((e,t)=>{let n=A.indexOf(e.kind),r=A.indexOf(t.kind);return n===r?e.id.localeCompare(t.id):n-r});let te=va(n),ne=va(r),j=Sa({dxy:c,tnx:l,venuePx:m??null,venueLabel:h??void 0,spotLive:d??null,opportunity:te,risk:ne}),re=Ha(te,ne);return{id:`hourly_${t}`,createdAt:t,hourKey:fa(t),tldr:j,opportunity:te,risk:ne,sources:o,sentiment:re,kline:ee,vexPlaceholder:!0,vexNoteEn:`CFD pricing proprietary indicators: placeholder only — feed not connected; no indicator points this hour.`,vexNoteZh:`CFD 定價自有指標：目前僅為占位，數據源未接入；本小時無指標要點。`}}var Ga=`No points this hour.`,Ka=`本小時暫無要點。`;function qa(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,month:`short`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`})}function Ja(e){return e.toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}function Ya(e,t){return t?Math.abs(e)>=1e3?e.toLocaleString(`en-US`,{maximumFractionDigits:0}):e.toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2}):Ja(e)}function Xa(e,t){return t?new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,month:`short`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`}).replace(`,`,``):qa(e).replace(/,?\s*\d{4}/,``)}function Za(e){return Na.some(t=>t.bar===e)}function Qa({series:e,onOpenSource:t}){let{t:n}=z(),r=Za(e?.interval)?e.interval:`1H`,[i,a]=(0,v.useState)(r),[o,s]=(0,v.useState)(null),[c,l]=(0,v.useState)(!1),[u,d]=(0,v.useState)(null),[f,p]=(0,v.useState)(null),[m,h]=(0,v.useState)(()=>typeof window<`u`&&window.matchMedia(`(max-width: 720px)`).matches),g=(0,v.useRef)({});(0,v.useEffect)(()=>{let e=window.matchMedia(`(max-width: 720px)`),t=()=>h(e.matches);return t(),e.addEventListener(`change`,t),()=>e.removeEventListener(`change`,t)},[]),(0,v.useEffect)(()=>{if(!e?.bars?.length)return;let t=Za(e.interval)?e.interval:`1H`;g.current[t]=e,i===t&&(s(e),d(null))},[e,i]),(0,v.useEffect)(()=>{let t=g.current[i];if(t?.bars?.length){s(t),d(null),l(!1);return}if(e?.bars?.length&&e.interval===i){g.current[i]=e,s(e),d(null),l(!1);return}let n=new AbortController;return l(!0),d(null),p(null),La(i,void 0,n.signal).then(e=>{g.current[i]=e,s(e),l(!1)}).catch(e=>{n.signal.aborted||(s(null),l(!1),d(e instanceof Error?e.message:String(e)))}),()=>n.abort()},[i,e]);let _=o,y=(0,v.useMemo)(()=>{let e=_?.bars||[];if(e.length===0)return null;let t=m?360:640,n=m?280:220,r=m?56:52,i=m?8:12,a=m?34:28,o=t-r-i,s=n-14-a,c=1/0,l=-1/0;for(let t of e)t.l<c&&(c=t.l),t.h>l&&(l=t.h);let u=(l-c)*.06||1;c-=u,l+=u;let d=l-c||1,f=e=>14+(l-e)/d*s,p=o/e.length,h=Math.max(3,Math.min(12,p*.55)),g=Math.max(h*2,p),v=e.map((e,t)=>{let n=r+p*(t+.5),i=f(e.o),a=f(e.c),o=f(e.h),s=f(e.l),c=e.c>=e.o;return{b:e,cx:n,yH:o,yL:s,bodyTop:Math.min(i,a),bodyH:Math.max(1.5,Math.abs(a-i)),up:c}}),y=[l,(l+c)/2,c].map(e=>({v:e,y:f(e),label:Ya(e,m)})),b=[],x=m?3:4,S=Math.max(1,Math.floor((e.length-1)/(x-1)));for(let t=0;t<e.length;t+=S)b.push({x:r+p*(t+.5),label:Xa(e[t].t,m)});let C=e[e.length-1],w=r+p*(e.length-.5),T=b[b.length-1];return(!T||w-T.x>(m?56:48))&&b.push({x:w,label:Xa(C.t,m)}),{W:t,H:n,padL:r,padT:14,plotW:o,plotH:s,candles:v,ticks:y,timeLabels:b,last:C,bodyW:h,hitW:g}},[_,m]),b=(0,R.jsx)(`div`,{className:`hourly-kline-intervals`,role:`group`,"aria-label":n(`hourlyKlineInterval`),children:Na.map(e=>(0,R.jsx)(`button`,{type:`button`,className:i===e.bar?`hourly-kline-tf is-active`:`hourly-kline-tf`,"aria-pressed":i===e.bar,disabled:c&&i===e.bar,onClick:()=>a(e.bar),children:e.label},e.bar))});if(!_||!y)return(0,R.jsxs)(`section`,{className:`hourly-section hourly-kline`,children:[(0,R.jsxs)(`div`,{className:`hourly-kline-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h3`,{children:n(`hourlyKlineTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:n(c?`hourlyKlineLoading`:`hourlyKlineEmpty`)})]}),b]}),u?(0,R.jsx)(`p`,{className:`hourly-empty hourly-kline-error`,children:u}):null]});let x=f||y.last,S=x.c>=x.o;return(0,R.jsxs)(`section`,{className:`hourly-section hourly-kline`,children:[(0,R.jsxs)(`div`,{className:`hourly-kline-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h3`,{children:n(`hourlyKlineTitle`)}),(0,R.jsxs)(`p`,{className:`sub`,children:[n(`hourlyKlineSub`).replace(`{symbol}`,_.symbol).replace(`{interval}`,_.interval).replace(`{n}`,String(_.bars.length)),c?` · ${n(`hourlyKlineLoading`)}`:``]})]}),(0,R.jsxs)(`div`,{className:`hourly-kline-head-actions`,children:[b,t?(0,R.jsx)(`button`,{type:`button`,className:`text-link hourly-sources-link`,onClick:()=>t(_.sourceId),children:n(`hourlyViewSources`).replace(`{n}`,`1`)}):null]})]}),u?(0,R.jsx)(`p`,{className:`hourly-empty hourly-kline-error`,children:u}):null,(0,R.jsxs)(`div`,{className:`hourly-kline-meta`,"aria-live":`polite`,children:[(0,R.jsxs)(`span`,{className:`mono`,children:[qa(x.t),` SGT`]}),(0,R.jsxs)(`span`,{className:`hourly-kline-ohlc`,children:[(0,R.jsxs)(`span`,{children:[`O `,(0,R.jsx)(`strong`,{className:`mono`,children:Ja(x.o)})]}),(0,R.jsxs)(`span`,{children:[`H `,(0,R.jsx)(`strong`,{className:`mono`,children:Ja(x.h)})]}),(0,R.jsxs)(`span`,{children:[`L `,(0,R.jsx)(`strong`,{className:`mono`,children:Ja(x.l)})]}),(0,R.jsxs)(`span`,{className:S?`kline-up`:`kline-down`,children:[`C `,(0,R.jsx)(`strong`,{className:`mono`,children:Ja(x.c)})]})]})]}),(0,R.jsx)(`div`,{className:`hourly-kline-wrap${c?` is-loading`:``}`,children:(0,R.jsxs)(`svg`,{className:`hourly-kline-svg`,viewBox:`0 0 ${y.W} ${y.H}`,role:`img`,"aria-label":n(`hourlyKlineTitle`),children:[y.ticks.map(e=>(0,R.jsxs)(`g`,{children:[(0,R.jsx)(`line`,{className:`hourly-kline-grid`,x1:y.padL,x2:y.padL+y.plotW,y1:e.y,y2:e.y}),(0,R.jsx)(`text`,{className:`hourly-kline-axis`,x:y.padL-6,y:e.y+3,textAnchor:`end`,children:e.label})]},`g-${e.label}`)),y.candles.map(({b:e,cx:t,yH:n,yL:r,bodyTop:i,bodyH:a,up:o})=>(0,R.jsxs)(`g`,{className:o?`kline-candle up`:`kline-candle down`,onMouseEnter:()=>p(e),onMouseLeave:()=>p(null),onFocus:()=>p(e),onBlur:()=>p(null),tabIndex:0,children:[(0,R.jsx)(`line`,{x1:t,x2:t,y1:n,y2:r}),(0,R.jsx)(`rect`,{className:`kline-body`,x:t-y.bodyW/2,y:i,width:y.bodyW,height:a,rx:1}),(0,R.jsx)(`rect`,{className:`hourly-kline-hit`,x:t-y.hitW/2,y:y.padT,width:y.hitW,height:y.plotH})]},e.t)),y.timeLabels.map((e,t)=>{let n=e.x<y.padL+28,r=e.x>y.padL+y.plotW-28,i=n?`start`:r||t===y.timeLabels.length-1?`end`:`middle`;return(0,R.jsx)(`text`,{className:`hourly-kline-axis`,x:e.x,y:y.H-8,textAnchor:i,children:e.label},`${e.x}-${e.label}`)})]})})]})}function $a(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1,year:`numeric`,month:`short`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`})}function eo({open:e,sources:t,highlightIds:n,onClose:r,t:i,lang:a}){if((0,v.useEffect)(()=>{if(!e)return;let t=e=>{e.key===`Escape`&&r()};document.addEventListener(`keydown`,t);let n=document.body.style.overflow;return document.body.style.overflow=`hidden`,()=>{document.removeEventListener(`keydown`,t),document.body.style.overflow=n}},[e,r]),!e)return null;let o=new Set(n||[]),s=o.size>0?t.filter(e=>o.has(e.id)):t;return(0,R.jsxs)(`div`,{className:`sources-modal-root`,role:`presentation`,children:[(0,R.jsx)(`button`,{type:`button`,className:`sources-modal-backdrop`,"aria-label":i(`hourlyClose`),onClick:r}),(0,R.jsxs)(`div`,{className:`sources-modal`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`hourly-sources-title`,children:[(0,R.jsxs)(`div`,{className:`sources-modal-head`,children:[(0,R.jsx)(`h3`,{id:`hourly-sources-title`,children:i(`hourlySourcesTitle`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:r,children:i(`hourlyClose`)})]}),(0,R.jsx)(`p`,{className:`sub sources-modal-sub`,children:o.size>0?i(`hourlySourcesPointSub`).replace(`{n}`,String(s.length)):i(`hourlySourcesSub`)}),s.length===0?(0,R.jsx)(`p`,{className:`sub`,children:i(`hourlyNoSources`)}):(0,R.jsx)(`ul`,{className:`sources-modal-list`,children:s.map(e=>{let t=e.health===`ok`?`hourlyHealthOk`:e.health===`degraded`?`hourlyHealthDegraded`:e.health===`down`?`hourlyHealthDown`:`hourlyHealthUnchecked`,n=`hourlyKind_${e.kind}`;return(0,R.jsx)(`li`,{className:o.has(e.id)?`is-highlight`:void 0,children:(0,R.jsxs)(`a`,{className:`sources-modal-row`,href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:[(0,R.jsx)(`img`,{className:`sources-modal-logo`,src:e.logoUrl,alt:``,width:28,height:28,loading:`lazy`,referrerPolicy:`no-referrer`}),(0,R.jsxs)(`span`,{className:`sources-modal-copy`,children:[(0,R.jsxs)(`span`,{className:`sources-modal-caption-row`,children:[(0,R.jsx)(`span`,{className:`sources-modal-caption`,children:a===`zh-Hant`?e.captionZh:e.captionEn}),(0,R.jsx)(`span`,{className:`sources-modal-health health-${e.health||`unchecked`}`,title:e.detail||void 0,children:i(t)})]}),(0,R.jsxs)(`span`,{className:`sources-modal-meta`,children:[(0,R.jsx)(`span`,{className:`sources-modal-kind`,children:i(n)}),(0,R.jsx)(`span`,{className:`sources-modal-domain`,children:e.domain})]}),(0,R.jsxs)(`span`,{className:`sources-modal-refreshed`,children:[i(`hourlyLastRefreshed`).replace(`{time}`,e.checkedAt?`${$a(e.checkedAt)} SGT`:`—`),typeof e.latencyMs==`number`?` · ${e.latencyMs}ms`:``]})]})]})},e.id)})})]})]})}function to({title:e,points:t,emptyLabel:n,onOpenSources:r,t:i,lang:a,oneLine:o}){if(o){let o=t[0];return(0,R.jsxs)(`section`,{className:`hourly-section hourly-tldr`,children:[(0,R.jsx)(`h3`,{children:e}),o?(0,R.jsxs)(`div`,{className:`hourly-tldr-line`,children:[((a===`zh-Hant`||a===`zh-Hans`)&&o.zh||o.en).split(/\n+/).map(e=>e.trim()).filter(Boolean).map((e,t)=>(0,R.jsx)(`p`,{children:e},t)),o.sourceIds.length?(0,R.jsx)(`button`,{type:`button`,className:`text-link hourly-sources-link`,onClick:()=>r(o.sourceIds),children:i(`hourlyViewSources`).replace(`{n}`,String(o.sourceIds.length))}):null]}):(0,R.jsx)(`p`,{className:`hourly-empty`,children:n})]})}return(0,R.jsxs)(`section`,{className:`hourly-section`,children:[(0,R.jsx)(`h3`,{children:e}),t.length===0?(0,R.jsx)(`p`,{className:`hourly-empty`,children:n}):(0,R.jsx)(`ol`,{className:`hourly-points`,children:t.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`div`,{className:`hourly-point-rank`,"aria-hidden":!0,children:e.rank}),(0,R.jsxs)(`div`,{className:`hourly-point-body`,children:[(0,R.jsx)(`p`,{children:a===`zh-Hant`?e.zh:e.en}),e.sourceIds.length?(0,R.jsx)(`button`,{type:`button`,className:`text-link hourly-sources-link`,onClick:()=>r(e.sourceIds),children:i(`hourlyViewSources`).replace(`{n}`,String(e.sourceIds.length))}):null]})]},`${e.rank}-${e.en.slice(0,24)}`))})]})}function no({sentiment:e,lang:t}){let{t:n}=z(),r=(e.score+100)/200*100,i=t===`zh-Hant`?e.definitionZh:e.definitionEn,a=t===`zh-Hant`?e.labelZh:e.labelEn,o=e.score>0?`+${e.score}`:String(e.score);return(0,R.jsxs)(`div`,{className:`sentiment-meter`,tabIndex:0,children:[(0,R.jsxs)(`div`,{className:`sentiment-meter-top`,children:[(0,R.jsx)(`span`,{className:`sentiment-meter-title`,children:n(`hourlySentiment`)}),(0,R.jsxs)(`span`,{className:`sentiment-meter-pill`,style:{background:e.color},children:[a,` · `,o]})]}),(0,R.jsxs)(`div`,{className:`sentiment-track`,role:`meter`,"aria-valuemin":-100,"aria-valuemax":100,"aria-valuenow":e.score,"aria-label":`${n(`hourlySentiment`)}: ${a} ${o}`,children:[(0,R.jsx)(`div`,{className:`sentiment-track-gradient`,"aria-hidden":!0}),(0,R.jsx)(`div`,{className:`sentiment-needle`,style:{left:`calc(${r}% - 7px)`,borderColor:e.color},"aria-hidden":!0})]}),(0,R.jsxs)(`div`,{className:`sentiment-scale`,"aria-hidden":!0,children:[(0,R.jsx)(`span`,{children:`−100`}),(0,R.jsx)(`span`,{children:`0`}),(0,R.jsx)(`span`,{children:`+100`})]}),(0,R.jsxs)(`div`,{className:`sentiment-tooltip`,role:`tooltip`,children:[(0,R.jsx)(`p`,{className:`sentiment-tooltip-title`,children:n(`hourlySentimentHow`)}),(0,R.jsx)(`ul`,{children:i.map(e=>(0,R.jsx)(`li`,{children:e},e))})]})]})}function ro({report:e,onOpenSources:t}){let{t:n,lang:r}=z(),i=r===`zh-Hant`?Ka:Ga,a=e.sentiment??Ha(e.opportunity||[],e.risk||[]);return(0,R.jsxs)(`article`,{className:`hourly-card`,children:[(0,R.jsxs)(`header`,{className:`hourly-card-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`hourly-kicker`,children:n(`hourlyReportKicker`)}),(0,R.jsxs)(`h3`,{children:[n(`hourlyReportTitle`),` · `,e.hourKey,` SGT`]}),(0,R.jsxs)(`p`,{className:`sub`,children:[$a(e.createdAt),` SGT`]})]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>t(e.sources),disabled:!e.sources.length,children:n(`hourlyAllSources`).replace(`{n}`,String(e.sources.length))})]}),(0,R.jsx)(no,{sentiment:a,lang:r}),(0,R.jsx)(Qa,{series:e.kline,onOpenSource:n=>t(e.sources,[n])}),(0,R.jsx)(`div`,{className:`hourly-bilingual-note sub`,children:n(`hourlyBilingualNote`)}),(0,R.jsx)(to,{title:n(`hourlyTldr`),points:e.tldr,emptyLabel:i,t:n,lang:r,oneLine:!0,onOpenSources:n=>t(e.sources,n)}),(0,R.jsx)(to,{title:n(`hourlyOpportunity`),points:e.opportunity,emptyLabel:i,t:n,lang:r,onOpenSources:n=>t(e.sources,n)}),(0,R.jsx)(to,{title:n(`hourlyRisk`),points:e.risk,emptyLabel:i,t:n,lang:r,onOpenSources:n=>t(e.sources,n)}),(0,R.jsxs)(`section`,{className:`hourly-section hourly-vex`,children:[(0,R.jsx)(`h3`,{children:n(`hourlyVexTitle`)}),(0,R.jsx)(`p`,{className:`hourly-empty`,children:r===`zh-Hant`?e.vexNoteZh:e.vexNoteEn})]})]})}function io({health:e,composite:t,spot:n}){let{t:r,lang:i}=z(),[a,o]=(0,v.useState)(()=>za()),[s,c]=(0,v.useState)(!1),[l,u]=(0,v.useState)(null),[d,f]=(0,v.useState)(!1),[p,m]=(0,v.useState)([]),[h,g]=(0,v.useState)(),_=a[0]??null,y=(0,v.useMemo)(()=>a.slice(1,12),[a]),b=(0,v.useCallback)(async()=>{c(!0),u(null);try{let r=await Wa({health:e,composite:t,spot:n});o(e=>{let t=[r,...e.filter(e=>e.hourKey!==r.hourKey)].slice(0,48);return Ba(t),t})}catch(e){u(e instanceof Error?e.message:String(e))}finally{c(!1)}},[e,t,n]);(0,v.useEffect)(()=>{let e=!1,t=0,n=()=>{let e=new Intl.DateTimeFormat(`en-CA`,{timeZone:`Asia/Singapore`,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,hour12:!1}),t=Object.fromEntries(e.formatToParts(new Date).map(e=>[e.type,e.value]));return`${t.year}-${t.month}-${t.day}T${t.hour}`},r=async()=>{if(e)return;let i=za()[0];i&&i.hourKey===n()||await b(),e||(t=window.setTimeout(()=>{r()},Ua()))};return r(),()=>{e=!0,window.clearTimeout(t)}},[b]);let x=(e,t)=>{let n=t&&t.length>0?e.filter(e=>t.includes(e.id)):e;m(n),g(t&&t.length>0?t:void 0),f(!0)};return(0,R.jsxs)(`div`,{className:`panel hourly-scan-panel`,children:[(0,R.jsxs)(`div`,{className:`hourly-toolbar`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h2`,{children:r(`hourlyTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:r(`hourlySub`)})]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:s,onClick:()=>void b(),children:r(s?`hourlyScanning`:`hourlyScanNow`)})]}),l?(0,R.jsx)(`p`,{className:`feed-error`,children:l}):null,!_&&!s?(0,R.jsx)(`p`,{className:`sub`,children:r(`hourlyEmpty`)}):null,_?(0,R.jsx)(ro,{report:_,onOpenSources:x}):null,y.length?(0,R.jsxs)(`div`,{className:`hourly-history`,children:[(0,R.jsx)(`h3`,{children:r(`hourlyHistory`)}),y.map(e=>(0,R.jsxs)(`details`,{className:`hourly-history-item`,children:[(0,R.jsxs)(`summary`,{children:[e.hourKey,` SGT · `,$a(e.createdAt),` ·`,` `,i===`zh-Hant`?`要點`:`points`,` `,e.tldr.length+e.opportunity.length+e.risk.length]}),(0,R.jsx)(ro,{report:e,onOpenSources:x})]},e.id))]}):null,(0,R.jsx)(eo,{open:d,sources:p,highlightIds:h,onClose:()=>f(!1),t:r,lang:i})]})}var ao=`quote-ai-troubleshooting-bot/1.0 (+https://quote-ai-troubleshooting-bot.vercel.app)`;async function oo(e,t=12e3){try{let n=await fetch(e,{headers:{Accept:`application/json`,"User-Agent":ao},signal:AbortSignal.timeout(t)});return n.ok?await n.json():null}catch{return null}}var so=[`https://data-api.binance.vision`,`https://api.binance.com`];async function co(e){for(let t of so){let n=await oo(`${t}/api/v3/ticker/24hr?symbol=${encodeURIComponent(e)}`);if(!n?.lastPrice)continue;let r=Number(n.lastPrice),i=n.priceChangePercent==null?void 0:Number(n.priceChangePercent);if(Number.isFinite(r))return{last:r,changePct:Number.isFinite(i)?i:void 0}}return null}async function lo(e){let t=(await oo(`https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(e)}`))?.data?.[0];if(!t?.last)return null;let n=Number(t.last);if(!Number.isFinite(n))return null;let r,i=t.sodUtc8==null?NaN:Number(t.sodUtc8);return Number.isFinite(i)&&i>0&&(r=(n-i)/i*100),{last:n,changePct:r}}async function uo(e){for(let t of[`https://query1.finance.yahoo.com`,`https://query2.finance.yahoo.com`]){let n=(await oo(`${t}/v8/finance/chart/${encodeURIComponent(e)}?interval=1d&range=5d`))?.chart?.result?.[0]?.meta,r=Number(n?.regularMarketPrice);if(!Number.isFinite(r))continue;let i=Number(n?.chartPreviousClose??n?.previousClose);return{last:r,changePct:Number.isFinite(i)&&i>0?(r-i)/i*100:void 0,sourceUrl:`https://finance.yahoo.com/quote/${encodeURIComponent(e)}`}}return null}async function fo(e){let t=`https://stooq.com/q/l/?s=${encodeURIComponent(e)}&f=sd2t2ohlcv&h&e=csv`;try{let n=await fetch(t,{headers:{Accept:`text/csv,text/plain,*/*`,"User-Agent":ao},signal:AbortSignal.timeout(12e3)});if(!n.ok)return null;let r=(await n.text()).trim().split(/\r?\n/);if(r.length<2)return null;let i=r[1].split(`,`),a=Number(i[3]),o=Number(i[6]);return Number.isFinite(o)?{last:o,changePct:Number.isFinite(a)&&a>0?(o-a)/a*100:void 0,sourceUrl:`https://stooq.com/q/?s=${encodeURIComponent(e)}`}:null}catch{return null}}async function po(e){try{if(e===`EUR`){let e=await oo(`https://api.frankfurter.app/latest?from=EUR&to=USD`),t=Number(e?.rates?.USD);return Number.isFinite(t)?{last:t,sourceUrl:`https://www.frankfurter.app/`}:null}let t=await oo(`https://api.frankfurter.app/latest?from=USD&to=${encodeURIComponent(e)}`),n=Number(t?.rates?.[e]);return Number.isFinite(n)?{last:n,sourceUrl:`https://www.frankfurter.app/`}:null}catch{return null}}async function mo(e){let t=await uo(e.yahoo);if(t)return{last:t.last,changePct:t.changePct,source:`Yahoo Finance`,sourceUrl:t.sourceUrl};if(e.stooq){let t=await fo(e.stooq);if(t)return{last:t.last,changePct:t.changePct,source:`Stooq`,sourceUrl:t.sourceUrl}}if(e.frankfurter){let t=await po(e.frankfurter);if(t)return{last:t.last,source:`Frankfurter / ECB`,sourceUrl:t.sourceUrl}}return null}async function ho(){let e=await oo(`https://api.gold-api.com/price/XAU`),t=Number(e?.price);return Number.isFinite(t)?{last:t}:null}var go=[{id:`btc`,class:`crypto`,symbol:`BTCUSDT`,nameZh:`比特币 BTC`,nameEn:`Bitcoin BTC`,fetch:async()=>{let e=await co(`BTCUSDT`)||await lo(`BTC-USDT-SWAP`).then(e=>e?{last:e.last,changePct:e.changePct}:null);return e?{last:e.last,changePct:e.changePct,source:`Binance / OKX`,sourceUrl:`https://www.binance.com/en/trade/BTC_USDT`,asOf:Date.now()}:null}},{id:`eth`,class:`crypto`,symbol:`ETHUSDT`,nameZh:`以太坊 ETH`,nameEn:`Ethereum ETH`,fetch:async()=>{let e=await co(`ETHUSDT`)||await lo(`ETH-USDT-SWAP`).then(e=>e?{last:e.last,changePct:e.changePct}:null);return e?{last:e.last,changePct:e.changePct,source:`Binance / OKX`,sourceUrl:`https://www.binance.com/en/trade/ETH_USDT`,asOf:Date.now()}:null}},{id:`sol`,class:`crypto`,symbol:`SOLUSDT`,nameZh:`Solana SOL`,nameEn:`Solana SOL`,fetch:async()=>{let e=await co(`SOLUSDT`);return e?{last:e.last,changePct:e.changePct,source:`Binance`,sourceUrl:`https://www.binance.com/en/trade/SOL_USDT`,asOf:Date.now()}:null}},{id:`spx`,class:`equity`,symbol:`^GSPC`,nameZh:`标普 500`,nameEn:`S&P 500`,fetch:async()=>{let e=await mo({yahoo:`^GSPC`,stooq:`^spx`});return e?{...e,asOf:Date.now()}:null}},{id:`ndx`,class:`equity`,symbol:`^IXIC`,nameZh:`纳斯达克综合`,nameEn:`Nasdaq Composite`,fetch:async()=>{let e=await mo({yahoo:`^IXIC`,stooq:`^ndq`});return e?{...e,asOf:Date.now()}:null}},{id:`dji`,class:`equity`,symbol:`^DJI`,nameZh:`道琼斯工业`,nameEn:`Dow Jones`,fetch:async()=>{let e=await mo({yahoo:`^DJI`,stooq:`^dji`});return e?{...e,asOf:Date.now()}:null}},{id:`hsi`,class:`equity`,symbol:`^HSI`,nameZh:`恒生指数`,nameEn:`Hang Seng`,fetch:async()=>{let e=await mo({yahoo:`^HSI`,stooq:`^hsi`});return e?{...e,asOf:Date.now()}:null}},{id:`eurusd`,class:`forex`,symbol:`EURUSD=X`,nameZh:`欧元 / 美元`,nameEn:`EUR/USD`,fetch:async()=>{let e=await mo({yahoo:`EURUSD=X`,stooq:`eurusd`,frankfurter:`EUR`});return e?{...e,asOf:Date.now()}:null}},{id:`usdjpy`,class:`forex`,symbol:`USDJPY=X`,nameZh:`美元 / 日元`,nameEn:`USD/JPY`,fetch:async()=>{let e=await mo({yahoo:`USDJPY=X`,stooq:`usdjpy`,frankfurter:`JPY`});return e?{...e,asOf:Date.now()}:null}},{id:`gbpusd`,class:`forex`,symbol:`GBPUSD=X`,nameZh:`英镑 / 美元`,nameEn:`GBP/USD`,fetch:async()=>{let e=await mo({yahoo:`GBPUSD=X`,stooq:`gbpusd`});return e?{...e,asOf:Date.now()}:null}},{id:`usdcnh`,class:`forex`,symbol:`USDCNH=X`,nameZh:`美元 / 离岸人民币`,nameEn:`USD/CNH`,fetch:async()=>{let e=await mo({yahoo:`USDCNH=X`,stooq:`usdcnh`,frankfurter:`CNY`});return e?{...e,asOf:Date.now()}:null}},{id:`xau`,class:`commodity`,symbol:`XAUUSD`,nameZh:`黄金 XAU`,nameEn:`Gold XAU`,fetch:async()=>{let e=await mo({yahoo:`GC=F`,stooq:`gc.f`});if(e)return{...e,asOf:Date.now()};let t=await ho();return t?{last:t.last,source:`gold-api.com`,sourceUrl:`https://gold-api.com/`,asOf:Date.now()}:null}},{id:`wti`,class:`commodity`,symbol:`CL=F`,nameZh:`WTI 原油`,nameEn:`WTI Crude`,fetch:async()=>{let e=await mo({yahoo:`CL=F`,stooq:`cl.f`});return e?{...e,asOf:Date.now()}:null}},{id:`brent`,class:`commodity`,symbol:`BZ=F`,nameZh:`布伦特原油`,nameEn:`Brent Crude`,fetch:async()=>{let e=await mo({yahoo:`BZ=F`,stooq:`ukoil`});return e?{...e,asOf:Date.now()}:null}},{id:`silver`,class:`commodity`,symbol:`SI=F`,nameZh:`白银`,nameEn:`Silver`,fetch:async()=>{let e=await mo({yahoo:`SI=F`,stooq:`si.f`});return e?{...e,asOf:Date.now()}:null}}];async function _o(e,t,n){let r=Array(e.length),i=0,a=Array.from({length:Math.min(t,e.length)},async()=>{for(;i<e.length;){let t=i++;r[t]=await n(e[t])}});return await Promise.all(a),r}async function vo(){let e=(await _o(go,3,async e=>{try{let t=await e.fetch();return t?{id:e.id,class:e.class,symbol:e.symbol,nameZh:e.nameZh,nameEn:e.nameEn,...t}:null}catch{return null}})).filter(Boolean),t={crypto:[],equity:[],forex:[],commodity:[]};for(let n of e)t[n.class].push(n);let n=[...e.filter(e=>e.changePct!=null&&Number.isFinite(e.changePct))].sort((e,t)=>(t.changePct||0)-(e.changePct||0)),r={up:n.filter(e=>(e.changePct||0)>0).slice(0,3),down:n.filter(e=>(e.changePct||0)<0).slice(-3).reverse()},i=new Map;for(let t of e)i.has(t.source)||i.set(t.source,t.sourceUrl);let a=[];if(!e.length)a.push(`All market feeds unavailable — retry shortly.`);else{let t=go.filter(t=>!e.some(e=>e.id===t.id)).map(e=>e.symbol);t.length&&a.push(`Partial coverage — missing: ${t.join(`, `)}`)}return{quotes:e,byClass:t,notes:a,sources:[...i.entries()].map(([e,t])=>({label:e,url:t})),fetchedAt:Date.now(),movers:r}}var yo=[`crypto`,`equity`,`forex`,`commodity`];function bo(e,t){return e===`en`?{crypto:`Crypto`,equity:`Equities`,forex:`FX`,commodity:`Commodities`}[t]:{crypto:`加密貨幣`,equity:`股票指數`,forex:`外匯`,commodity:`大宗商品`}[t]}function xo(e){let t=Math.abs(e.last);return t>=1e3?e.last.toLocaleString(`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2}):e.class===`forex`?t>=10?e.last.toFixed(3):e.last.toFixed(5):t>=1?e.last.toFixed(2):e.last.toFixed(4)}function So(e){return e.changePct==null||!Number.isFinite(e.changePct)?`—`:`${e.changePct>=0?`+`:``}${e.changePct.toFixed(2)}%`}function Co(){let{t:e,lang:t}=z(),[n,r]=(0,v.useState)(null),[i,a]=(0,v.useState)(null),[o,s]=(0,v.useState)(!1),c=(0,v.useCallback)(async()=>{s(!0),a(null);try{try{let e=await fetch(`/api/market/board`,{cache:`no-store`}),t=e.headers.get(`content-type`)||``;if(e.ok&&t.includes(`application/json`)){let t=await e.json();if(t.ok&&t.board){r(t.board);return}}}catch{}r(await vo())}catch(e){a(e instanceof Error?e.message:String(e))}finally{s(!1)}},[]);(0,v.useEffect)(()=>{c();let e=window.setInterval(()=>void c(),6e4);return()=>window.clearInterval(e)},[c]);let l=n?.fetchedAt?new Date(n.fetchedAt).toLocaleString(t===`en`?`en-SG`:`zh-HK`,{timeZone:`Asia/Singapore`,hour12:!1}):`—`;return(0,R.jsxs)(`section`,{className:`panel multi-asset-board`,"aria-label":e(`multiAssetTitle`),children:[(0,R.jsxs)(`div`,{className:`panel-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`kicker`,children:e(`multiAssetKicker`)}),(0,R.jsx)(`h2`,{children:e(`multiAssetTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`multiAssetSub`)})]}),(0,R.jsxs)(`div`,{className:`panel-actions`,children:[(0,R.jsx)(`span`,{className:`muted`,children:e(`multiAssetAsOf`).replace(`{time}`,l)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>void c(),disabled:o,children:e(o?`hourlyScanning`:`multiAssetRefresh`)})]})]}),i&&(0,R.jsx)(`p`,{className:`error-banner`,children:i}),n&&(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`div`,{className:`multi-asset-grid`,children:yo.map(e=>{let r=n.byClass[e]||[];return r.length?(0,R.jsxs)(`div`,{className:`multi-asset-col`,children:[(0,R.jsx)(`h3`,{children:bo(t,e)}),(0,R.jsx)(`ul`,{children:r.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsxs)(`a`,{href:e.sourceUrl,target:`_blank`,rel:`noreferrer`,children:[(0,R.jsx)(`span`,{className:`ma-name`,children:t===`en`?e.nameEn:e.nameZh}),(0,R.jsx)(`span`,{className:`ma-sym`,children:e.symbol})]}),(0,R.jsx)(`span`,{className:`ma-px`,children:xo(e)}),(0,R.jsx)(`span`,{className:(e.changePct||0)>=0?`ma-chg up`:`ma-chg down`,children:So(e)})]},e.id))})]},e):null})}),(n.movers.up.length>0||n.movers.down.length>0)&&(0,R.jsxs)(`p`,{className:`multi-asset-movers`,children:[(0,R.jsx)(`strong`,{children:e(`multiAssetMovers`)}),` `,n.movers.up.map(e=>(0,R.jsxs)(`span`,{className:`ma-chip up`,children:[t===`en`?e.nameEn:e.nameZh,` `,So(e)]},`u-${e.id}`)),n.movers.down.map(e=>(0,R.jsxs)(`span`,{className:`ma-chip down`,children:[t===`en`?e.nameEn:e.nameZh,` `,So(e)]},`d-${e.id}`))]}),n.notes?.length>0&&(0,R.jsx)(`ul`,{className:`muted`,children:n.notes.map(e=>(0,R.jsx)(`li`,{children:e},e))})]})]})}function wo(e){let{t}=z(),{rules:n,setRules:r}=e,i=e=>t=>{let i=Number(t.target.value);Number.isFinite(i)&&r({...n,[e]:i})};return(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`div`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:t(`rulesTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:t(`rulesSub`)}),(0,R.jsx)(`div`,{className:`rules-grid`,children:Zn.map(e=>(0,R.jsxs)(`article`,{className:`rule-card`,children:[(0,R.jsx)(`h3`,{children:t(e.title)}),(0,R.jsx)(`p`,{children:t(e.detail)})]},e.id))})]}),(0,R.jsxs)(`div`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:t(`tunableTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:t(`tunableSub`)}),(0,R.jsxs)(`div`,{className:`form-grid`,children:[(0,R.jsxs)(`label`,{children:[t(`watchDev`),(0,R.jsx)(`input`,{type:`number`,value:n.watchDeviationBps,onChange:i(`watchDeviationBps`)})]}),(0,R.jsxs)(`label`,{children:[t(`alertDev`),(0,R.jsx)(`input`,{type:`number`,value:n.alertDeviationBps,onChange:i(`alertDeviationBps`)})]}),(0,R.jsxs)(`label`,{children:[t(`minAlertSources`),(0,R.jsx)(`input`,{type:`number`,value:n.minAlertSources,onChange:i(`minAlertSources`)})]}),(0,R.jsxs)(`label`,{children:[t(`minExchangeWatch`),(0,R.jsx)(`input`,{type:`number`,value:n.minExchangeWatch,onChange:i(`minExchangeWatch`)})]}),(0,R.jsxs)(`label`,{children:[t(`minLpWatch`),(0,R.jsx)(`input`,{type:`number`,value:n.minLpWatch,onChange:i(`minLpWatch`)})]}),(0,R.jsxs)(`label`,{children:[t(`compositeMove`),(0,R.jsx)(`input`,{type:`number`,value:n.compositeMoveBps5m,onChange:i(`compositeMoveBps5m`)})]}),(0,R.jsxs)(`label`,{children:[t(`staleAfter`),(0,R.jsx)(`input`,{type:`number`,value:n.staleAfterMs,onChange:i(`staleAfterMs`)})]}),(0,R.jsxs)(`label`,{children:[t(`cooldown`),(0,R.jsx)(`input`,{type:`number`,value:n.cooldownMs,onChange:i(`cooldownMs`)})]}),(0,R.jsxs)(`label`,{children:[t(`pollInterval`),(0,R.jsx)(`input`,{type:`number`,value:n.pollIntervalMs,onChange:i(`pollIntervalMs`)})]})]})]})]})}function To({mon:e}){let{t}=z();return(0,R.jsxs)(`div`,{className:`market-condition`,children:[(0,R.jsx)(`div`,{className:`subnav-scroll`,"data-scroll-hint":`1`,children:(0,R.jsxs)(`div`,{className:`subnav`,role:`tablist`,"aria-label":t(`navMarket`),children:[(0,R.jsx)(Cn,{to:`/market`,end:!0,children:t(`navHourly`)}),(0,R.jsx)(Cn,{to:`/market/briefings`,children:t(`navBriefings`)}),(0,R.jsx)(Cn,{to:`/market/health`,children:t(`navHealth`)}),(0,R.jsx)(Cn,{to:`/market/rules`,children:t(`navRules`)}),(0,R.jsx)(Cn,{to:`/market/archive`,children:t(`navArchive`)})]})}),(0,R.jsxs)(Lt,{children:[(0,R.jsx)(I,{index:!0,element:(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(Co,{}),(0,R.jsx)(io,{health:e.health,composite:e.composite,spot:e.spot})]})}),(0,R.jsx)(I,{path:`briefings`,element:(0,R.jsx)(mi,{briefings:e.briefings,onArchive:e.archiveBriefing})}),(0,R.jsx)(I,{path:`health`,element:(0,R.jsx)(Pi,{health:e.health,composite:e.composite,spot:e.spot,tickAt:e.tickAt,compositeMoveBps5m:e.compositeMoveBps5m,lastTriggerReason:e.lastTriggerReason,anchorsLive:e.anchorsLive,polling:e.polling,setPolling:e.setPolling,forceStress:e.forceStress,setForceStress:e.setForceStress,refresh:e.refresh,error:e.error,priceHistory:e.priceHistory,briefings:e.briefings})}),(0,R.jsx)(I,{path:`rules`,element:(0,R.jsx)(wo,{rules:e.rules,setRules:e.setRules})}),(0,R.jsx)(I,{path:`archive`,element:(0,R.jsx)(hi,{briefings:e.briefings,onUnarchive:e.unarchiveBriefing})}),(0,R.jsx)(I,{path:`*`,element:(0,R.jsx)(Ft,{to:`/market`,replace:!0})})]})]})}var Eo={source:`https://quote-ops-three.vercel.app/api/kb`,fetchedAt:`2026-11-25T12:18:02Z`,fetchedNote:`Snapshot of CFD Broker Pricing only (excludes V Exchange perpetual).`,productLine:`cfd-broker`,knowledge:[{id:`article-art-evidence-chains`,title:`三条跨部门证据链 / Three Cross-Team Evidence Chains`,body:`可供 Monitor 2.0 与报价兜底复用的证据链。

Reusable chains for Monitor 2.0 and pricing backstop work.

1) Pricing → Trading → Dealing
报价异常 → 异常成交 → Markout → 对冲影响 → RCA
最适合结合报价兜底项目。

2) Account → Trading → Finance
关联账户 → 反向仓位/奖励 → 返佣及资金影响 → Fraud Review
需要 Fraud、Finance、Compliance Owner。

3) Trading/API → Infrastructure → Security
异常交易请求 → 系统负载 → 执行或资金异常 → Security Review
需要 R&D 与 Security。

86 项是广覆盖初始清单，不表示均已在 Vantage 发生，也不表示全部属于违规。正式规则库应按场景归并，避免重复告警。

管理原则：Healthy 盈利客户是正常经营风险；Abusive 需要证据；Malicious 需要安全与合规响应。

1) Pricing → Trading → Dealing
quote anomaly → abnormal fill → markout → hedge impact → RCA
Best fit for pricing backstop projects.

2) Account → Trading → Finance
linked accounts → reverse positions/rewards → rebate & funding impact → Fraud Review
Needs Fraud, Finance, Compliance owners.

3) Trading/API → Infrastructure → Security
abnormal trade requests → system load → exec or funding anomalies → Security Review
Needs R&D + Security.

The 86 scenarios are a broad discovery checklist — not proof that all occurred at Vantage, nor that all are legal breaches. Production rules should merge overlapping mechanisms to avoid alert duplication.

Management principle: Healthy profitable clients are normal business risk; Abusive behaviour needs evidence; Malicious activity needs security and compliance response.`,tags:[`evidence`,`monitor-2.0`,`org`,`cfd-broker`],kind:`article`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`article-art-framework`,title:`统一六模块检测框架 / Unified Six-Module Detection Framework`,body:`不要开发 86 套独立检测。六大模块共享底层特征。

Do not build 86 siloed detectors. Share underlying features across six modules.

输入：客户订单/成交/资金/登录 + 报价及执行证据（LP、PE、MT、Quote ID）。

模块：
1. 交易行为 Trading Behaviour
2. 账户关联 Account Linkage
3. 支付与欺诈 Payment & Fraud
4. 安全与 API 滥用 Security & API Abuse
5. 报价利用 Pricing Exploitation
6. 敞口与经济影响 Exposure & Economic Impact

统一风险候选事件 → 处置：
- 证据不足 → 正常交易 / 继续监控
- 证据部分 → 人工调查
- 证据充分 → 合规审核及授权处置

最有用特征：短窗口 Markout；Quote Age + 价格偏离；账户关联；对冲滑点 + Broker PnL；订单/API 行为。

滥用判定建议保留四类证据：行为模式；系统缺陷或明确规则依据；实际经济影响；人工/合规结论。不是每个案件都必须造成实际损失，但不能缺少事实基础。

Inputs: client orders/fills/funds/logins + quote/exec evidence (LP, PE, MT, Quote ID).

Modules:
1. Trading Behaviour
2. Account Linkage
3. Payment & Fraud
4. Security & API Abuse
5. Pricing Exploitation
6. Exposure & Economic Impact

All modules feed unified risk candidate events → disposition:
- Insufficient evidence → healthy / keep monitoring
- Partial evidence → human investigation
- Sufficient evidence → compliance review & authorised action

Top features: short-horizon markout; quote age + price deviation; account linkage; hedge slippage + broker PnL; order/API behaviour.

Abuse adjudication should keep four evidence types: behaviour pattern; system defect or clear rule basis; economic impact; human/compliance conclusion. Loss is not required for every case, but facts are.`,tags:[`framework`,`monitor-2.0`,`cfd-broker`],kind:`article`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`article-art-healthy-vs-abusive`,title:`Healthy vs Abusive：XAUUSD Markout 例 / Healthy vs Abusive: XAUUSD Markout Example`,body:`同样正向 Markout，三种不同结论。

Same positive markout, three different dispositions.

多名客户在 XAUUSD 连续正向 Markout：

客户 A — 正常跟随趋势，成交时价格新鲜，LP 报价合理。即使赚 10 万美元 → Healthy。

客户 B — 大量交易集中在 MT 报价明显过期窗口，外部可靠参考价已变，且反复与某 Publisher 故障相关 → Potential Pricing Exploitation → 人工调查，而非直接认定欺诈。

客户 C — 有独立证据证明非法控制其他账户或未经授权篡改交易请求 → Malicious/Fraud → 安全及合规流程。

关键：先确认 Broker 自己有没有错误，再判断客户有没有违规。

Two (or three) clients show continuous positive markout on XAUUSD:

Client A — follows trend; quotes fresh at fill; LP quotes reasonable. Even if +$100k profit → Healthy.

Client B — fills concentrate in windows where MT quotes are clearly stale; external reliable mid already moved; repeatedly correlates with a publisher fault → Potential Pricing Exploitation → human investigation, not automatic fraud.

Client C — independent evidence of illegal control of other accounts or unauthorised request tampering → Malicious/Fraud → security + compliance process.

Key: confirm whether the broker erred first, then whether the client breached rules.`,tags:[`example`,`markout`,`disposition`,`cfd-broker`],kind:`article`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`article-art-principles`,title:`判断原则：H / T / A / M / Judgment Principles: H / T / A / M`,body:`Broker 亏损不是客户违规的证据。分类必须有证据。

Broker loss is not proof of client abuse. Classify with evidence.

核心原则：Broker 亏钱 ≠ 客户违规。客户可通过正常交易持续盈利；Broker 应通过正确报价、对冲和风险管理控制自身损失，而不是因为客户盈利就认定其恶意。

分类：
- H Healthy — 正常合法盈利，即使 Broker 亏损。正常执行，管理敞口及对冲。
- T Toxic / Review — 不利选择风险，未必违规。监控、调查、改善报价和执行。
- A Abusive — 利用已确认系统缺陷，或违反适用规则/合同。保留证据、修复漏洞、合规复核。
- M Malicious / Fraud — 欺诈、未经授权操作或恶意技术攻击。安全响应、限制风险、调查及依法处置。

目录中的频率 F4–F1 与严重度 P0–P3 为行业经验估计，不是 Vantage 实际事件数据。

公平执行：开户与执行规则必须公平透明；不能仅因 Markout 对 Broker 不利就追溯改变交易结果。FCA 对 CFD 强调公平执行、客户利益及市场滥用监控。

Core principle: Broker 亏钱 ≠ 客户违规. Clients may profit through legitimate trading; the broker manages loss via correct quoting, hedging, and risk — not by labelling profitable clients as malicious.

Classes:
- H Healthy — lawful profitable trading even if the broker loses. Execute normally; manage exposure/hedge.
- T Toxic / Review — adverse selection risk, not necessarily a rule breach. Monitor, investigate, improve quote/exec.
- A Abusive — confirmed use of system defects or breach of applicable rules/contracts. Preserve evidence, fix defects, compliance review.
- M Malicious / Fraud — fraud, unauthorised ops, or technical attacks. Security response, risk containment, lawful investigation.

Frequency F4–F1 and severity P0–P3 in the catalog are industry-experience estimates, not Vantage incident rates.

Fair execution: account opening and execution rules must be fair and transparent. Do not retrospectively alter trade outcomes solely because markout was adverse to the broker. FCA CFD supervision emphasises fair execution, client interests, and market-abuse monitoring.`,tags:[`principles`,`classification`,`fca`,`cfd-broker`],kind:`article`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`article-art-priority`,title:`优先检测什么 / What to Detect First`,body:`优先系统性损失与市场滥用，而不是单纯谁让 Broker 亏钱。

Prioritise systemic loss and market abuse — not merely who made the broker lose money.

P0 重点：
- 旧价 / Bad Tick 成交 — Pricing + Trading — Quote Age、Quote Version、异常成交
- 异常价格穿透及可利用性 — Pricing + Dealing — Price Deviation、Markout、Hedge Loss
- Margin / Stop-Out 漏洞 — Trading + Admin — 保证金独立校验、持仓及强平状态
- 未授权资金操作及账户接管 — Security + Finance — 登录风险、资金变更、异常出金
- 关联账户规避限额造成重大敞口 — Dealing + Compliance — UBO 敞口、集中度
- 市场操纵、洗钱、内幕交易 — Compliance — 交易行为与关联账户、异常资金流

P1 重点：
- 延迟套利候选 — Pricing + RO — Quote Age + 正向 Markout + 价格缺陷证据
- Bonus / IB / Swap 滥用 — Fraud + Finance
- Cross-Server / Failover 套利 — Pricing + R&D
- API / EA 恶意流量 — R&D + Security

P0 focus:
- Stale price / bad tick fills — Pricing + Trading — Quote Age, Quote Version, abnormal fills
- Abnormal price penetration / exploitability — Pricing + Dealing — Price Deviation, Markout, Hedge Loss
- Margin / stop-out holes — Trading + Admin — independent margin, positions, stop-out state
- Unauthorised fund ops & ATO — Security + Finance — login risk, fund changes, abnormal withdrawals
- Linked accounts bypassing limits into large exposure — Dealing + Compliance — UBO exposure, concentration
- Market manipulation, ML, insider dealing — Compliance — behaviour + linkage + fund flows

P1 focus:
- Latency arb candidates — Pricing + RO — Quote Age + positive markout + defect evidence
- Bonus / IB / swap abuse — Fraud + Finance
- Cross-server / failover arb — Pricing + R&D
- API / EA malicious traffic — R&D + Security`,tags:[`priority`,`p0`,`monitor`,`cfd-broker`],kind:`article`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-account-graph`,title:`账户关联 / 欺诈图谱 / Account Linkage / Fraud Graph`,body:`设备、KYC、支付、IP、UBO 关联，供多账户审查。

Device, KYC, payment, IP, UBO links for multi-account reviews.

## 引擎
Graph / Postgres (placeholder)

## 访问
- Host: \`FRAUD_GRAPH_HOST.placeholder.internal\`
- Port: \`5432\`

## 说明
关联 ≠ 串通；必须人工/合规复核。

## 关键表
- **entities** — 个人/机构节点及 KYC 状态
- **edges** — 边类型（设备/卡/IP/受益人）、强度、证据 ID

## 权限
- Fraud
- Compliance

## Owner
Fraud

## Engine
Graph / Postgres (placeholder)

## Access
- Host: \`FRAUD_GRAPH_HOST.placeholder.internal\`
- Port: \`5432\`

## Notes
Linkage ≠ collusion; always require human/compliance review.

## Key tables
- **entities** — Person/org nodes with KYC status
- **edges** — edge_type (device, card, ip, beneficiary), strength, evidence_id

## Access roles
- Fraud
- Compliance

## Owner
Fraud`,tags:[`database`,`account-graph`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-config`,title:`报价配置与品种主数据 / Pricing Config & Symbol Master`,body:`Markup、价带、切源策略、合约乘数、账户组参数。

Markup profiles, bands, failover policy, contract size, account-group params.

## 引擎
PostgreSQL + Git-backed config (placeholder)

## 访问
- Host: \`CONFIG_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## 说明
每次发布带版本；生产读取固定版本。

## 关键表
- **markup_profiles** — profile_id, symbol, group, bid/ask markup, version
- **price_bands** — symbol, max_jump_bps, ref_source, version
- **failover_policy** — symbol, primary_lp, backup_lps[], protect_ms, version

## 权限
- Pricing RW (approval)
- Admin RO

## Owner
Pricing

## Engine
PostgreSQL + Git-backed config (placeholder)

## Access
- Host: \`CONFIG_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## Notes
Every publish is versioned; production reads pinned versions.

## Key tables
- **markup_profiles** — profile_id, symbol, group, bid_markup, ask_markup, version
- **price_bands** — symbol, max_jump_bps, ref_source, version
- **failover_policy** — symbol, primary_lp, backup_lps[], protect_ms, version

## Access roles
- Pricing RW (approval)
- Admin RO

## Owner
Pricing`,tags:[`database`,`config`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-markout`,title:`Markout / TCA 数仓 / Markout / TCA Warehouse`,body:`短/中窗口 Markout、对冲延迟与不利选择分析。

Short/medium horizon markout, hedge lag, and adverse selection analytics.

## 引擎
Warehouse (BigQuery/Snowflake/ClickHouse placeholder)

## 访问
- Host: \`TCA_WH_HOST.placeholder.internal\`
- Port: \`443\`

## 说明
预聚合 100ms/1s/5s/30s/5m；关联 fills↔quotes↔hedges。

## 关键表
- **fill_markout** — fill_id, windows[], mid_move, 方向调整 PnL, sample_flags
- **hedge_latency** — 客户成交→对冲成交时延、路由、滑点

## 权限
- Risk Ops
- Pricing
- Dealing

## Owner
Risk Ops

## Engine
Warehouse (BigQuery/Snowflake/ClickHouse placeholder)

## Access
- Host: \`TCA_WH_HOST.placeholder.internal\`
- Port: \`443\`

## Notes
Pre-aggregate 100ms/1s/5s/30s/5m windows; join fills↔quotes↔hedges.

## Key tables
- **fill_markout** — fill_id, windows[], mid_move, side_adjusted_pnl, sample_flags
- **hedge_latency** — client_fill_ts → hedge_fill_ts, route, slippage

## Access roles
- Risk Ops
- Pricing
- Dealing

## Owner
Risk Ops`,tags:[`database`,`markout`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-monitor-alerts`,title:`Monitor 2.0 告警库 / Monitor 2.0 Alert Store`,body:`六大检测模块产出的统一风险候选事件。

Unified risk candidate events from six detection modules.

## 引擎
PostgreSQL + Redis (placeholder)

## 访问
- Host: \`MONITOR_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## 说明
存证据指针而非仅分数；避免 86 套独立规则孤岛。

## 关键表
- **risk_events** — 模块、严重度、主体 ID、证据引用、状态
- **investigations** — 案件、负责人、结论分类、备注

## 权限
- Pricing
- Risk Ops
- Fraud
- Compliance

## Owner
Risk Ops / Pricing

## Engine
PostgreSQL + Redis (placeholder)

## Access
- Host: \`MONITOR_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## Notes
Store evidence pointers, not only scores; avoid duplicate 86-rule silos.

## Key tables
- **risk_events** — module, severity, entity_ids, evidence_refs[], status
- **investigations** — case_id, owner, disposition (H/T/A/M), notes

## Access roles
- Pricing
- Risk Ops
- Fraud
- Compliance

## Owner
Risk Ops / Pricing`,tags:[`database`,`monitor-alerts`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-mt-reports`,title:`MT 报表 / 镜像库 / MT Report / Mirror DB`,body:`MT 持仓、成交、权益、保证金水平，用于强平 RCA。

MT server positions, deals, equity, margin level for stop-out RCA.

## 引擎
MySQL (MT reports) placeholder

## 访问
- Host: \`MT_REPORT_HOST.placeholder.internal\`
- Port: \`3306\`

## 说明
按 Server 实例；勿当作报价血缘权威源。

## 关键表
- **mt4_trades / mt5_deals** — 各 Server 镜像成交
- **accounts** — 组、杠杆、信用、权益快照

## 权限
- Admin RO
- Risk Ops
- Dealing

## Owner
Admin / Trading

## Engine
MySQL (MT reports) placeholder

## Access
- Host: \`MT_REPORT_HOST.placeholder.internal\`
- Port: \`3306\`

## Notes
Per-server instances; do not treat as quote lineage source of truth.

## Key tables
- **mt4_trades / mt5_deals** — Platform deals mirrored from each server
- **accounts** — Group, leverage, credit, equity snapshots

## Access roles
- Admin RO
- Risk Ops
- Dealing

## Owner
Admin / Trading`,tags:[`database`,`mt-reports`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-payments`,title:`支付与资金账本 / Payments & Ledger`,body:`入金、出金、拒付、可用/待确认余额。

Deposits, withdrawals, chargebacks, available vs pending balance.

## 引擎
PostgreSQL (placeholder)

## 访问
- Host: \`PAYMENTS_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## 说明
待确认与可用隔离；未最终确认资金不可交易。

## 关键表
- **deposits** — 状态、PSP 引用、最终确认时间
- **withdrawals** — 收款方、审核状态、受益人匹配

## 权限
- Finance
- Fraud RO

## Owner
Finance

## Engine
PostgreSQL (placeholder)

## Access
- Host: \`PAYMENTS_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## Notes
Separate pending vs available; never trade on unfinalised funds.

## Key tables
- **deposits** — status, psp_ref, finality_ts
- **withdrawals** — payee, review_state, beneficiary_match

## Access roles
- Finance
- Fraud RO

## Owner
Finance`,tags:[`database`,`payments`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-quote-tick`,title:`报价 Tick 库 / Quote Tick Store`,body:`存储 LP/PE/MT 报价版本、Age、来源与血缘，供成交时校验。

Store LP + PE + MT quote versions with age, source, and lineage for fill-time validation.

## 引擎
ClickHouse / Timescale (placeholder)

## 访问
- Host: \`QUOTE_TICK_HOST.placeholder.internal\`
- Port: \`9000\`

## 说明
按日+品种分区；热数据 7–30 天，冷数据更长。

## 关键表
- **ticks_lp** — LP 原始 Tick：source_id, symbol, bid, ask, ts_src, ts_recv, seq
- **ticks_pe** — PE 发布报价：quote_id, version, markup_profile, sources[], ttl_ms
- **ticks_mt** — 各 MT Server 应用报价：server_id, quote_id, applied_ts, lag_ms

## 权限
- Pricing RO
- Risk Analytics
- R&D On-call

## Owner
Pricing / R&D

## Engine
ClickHouse / Timescale (placeholder)

## Access
- Host: \`QUOTE_TICK_HOST.placeholder.internal\`
- Port: \`9000\`

## Notes
Partition by day + symbol; retain hot 7–30d, cold longer.

## Key tables
- **ticks_lp** — Raw LP ticks: source_id, symbol, bid, ask, ts_src, ts_recv, seq
- **ticks_pe** — PE published quotes: quote_id, version, markup_profile, sources[], ttl_ms
- **ticks_mt** — Per MT server applied quotes: server_id, quote_id, applied_ts, lag_ms

## Access roles
- Pricing RO
- Risk Analytics
- R&D On-call

## Owner
Pricing / R&D`,tags:[`database`,`quote-tick`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-security-audit`,title:`安全与审计日志 / Security & Audit Log`,body:`不可变的认证、权限、API 与 Ops 变更审计。

Immutable auth, privilege, API, and ops change audit trail.

## 引擎
Append-only log store (placeholder)

## 访问
- Host: \`AUDIT_LOG_HOST.placeholder.internal\`
- Port: \`443\`

## 说明
WORM / 独立备份；缺口即 P0 安全信号。

## 关键表
- **auth_events** — 登录、MFA、会话、地理/设备
- **admin_actions** — 账户/资金/配置变更的 who/what/when

## 权限
- Security
- Compliance

## Owner
Security

## Engine
Append-only log store (placeholder)

## Access
- Host: \`AUDIT_LOG_HOST.placeholder.internal\`
- Port: \`443\`

## Notes
WORM / independent backup; gaps are P0 security signals.

## Key tables
- **auth_events** — login, MFA, session, geo/device
- **admin_actions** — who/what/when on account/fund/config

## Access roles
- Security
- Compliance

## Owner
Security`,tags:[`database`,`security-audit`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`db-trade-fill`,title:`成交台账 / Trade / Fill Ledger`,body:`客户成交权威台账，含执行时 Quote ID 快照。

Authoritative client fills with quote_id snapshot used at execution.

## 引擎
PostgreSQL / MySQL (placeholder)

## 访问
- Host: \`TRADE_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## 说明
成交行不可变；纠正仅走冲正分录。

## 关键表
- **orders** — 订单生命周期：login, symbol, type, 状态机, request_id
- **fills** — 成交：fill_id, order_id, price, volume, quote_id, quote_age_ms, server_id, ts
- **rejects** — 拒单及原因码（旧价、价带、保证金、限流）

## 权限
- Trading RO
- Dealing
- Pricing RO

## Owner
Trading

## Engine
PostgreSQL / MySQL (placeholder)

## Access
- Host: \`TRADE_DB_HOST.placeholder.internal\`
- Port: \`5432\`

## Notes
Immutable fill rows; corrections via compensating entries only.

## Key tables
- **orders** — Order lifecycle: login, symbol, type, state machine, request_id
- **fills** — Fills: fill_id, order_id, price, volume, quote_id, quote_age_ms, server_id, ts
- **rejects** — Rejects with reason codes (stale, band, margin, rate-limit)

## Access roles
- Trading RO
- Dealing
- Pricing RO

## Owner
Trading`,tags:[`database`,`trade-fill`,`cfd-broker`],kind:`database`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-distribute`,title:`分发至交易平台 / Distribute to Trading Platforms`,body:`将 PE 报价带版本与 TTL 分发至 MT 等交易平台。

Fan-out PE quotes to MT and other platforms with versioning and TTL.

## 输入
- PE quotes
- Server topology
- TTL / freshness policy

## 输出
- Per-server quote streams
- Delivery acks
- Lag metrics

## 故障模式
- 跨 Server 不一致
- 发布延迟
- 部分扇出失败
- 消费端忽略 TTL

## 关键检查
- Server×品种一致性
- 发布延迟
- 端到端 Quote Age

## 系统
- Quote Bus
- MT Bridge / Gateway
- Platform Fan-out

## Inputs
- PE quotes
- Server topology
- TTL / freshness policy

## Outputs
- Per-server quote streams
- Delivery acks
- Lag metrics

## Failure modes
- Cross-server inconsistency
- Delayed publish
- Partial fan-out failure
- TTL ignored by consumer

## Key checks
- Server×symbol consistency
- Publish lag
- End-to-end quote age

## Systems
- Quote Bus
- MT Bridge / Gateway
- Platform Fan-out`,tags:[`pipeline`,`distribute`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-hedge`,title:`对冲 / Dealing / Hedge / Dealing Desk`,body:`将剩余风险路由至 LP 或 B-Book；度量 Markout 与对冲滑点。

Route residual risk to LP or B-book; measure markout and hedge slippage.

## 输入
- Client fills
- Net exposure
- Hedge routes
- LP exec reports

## 输出
- Hedge orders/fills
- Desk PnL
- Adverse selection signals

## 故障模式
- 对冲滞后不利选择
- Broker/LP 规则冲突
- A/B Book 路由错误

## 关键检查
- 成交→对冲延迟
- Hedge PnL vs Markout
- TCA 报告

## 系统
- Dealing Engine
- Hedge Router
- TCA / Risk Analytics

## Inputs
- Client fills
- Net exposure
- Hedge routes
- LP exec reports

## Outputs
- Hedge orders/fills
- Desk PnL
- Adverse selection signals

## Failure modes
- Delayed hedge adverse selection
- Broker/LP rule conflict
- Wrong A/B book routing

## Key checks
- Fill→hedge latency
- Hedge PnL vs markout
- TCA reports

## Systems
- Dealing Engine
- Hedge Router
- TCA / Risk Analytics`,tags:[`pipeline`,`hedge`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-ingest`,title:`接入与标准化 / Ingest & Normalise`,body:`将多 LP 行情标准化为统一 Tick 模型（时钟、品种映射）。

Normalise multi-LP feeds into a common tick model with clocks and symbol maps.

## 输入
- LP raw streams
- Symbol mapping tables
- NTP/clock sync status

## 输出
- Normalised ticks
- Source timestamps
- Feed quality metrics

## 故障模式
- 适配器时钟偏差
- 品种/合约映射错误
- 序列丢失/空洞
- 重复 Tick 洪泛

## 关键检查
- 序列连续性
- 适配器延迟 SLO
- 品种映射版本锁定

## 系统
- MD Normaliser
- Symbol Master
- Time Sync Service

## Inputs
- LP raw streams
- Symbol mapping tables
- NTP/clock sync status

## Outputs
- Normalised ticks
- Source timestamps
- Feed quality metrics

## Failure modes
- Clock skew across adapters
- Wrong symbol/contract map
- Dropped sequence / gaps
- Duplicate tick flooding

## Key checks
- Sequence continuity
- Adapter lag SLOs
- Symbol map version pin

## Systems
- MD Normaliser
- Symbol Master
- Time Sync Service`,tags:[`pipeline`,`ingest`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-lp`,title:`LP / 流动性场所 / LP / Liquidity Venue`,body:`通过 FIX/API 行情流提供原始市场价格与流动性。

Primary market price discovery and liquidity provision via FIX/API streams.

## 输入
- Venue/market ticks
- Depth / last look indications
- Session calendars

## 输出
- Raw bid/ask streams
- LP quote IDs
- Reject / timeout signals

## 故障模式
- 行情冻结或旧价
- Bad Tick / 尖刺
- 买卖倒挂
- 周末/开市不同步
- Last Look / 拒单风暴

## 关键检查
- Quote Age 与心跳
- 相对独立参考价的 Price Band
- 点差合理性
- 源健康分

## 系统
- LP FIX Gateways
- Market Data Adapters
- LP Health Monitor

## Inputs
- Venue/market ticks
- Depth / last look indications
- Session calendars

## Outputs
- Raw bid/ask streams
- LP quote IDs
- Reject / timeout signals

## Failure modes
- Stale or frozen feed
- Bad ticks / spikes
- Bid/ask inversion
- Session desync after weekend/open
- Last-look / reject storms

## Key checks
- Quote age & heartbeat
- Price band vs independent ref
- Spread sanity
- Source health score

## Systems
- LP FIX Gateways
- Market Data Adapters
- LP Health Monitor`,tags:[`pipeline`,`lp`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-mt`,title:`MT Server（执行） / MT Server (Execution)`,body:`向客户展示报价，并按有效 Quote 版本执行市价/挂单。

Present quotes to clients and execute market/pending orders against active quote version.

## 输入
- Active quotes
- Client orders
- Account group params
- Margin engine state

## 输出
- Fills / rejects
- Order state transitions
- Client tick stream

## 故障模式
- 旧价仍可成交
- 触发价与执行价不一致
- 竞态/重复成交
- 行情冻结但仍可交易
- 保证金/强平空窗

## 关键检查
- 成交时 Quote ID + Age
- 订单幂等
- Feed 健康交易门控
- 独立保证金 Watchdog

## 系统
- MT4/MT5 Servers
- Trade Servers
- Margin Engine
- Order Manager

## Inputs
- Active quotes
- Client orders
- Account group params
- Margin engine state

## Outputs
- Fills / rejects
- Order state transitions
- Client tick stream

## Failure modes
- Stale quote still executable
- Trigger vs execution mismatch
- Race / duplicate fill
- Feed freeze with trading enabled
- Margin / stop-out gaps

## Key checks
- Quote ID + age at fill
- Idempotent order handling
- Feed-health trade gate
- Independent margin watchdog

## Systems
- MT4/MT5 Servers
- Trade Servers
- Margin Engine
- Order Manager`,tags:[`pipeline`,`mt`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-observe`,title:`观测 / RCA 闭环 / Observe / RCA Loop`,body:`关联报价证据 → 成交 → Markout → 对冲影响，完成报价 RCA。

Correlate quote evidence → fill → markout → hedge impact for pricing RCA.

## 输入
- Quote traces
- Fills
- Markout windows
- Incidents / alerts

## 输出
- Risk candidates
- RCA reports
- Config rollbacks / fixes

## 故障模式
- 缺少报价血缘
- 时钟不同步破坏证据链
- 无证据链的告警噪声

## 关键检查
- 证据完整性
- P0 告警 SLA
- 修复后配置审计

## 系统
- Monitor 2.0
- Quote Trace Store
- Incident Desk
- Config Audit

## Inputs
- Quote traces
- Fills
- Markout windows
- Incidents / alerts

## Outputs
- Risk candidates
- RCA reports
- Config rollbacks / fixes

## Failure modes
- Missing quote lineage
- Clock desync breaking evidence
- Alert noise without evidence chain

## Key checks
- Evidence completeness
- P0 alert SLAs
- Post-fix config audit

## Systems
- Monitor 2.0
- Quote Trace Store
- Incident Desk
- Config Audit`,tags:[`pipeline`,`observe`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`pipeline-pe`,title:`PE — 定价引擎 / 聚合器 / PE — Pricing Engine / Aggregator`,body:`聚合多 LP、应用 Markup/保护带/切源，发布 Broker 买卖价。

Aggregate LP books, apply markup, bands, failover, and publish broker mid/spread.

## 输入
- Normalised multi-LP books
- Markup / group profiles
- Failover policy
- Reference / fair prices

## 输出
- Broker bid/ask
- Quote version / ID
- Source attribution
- Reject / protect decisions

## 故障模式
- 聚合错误定价
- Markup 配置错误
- 切源空窗
- 合成价公式错误
- 参考价门控滞后

## 关键检查
- 输入输出偏离
- 倒挂硬拦截
- 配置版本审计
- 切源有效价门控

## 系统
- Pricing Engine
- Config Service
- Quote Publisher
- Ref Price Service

## Inputs
- Normalised multi-LP books
- Markup / group profiles
- Failover policy
- Reference / fair prices

## Outputs
- Broker bid/ask
- Quote version / ID
- Source attribution
- Reject / protect decisions

## Failure modes
- Aggregator mispricing
- Markup config error
- Failover gap
- Synthetic formula bugs
- Stale reference gate

## Key checks
- Input vs output deviation
- Crossed-market block
- Config version audit
- Failover valid-price gate

## Systems
- Pricing Engine
- Config Service
- Quote Publisher
- Ref Price Service`,tags:[`pipeline`,`pe`,`cfd-broker`],kind:`pipeline`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-1`,title:`#1 剥头皮短线 / #1 Scalping`,body:`短时间反复获取小幅价格变化。

Repeated short-horizon trades capturing small price moves.

## 运作方式
短时间反复获取小幅价格变化。

## 分类
H · F4 · P2

## 如何检测
- 持仓时间
- 交易频率
- PnL

## 预防或管理
- 控制对冲成本
- 执行容量规划

## 负责
- Trading
- Dealing

## How it works
Repeated short-horizon trades capturing small price moves.

## Class
H · F4 · P2

## Detect
- Hold time
- Trade frequency
- PnL concentration

## Prevent
- Hedge cost control
- Execution capacity planning

## Owners
- Trading
- Dealing`,tags:[`healthy`,`frequency`,`b-book`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-10`,title:`#10 事件驱动交易 / #10 Event-Driven Trading`,body:`财报、央行、公司事件交易。

Trades around earnings, central banks, corporate events.

## 运作方式
财报、央行、公司事件交易。

## 分类
H · F3 · P2

## 如何检测
- 事件时间
- 仓位变化

## 预防或管理
- 合规筛查
- 保证金和流动性管理

## 负责
- Compliance
- Risk Ops

## How it works
Trades around earnings, central banks, corporate events.

## Class
H · F3 · P2

## Detect
- Event timing
- Position changes

## Prevent
- Compliance screen
- Margin and liquidity management

## Owners
- Compliance
- Risk Ops`,tags:[`healthy`,`events`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-11`,title:`#11 网格 / 马丁格尔 / #11 Grid / Martingale`,body:`按价格间隔加仓或亏损后加倍。

Adds size on price intervals or doubles after losses.

## 运作方式
按价格间隔加仓或亏损后加倍。

## 分类
H · F3 · P1

## 如何检测
- 持仓层级
- 风险集中度

## 预防或管理
- Margin
- 仓位限额
- 压力测试

## 负责
- Risk Ops
- Admin

## How it works
Adds size on price intervals or doubles after losses.

## Class
H · F3 · P1

## Detect
- Position layers
- Risk concentration

## Prevent
- Margin limits
- Position caps
- Stress tests

## Owners
- Risk Ops
- Admin`,tags:[`healthy`,`margin`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-12`,title:`#12 大额单边交易 / #12 Large Directional Trading`,body:`大额单边交易。

Large one-sided exposure creating broker risk.

## 运作方式
大额单边交易。

## 分类
H · F3 · P1

## 如何检测
- 集中度
- 净敞口
- 压力损失

## 预防或管理
- 限额
- 对冲
- 资本及流动性管理

## 负责
- Dealing
- Risk Ops

## How it works
Large one-sided exposure creating broker risk.

## Class
H · F3 · P1

## Detect
- Concentration
- Net exposure
- Stress loss

## Prevent
- Limits
- Hedging
- Capital/liquidity management

## Owners
- Dealing
- Risk Ops`,tags:[`healthy`,`exposure`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-13`,title:`#13 开收盘拍卖交易 / #13 Opening/Closing Auction Trading`,body:`利用开收盘市场波动交易。

Trades open/close session volatility.

## 运作方式
利用开收盘市场波动交易。

## 分类
H · F3 · P2

## 如何检测
- 交易时段
- 开收盘成交分布

## 预防或管理
- 时段规则
- 报价质量检查

## 负责
- Pricing
- Trading

## How it works
Trades open/close session volatility.

## Class
H · F3 · P2

## Detect
- Session timing
- Open/close fill distribution

## Prevent
- Session rules
- Quote quality checks

## Owners
- Pricing
- Trading`,tags:[`healthy`,`sessions`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-14`,title:`#14 跟单 / EA 交易 / #14 Copy Trading / EA Trading`,body:`通过自动交易或跟单盈利。

Profits via automated or copy strategies.

## 运作方式
通过自动交易或跟单盈利。

## 分类
H · F4 · P2

## 如何检测
- 账户订单相似度
- EA 标识

## 预防或管理
- 监控容量
- 合同限制

## 负责
- Trading
- R&D

## How it works
Profits via automated or copy strategies.

## Class
H · F4 · P2

## Detect
- Order similarity
- EA identifiers

## Prevent
- Capacity monitoring
- Contract limits

## Owners
- Trading
- R&D`,tags:[`healthy`,`ea`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-15`,title:`#15 正向 Markout 交易 / #15 Positive-Markout Trading`,body:`成交后价格经常朝客户有利方向移动。

Price often moves in client favour after fill — may be skill or stale quote.

## 运作方式
成交后价格经常朝客户有利方向移动。

## 分类
H / T · F3 · P1

## 如何检测
- 多窗口 Markout
- 样本量

## 预防或管理
- 判断正常策略还是旧价缺陷

## 负责
- Pricing
- Risk Ops

## How it works
Price often moves in client favour after fill — may be skill or stale quote.

## Class
H / T · F3 · P1

## Detect
- Multi-window markout
- Sample size

## Prevent
- Separate healthy edge from stale-price defects

## Owners
- Pricing
- Risk Ops`,tags:[`healthy`,`markout`,`toxic-review`,`H`,`T`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-16`,title:`#16 延迟套利 / #16 Latency Arbitrage`,body:`利用 Broker 报价落后于外部市场。

Trades when broker quotes lag external market.

## 运作方式
利用 Broker 报价落后于外部市场。

## 分类
T / A · F3 · P1

## 如何检测
- Quote Age
- 外部价差
- 短周期 Markout

## 预防或管理
- TTL
- 同步保护
- 异常价检查

## 负责
- Pricing
- Risk Ops

## How it works
Trades when broker quotes lag external market.

## Class
T / A · F3 · P1

## Detect
- Quote age
- External spread
- Short-horizon markout

## Prevent
- TTL
- Sync protection
- Abnormal price checks

## Owners
- Pricing
- Risk Ops`,tags:[`pricing`,`latency`,`markout`,`p1`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-17`,title:`#17 旧价利用 / #17 Stale Quote Exploitation`,body:`在价格已失效但仍可成交时交易。

Fills against quotes that are already invalid.

## 运作方式
在价格已失效但仍可成交时交易。

## 分类
T / A · F3 · P0

## 如何检测
- 成交时有效 Quote ID
- Age

## 预防或管理
- 旧价禁止执行
- 版本校验

## 负责
- Pricing
- Trading

## How it works
Fills against quotes that are already invalid.

## Class
T / A · F3 · P0

## Detect
- Valid Quote ID at fill
- Quote age

## Prevent
- Reject stale quotes
- Version checks

## Owners
- Pricing
- Trading`,tags:[`pricing`,`stale`,`p0`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-18`,title:`#18 跨 Server 报价不一致 / #18 Cross-Server Price Discrepancy`,body:`利用不同 MT Server 更新不一致。

Exploits inconsistent MT server quote updates.

## 运作方式
利用不同 MT Server 更新不一致。

## 分类
T / A · F3 · P1

## 如何检测
- Server × Symbol 价格差
- 版本

## 预防或管理
- 跨 Server 一致性监控

## 负责
- Pricing
- R&D

## How it works
Exploits inconsistent MT server quote updates.

## Class
T / A · F3 · P1

## Detect
- Server × symbol price gap
- Quote version

## Prevent
- Cross-server consistency monitors

## Owners
- Pricing
- R&D`,tags:[`pricing`,`mt`,`p1`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-19`,title:`#19 LP 切源空窗套利 / #19 LP Failover Gap Exploitation`,body:`利用切源期间异常报价差异。

Trades abnormal spreads during LP source switch.

## 运作方式
利用切源期间异常报价差异。

## 分类
T / A · F2 · P1

## 如何检测
- 源切换时间
- 跳价
- 成交集中

## 预防或管理
- 切源有效价校验
- 保护延迟

## 负责
- Pricing
- Dealing

## How it works
Trades abnormal spreads during LP source switch.

## Class
T / A · F2 · P1

## Detect
- Switch timestamps
- Jumps
- Fill clustering

## Prevent
- Valid-price checks on failover
- Protective latency

## Owners
- Pricing
- Dealing`,tags:[`pricing`,`failover`,`lp`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-2`,title:`#2 新闻交易 / #2 News Trading`,body:`围绕经济数据公布交易。

Trades clustered around economic data releases.

## 运作方式
围绕经济数据公布交易。

## 分类
H · F4 · P1

## 如何检测
- 公告时间
- 成交集中度

## 预防或管理
- 波动率压力测试
- 合理流动性管理

## 负责
- Pricing
- Risk Ops

## How it works
Trades clustered around economic data releases.

## Class
H · F4 · P1

## Detect
- Announcement windows
- Fill concentration

## Prevent
- Volatility stress tests
- Liquidity management

## Owners
- Pricing
- Risk Ops`,tags:[`healthy`,`events`,`volatility`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-20`,title:`#20 聚合器错误定价利用 / #20 Aggregator Mispricing Exploitation`,body:`利用多 LP 错误聚合价格。

Exploits bad aggregation across multi-LP books.

## 运作方式
利用多 LP 错误聚合价格。

## 分类
T / A · F2 · P0

## 如何检测
- 输入 LP 与聚合输出价格差

## 预防或管理
- 异常源过滤
- 聚合规则测试

## 负责
- Pricing
- R&D

## How it works
Exploits bad aggregation across multi-LP books.

## Class
T / A · F2 · P0

## Detect
- LP input vs aggregate output gaps

## Prevent
- Abnormal source filters
- Aggregation rule tests

## Owners
- Pricing
- R&D`,tags:[`pricing`,`aggregator`,`p0`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-21`,title:`#21 Markup / 点差配置错误利用 / #21 Markup Error Exploitation`,body:`利用错误价差或 Markup 配置。

Trades wrong spread/markup configuration.

## 运作方式
利用错误价差或 Markup 配置。

## 分类
T / A · F2 · P1

## 如何检测
- 配置版本
- 最终报价
- 成交

## 预防或管理
- 参数校验
- 发布审批
- 回滚

## 负责
- Pricing
- Admin

## How it works
Trades wrong spread/markup configuration.

## Class
T / A · F2 · P1

## Detect
- Config version
- Final quote
- Fills

## Prevent
- Param validation
- Release approval
- Rollback

## Owners
- Pricing
- Admin`,tags:[`pricing`,`config`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-22`,title:`#22 错误尖刺价成交 / #22 Bad Tick Exploitation`,body:`在明显错误尖刺价格成交。

Fills on obvious spike/outlier ticks.

## 运作方式
在明显错误尖刺价格成交。

## 分类
A · F2 · P0

## 如何检测
- Bad Tick
- 成交窗口
- 回归幅度

## 预防或管理
- Price Band
- 异常 Tick 过滤

## 负责
- Pricing
- Trading

## How it works
Fills on obvious spike/outlier ticks.

## Class
A · F2 · P0

## Detect
- Bad tick flags
- Fill window
- Reversion

## Prevent
- Price bands
- Abnormal tick filters

## Owners
- Pricing
- Trading`,tags:[`pricing`,`bad-tick`,`p0`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-23`,title:`#23 买卖价倒挂利用 / #23 Bid/Ask Inversion Exploitation`,body:`利用不合理的买卖价倒挂。

Trades crossed markets / negative spreads.

## 运作方式
利用不合理的买卖价倒挂。

## 分类
A · F2 · P0

## 如何检测
- Bid≥Ask
- 负 Spread
- 成交

## 预防或管理
- Crossed Market 拦截

## 负责
- Pricing
- Trading

## How it works
Trades crossed markets / negative spreads.

## Class
A · F2 · P0

## Detect
- Bid ≥ Ask
- Negative spread
- Fills

## Prevent
- Crossed-market hard block

## Owners
- Pricing
- Trading`,tags:[`pricing`,`spread`,`p0`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-24`,title:`#24 合成商品定价错误利用 / #24 Synthetic Price Error Exploitation`,body:`利用合成商品定价公式错误。

Exploits broken synthetic pricing formulas.

## 运作方式
利用合成商品定价公式错误。

## 分类
T / A · F2 · P1

## 如何检测
- 理论价
- 组件价格及成交偏离

## 预防或管理
- 公式验证
- 独立价格检查

## 负责
- Pricing
- R&D

## How it works
Exploits broken synthetic pricing formulas.

## Class
T / A · F2 · P1

## Detect
- Theoretical vs component prices
- Fill deviation

## Prevent
- Formula validation
- Independent price checks

## Owners
- Pricing
- R&D`,tags:[`pricing`,`synthetic`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-25`,title:`#25 币种换算 / 合约乘数错误 / #25 FX Conversion Error Exploitation`,body:`利用币种换算或合约乘数错误。

Exploits currency conversion or contract size errors.

## 运作方式
利用币种换算或合约乘数错误。

## 分类
T / A · F2 · P1

## 如何检测
- 交叉汇率
- Contract Size
- PnL

## 预防或管理
- 独立换算校验

## 负责
- Pricing
- Finance

## How it works
Exploits currency conversion or contract size errors.

## Class
T / A · F2 · P1

## Detect
- Cross rates
- Contract size
- PnL

## Prevent
- Independent conversion checks

## Owners
- Pricing
- Finance`,tags:[`pricing`,`fx`,`contract`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-26`,title:`#26 周末 / 开市空窗套利 / #26 Weekend / Market-Open Gap Exploitation`,body:`利用休市后旧价或开市价格不同步。

Uses stale weekend quotes or open desync.

## 运作方式
利用休市后旧价或开市价格不同步。

## 分类
T / A · F3 · P1

## 如何检测
- 开盘价差
- Quote Age
- 成交集中

## 预防或管理
- 开盘保护
- 源恢复校验

## 负责
- Pricing
- Dealing

## How it works
Uses stale weekend quotes or open desync.

## Class
T / A · F3 · P1

## Detect
- Open gap
- Quote age
- Fill clustering

## Prevent
- Open protection
- Source recovery checks

## Owners
- Pricing
- Dealing`,tags:[`pricing`,`sessions`,`stale`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-27`,title:`#27 报价冻结仍可成交 / #27 Price Feed Freeze Exploitation`,body:`利用短暂报价冻结但仍可成交。

Trades while feed is frozen but market moved.

## 运作方式
利用短暂报价冻结但仍可成交。

## 分类
T / A · F2 · P0

## 如何检测
- Tick 停顿
- 外部价格移动
- 成交

## 预防或管理
- Feed 健康与交易权限联动

## 负责
- Pricing
- Trading

## How it works
Trades while feed is frozen but market moved.

## Class
T / A · F2 · P0

## Detect
- Tick stall
- External move
- Fills

## Prevent
- Feed health linked to trade permission

## Owners
- Pricing
- Trading`,tags:[`pricing`,`feed`,`p0`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-28`,title:`#28 止损止盈触发价与执行价不一致 / #28 Order Trigger Price Mismatch`,body:`利用止损/止盈触发价和执行价规则缺陷。

Exploits SL/TP trigger vs execution rule defects.

## 运作方式
利用止损/止盈触发价和执行价规则缺陷。

## 分类
T / A · F2 · P1

## 如何检测
- Trigger Price
- Execution Price
- 时间线

## 预防或管理
- 订单规则一致性测试

## 负责
- Trading
- R&D

## How it works
Exploits SL/TP trigger vs execution rule defects.

## Class
T / A · F2 · P1

## Detect
- Trigger price
- Execution price
- Timeline

## Prevent
- Order-rule consistency tests

## Owners
- Trading
- R&D`,tags:[`pricing`,`orders`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-29`,title:`#29 执行竞态条件利用 / #29 Execution Race Condition Exploitation`,body:`利用订单状态与成交确认不同步。

Exploits order-state vs fill-ack desynchronization.

## 运作方式
利用订单状态与成交确认不同步。

## 分类
A · F2 · P0

## 如何检测
- 重复回执
- 异常订单状态序列

## 预防或管理
- 幂等
- 状态机
- 原子化处理

## 负责
- Trading
- R&D

## How it works
Exploits order-state vs fill-ack desynchronization.

## Class
A · F2 · P0

## Detect
- Duplicate acks
- Abnormal state sequences

## Prevent
- Idempotency
- State machine
- Atomic handling

## Owners
- Trading
- R&D`,tags:[`pricing`,`race`,`p0`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-3`,title:`#3 趋势跟随 / #3 Trend Following`,body:`持续顺势盈利。

Sustained directional profits following market trend.

## 运作方式
持续顺势盈利。

## 分类
H · F4 · P2

## 如何检测
- 持仓方向
- 收益
- 净敞口

## 预防或管理
- 管理 B-Book 集中敞口
- 对冲路由

## 负责
- Dealing
- Risk Ops

## How it works
Sustained directional profits following market trend.

## Class
H · F4 · P2

## Detect
- Position direction
- Returns
- Net exposure

## Prevent
- B-book concentration limits
- Hedge routing

## Owners
- Dealing
- Risk Ops`,tags:[`healthy`,`exposure`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-30`,title:`#30 对冲滞后不利选择 / #30 Delayed Hedge Arbitrage Exposure`,body:`利用 Broker 对冲滞后形成的不利选择。

Adverse selection while broker hedge is delayed.

## 运作方式
利用 Broker 对冲滞后形成的不利选择。

## 分类
T · F3 · P1

## 如何检测
- 客户成交到 Hedge 时间
- Markout
- Hedge PnL

## 预防或管理
- 对冲延迟监控与备用路由

## 负责
- Dealing
- Risk Ops

## How it works
Adverse selection while broker hedge is delayed.

## Class
T · F3 · P1

## Detect
- Client fill → hedge lag
- Markout
- Hedge PnL

## Prevent
- Hedge latency monitors
- Backup routes

## Owners
- Dealing
- Risk Ops`,tags:[`pricing`,`hedge`,`markout`,`T`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-31`,title:`#31 异常部分成交利用 / #31 Abnormal Fill / Partial-Fill Exploitation`,body:`利用部分成交和剩余订单处理缺陷。

Exploits partial fill and residual order defects.

## 运作方式
利用部分成交和剩余订单处理缺陷。

## 分类
A · F2 · P1

## 如何检测
- Fill 数量
- 订单余额
- 回执一致性

## 预防或管理
- 执行状态核对
- 幂等处理

## 负责
- Trading
- R&D

## How it works
Exploits partial fill and residual order defects.

## Class
A · F2 · P1

## Detect
- Fill qty
- Order remainder
- Ack consistency

## Prevent
- Execution state reconciliation
- Idempotency

## Owners
- Trading
- R&D`,tags:[`pricing`,`fills`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-32`,title:`#32 报价与成交时间戳不一致 / #32 Quote/Execution Timestamp Mismatch`,body:`利用报价时间与成交验证时间不一致。

Exploits clock/validation time inconsistencies.

## 运作方式
利用报价时间与成交验证时间不一致。

## 分类
T / A · F2 · P1

## 如何检测
- 时间戳偏差
- Quote Version
- Fill Trace

## 预防或管理
- 时钟同步
- 成交前有效价校验

## 负责
- Pricing
- R&D

## How it works
Exploits clock/validation time inconsistencies.

## Class
T / A · F2 · P1

## Detect
- Timestamp skew
- Quote version
- Fill trace

## Prevent
- Clock sync
- Valid-price-before-fill checks

## Owners
- Pricing
- R&D`,tags:[`pricing`,`clock`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-33`,title:`#33 隔夜费计算错误利用 / #33 Rollover / Swap Calculation Error Exploitation`,body:`利用隔夜费计算或更新错误。

Exploits incorrect overnight fee calculation/updates.

## 运作方式
利用隔夜费计算或更新错误。

## 分类
T / A · F2 · P1

## 如何检测
- Swap 计提
- 实际账单
- 异常持仓

## 预防或管理
- 费用引擎独立对账

## 负责
- Finance
- Trading

## How it works
Exploits incorrect overnight fee calculation/updates.

## Class
T / A · F2 · P1

## Detect
- Swap accrual
- Actual billing
- Odd holds

## Prevent
- Independent fee-engine reconciliation

## Owners
- Finance
- Trading`,tags:[`pricing`,`swap`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-34`,title:`#34 公司行动定价错误 / #34 Corporate Action Pricing Error Exploitation`,body:`利用拆股、股息调整或股票 CFD 参数错误。

Exploits split/dividend/stock CFD parameter errors.

## 运作方式
利用拆股、股息调整或股票 CFD 参数错误。

## 分类
T / A · F2 · P1

## 如何检测
- Corporate Action 前后价格和仓位

## 预防或管理
- 事件日历
- 参数发布校验

## 负责
- Pricing
- Admin

## How it works
Exploits split/dividend/stock CFD parameter errors.

## Class
T / A · F2 · P1

## Detect
- Pre/post CA prices and positions

## Prevent
- Event calendar
- Parameter release checks

## Owners
- Pricing
- Admin`,tags:[`pricing`,`corporate-action`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-35`,title:`#35 滞后公允/参考价利用 / #35 Stale Reference Price Exploitation`,body:`利用 Broker 公允价/风控参考价滞后。

Exploits lagging fair/risk reference prices.

## 运作方式
利用 Broker 公允价/风控参考价滞后。

## 分类
T / A · F2 · P1

## 如何检测
- Reference Price 时效
- 执行价及成交

## 预防或管理
- 参考源 TTL
- 质量门控

## 负责
- Pricing
- Risk Ops

## How it works
Exploits lagging fair/risk reference prices.

## Class
T / A · F2 · P1

## Detect
- Reference price freshness
- Exec vs ref
- Fills

## Prevent
- Reference TTL
- Quality gates

## Owners
- Pricing
- Risk Ops`,tags:[`pricing`,`reference`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-36`,title:`#36 多账户刷奖励 / #36 Bonus Farming`,body:`利用多个账户重复领取开户或交易奖励。

Multiple accounts repeatedly claim signup/trading rewards.

## 运作方式
利用多个账户重复领取开户或交易奖励。

## 分类
A · F3 · P2

## 如何检测
- KYC
- Device
- 支付工具和奖励关联

## 预防或管理
- 一人一资格
- 活动审核

## 负责
- Fraud
- Finance

## How it works
Multiple accounts repeatedly claim signup/trading rewards.

## Class
A · F3 · P2

## Detect
- KYC
- Device
- Payment + reward linkage

## Prevent
- One entitlement per person
- Campaign review

## Owners
- Fraud
- Finance`,tags:[`account`,`bonus`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-37`,title:`#37 关联账户对冲套奖励 / #37 Cross-Account Bonus Hedging`,body:`关联账户用相反头寸降低风险并套取奖励。

Linked accounts take opposite risk to farm rewards.

## 运作方式
关联账户用相反头寸降低风险并套取奖励。

## 分类
A · F3 · P1

## 如何检测
- 关联账户反向仓位与奖励记录

## 预防或管理
- 关联账户识别
- 活动规则控制

## 负责
- Fraud
- Compliance

## How it works
Linked accounts take opposite risk to farm rewards.

## Class
A · F3 · P1

## Detect
- Linked reverse positions + reward records

## Prevent
- Linkage detection
- Campaign rules

## Owners
- Fraud
- Compliance`,tags:[`account`,`linkage`,`bonus`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-38`,title:`#38 IB 返佣刷量 / #38 IB / Affiliate Commission Churning`,body:`制造不具经济意义的交易量获取返佣。

Economically meaningless volume to earn rebates.

## 运作方式
制造不具经济意义的交易量获取返佣。

## 分类
A · F3 · P1

## 如何检测
- 高频往返交易
- 返佣与净收入比

## 预防或管理
- 返佣风控
- 异常流量复核

## 负责
- Fraud
- Finance

## How it works
Economically meaningless volume to earn rebates.

## Class
A · F3 · P1

## Detect
- Round-trip churn
- Rebate vs net revenue

## Prevent
- Rebate risk controls
- Anomaly review

## Owners
- Fraud
- Finance`,tags:[`account`,`ib`,`rebate`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-39`,title:`#39 自荐奖励滥用 / #39 Self-Referral Abuse`,body:`用关联身份重复获取推荐奖励。

Linked identities repeatedly claim referral rewards.

## 运作方式
用关联身份重复获取推荐奖励。

## 分类
A · F3 · P2

## 如何检测
- 受益人
- KYC
- 设备及资金关联

## 预防或管理
- 唯一身份验证
- 关联方审核

## 负责
- Fraud

## How it works
Linked identities repeatedly claim referral rewards.

## Class
A · F3 · P2

## Detect
- Beneficiary
- KYC
- Device/funding links

## Prevent
- Unique identity verification
- Related-party review

## Owners
- Fraud`,tags:[`account`,`referral`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-4`,title:`#4 均值回归 / #4 Mean Reversion`,body:`交易价格向均值回归。

Entries/exits aligned with reversion to mean price.

## 运作方式
交易价格向均值回归。

## 分类
H · F4 · P2

## 如何检测
- 进出场与市场均值关系
- 持仓模式

## 预防或管理
- 正常对冲
- 敞口限额

## 负责
- Dealing

## How it works
Entries/exits aligned with reversion to mean price.

## Class
H · F4 · P2

## Detect
- Entry/exit vs market mean
- Holding patterns

## Prevent
- Normal hedging
- Exposure limits

## Owners
- Dealing`,tags:[`healthy`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-40`,title:`#40 免息账户条款滥用 / #40 Swap-Free Account Abuse`,body:`违反适用账户条款长期利用免 Swap 资格。

Long-term swap-free use against account terms.

## 运作方式
违反适用账户条款长期利用免 Swap 资格。

## 分类
T / A · F3 · P1

## 如何检测
- 免息资格
- 持仓期限
- 账户行为

## 预防或管理
- 清晰资格规则
- 统一执行

## 负责
- Compliance
- Finance

## How it works
Long-term swap-free use against account terms.

## Class
T / A · F3 · P1

## Detect
- Eligibility
- Hold duration
- Behaviour

## Prevent
- Clear eligibility rules
- Consistent enforcement

## Owners
- Compliance
- Finance`,tags:[`account`,`swap`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-41`,title:`#41 负余额保护不当利用 / #41 Negative Balance Protection Gaming`,body:`通过关联账户和极端风险头寸不当利用负余额保护。

Linked accounts + extreme risk to game NBP.

## 运作方式
通过关联账户和极端风险头寸不当利用负余额保护。

## 分类
T / A · F2 · P0

## 如何检测
- 账户关联
- 极端风险敞口
- 负余额事件

## 预防或管理
- 合法风险限额
- 关联账户复核
- 保留法定保护

## 负责
- Risk Ops
- Compliance

## How it works
Linked accounts + extreme risk to game NBP.

## Class
T / A · F2 · P0

## Detect
- Linkage
- Extreme exposure
- Negative balance events

## Prevent
- Legal risk limits
- Linkage review
- Preserve statutory protection

## Owners
- Risk Ops
- Compliance`,tags:[`account`,`nbp`,`p0`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-42`,title:`#42 关联账户亏损归集 / #42 Cross-Account Loss Allocation`,body:`关联账户试图把亏损集中在受限责任账户。

Concentrates losses into limited-liability accounts.

## 运作方式
关联账户试图把亏损集中在受限责任账户。

## 分类
T / A · F2 · P1

## 如何检测
- 反向仓位
- 受益所有人及资金关联

## 预防或管理
- 集团客户风险视图
- 人工审核

## 负责
- Risk Ops
- Compliance

## How it works
Concentrates losses into limited-liability accounts.

## Class
T / A · F2 · P1

## Detect
- Reverse positions
- UBO
- Funding links

## Prevent
- Group client risk view
- Manual review

## Owners
- Risk Ops
- Compliance`,tags:[`account`,`linkage`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-43`,title:`#43 保证金计算缺陷利用 / #43 Margin Calculation Exploitation`,body:`利用保证金、净额抵消或合约换算缺陷扩大仓位。

Uses margin/netting/contract defects to enlarge size.

## 运作方式
利用保证金、净额抵消或合约换算缺陷扩大仓位。

## 分类
A · F2 · P0

## 如何检测
- Margin 独立重算
- 超额敞口

## 预防或管理
- 保证金硬校验
- 配置测试

## 负责
- Trading
- Admin

## How it works
Uses margin/netting/contract defects to enlarge size.

## Class
A · F2 · P0

## Detect
- Independent margin recompute
- Excess exposure

## Prevent
- Hard margin validation
- Config tests

## Owners
- Trading
- Admin`,tags:[`account`,`margin`,`p0`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-44`,title:`#44 强平执行缺陷利用 / #44 Stop-Out / Liquidation Gap Exploitation`,body:`利用强平或止损执行机制缺陷。

Exploits stop-out / liquidation mechanism gaps.

## 运作方式
利用强平或止损执行机制缺陷。

## 分类
T / A · F2 · P0

## 如何检测
- Margin Level
- 触发与成交时间

## 预防或管理
- 独立风险 Watchdog
- 执行恢复

## 负责
- Trading
- Admin

## How it works
Exploits stop-out / liquidation mechanism gaps.

## Class
T / A · F2 · P0

## Detect
- Margin level
- Trigger vs fill timing

## Prevent
- Independent risk watchdog
- Execution recovery

## Owners
- Trading
- Admin`,tags:[`account`,`stopout`,`p0`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-45`,title:`#45 仓位上限规避 / #45 Position Limit Circumvention`,body:`通过关联账户规避单账户仓位上限。

Linked accounts bypass single-account position caps.

## 运作方式
通过关联账户规避单账户仓位上限。

## 分类
A · F2 · P1

## 如何检测
- 受益人维度汇总风险

## 预防或管理
- 关联主体限额
- 权限审核

## 负责
- Dealing
- Compliance

## How it works
Linked accounts bypass single-account position caps.

## Class
A · F2 · P1

## Detect
- UBO aggregated risk

## Prevent
- Entity-level limits
- Permission review

## Owners
- Dealing
- Compliance`,tags:[`account`,`limits`,`linkage`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-46`,title:`#46 订单频率限制规避 / #46 Order Limit / Rate Limit Circumvention`,body:`分散请求规避订单数量或频率限制。

Spreads requests to evade order/rate limits.

## 运作方式
分散请求规避订单数量或频率限制。

## 分类
A · F2 · P1

## 如何检测
- 账户、设备、API Key 聚合速率

## 预防或管理
- 多维限流及异常检测

## 负责
- R&D
- Security

## How it works
Spreads requests to evade order/rate limits.

## Class
A · F2 · P1

## Detect
- Account/device/API key aggregate rate

## Prevent
- Multi-dim rate limits
- Anomaly detection

## Owners
- R&D
- Security`,tags:[`account`,`api`,`rate-limit`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-47`,title:`#47 账户类型参数配置错误 / #47 Account-Type Parameter Exploitation`,body:`利用账户类型、杠杆或产品参数配置错误。

Exploits wrong account-type leverage/product params.

## 运作方式
利用账户类型、杠杆或产品参数配置错误。

## 分类
T / A · F2 · P1

## 如何检测
- 账户组与实际参数 Diff

## 预防或管理
- 参数一致性校验与回滚

## 负责
- Admin
- Trading

## How it works
Exploits wrong account-type leverage/product params.

## Class
T / A · F2 · P1

## Detect
- Group vs actual param diff

## Prevent
- Param consistency checks
- Rollback

## Owners
- Admin
- Trading`,tags:[`account`,`config`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-48`,title:`#48 活动资格绕过 / #48 Promotion Eligibility Bypass`,body:`通过不符合活动资格的账户获得奖励。

Ineligible accounts obtain campaign rewards.

## 运作方式
通过不符合活动资格的账户获得奖励。

## 分类
A · F2 · P2

## 如何检测
- 活动条件与账户事实比对

## 预防或管理
- 服务端资格验证
- 审批

## 负责
- Fraud
- Finance

## How it works
Ineligible accounts obtain campaign rewards.

## Class
A · F2 · P2

## Detect
- Campaign rules vs account facts

## Prevent
- Server-side eligibility
- Approval

## Owners
- Fraud
- Finance`,tags:[`account`,`promo`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-49`,title:`#49 返佣计算缺陷利用 / #49 Rebate / Cashback Calculation Exploitation`,body:`利用重复计算或返佣规则缺陷。

Exploits double-count or rebate rule bugs.

## 运作方式
利用重复计算或返佣规则缺陷。

## 分类
A · F2 · P2

## 如何检测
- 交易量与返佣台账核对

## 预防或管理
- 幂等
- 账务对账
- 异常复核

## 负责
- Finance
- Fraud

## How it works
Exploits double-count or rebate rule bugs.

## Class
A · F2 · P2

## Detect
- Volume vs rebate ledger

## Prevent
- Idempotency
- Ledger reconcile
- Exception review

## Owners
- Finance
- Fraud`,tags:[`account`,`rebate`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-5`,title:`#5 高频自动化交易 / #5 High-Frequency Trading`,body:`高速自动化交易。

High-speed automated order flow with elevated fill share.

## 运作方式
高速自动化交易。

## 分类
H · F3 · P2

## 如何检测
- 订单速率
- 成交占比

## 预防或管理
- 容量规划
- 公平限流

## 负责
- Trading
- R&D

## How it works
High-speed automated order flow with elevated fill share.

## Class
H · F3 · P2

## Detect
- Order rate
- Fill share

## Prevent
- Capacity planning
- Fair rate limits

## Owners
- Trading
- R&D`,tags:[`healthy`,`api`,`capacity`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-50`,title:`#50 费用精度套利 / #50 Fee-Rounding Arbitrage`,body:`利用费用或 PnL 精度处理缺陷反复积累差额。

Accumulates micro differences from fee/PnL precision bugs.

## 运作方式
利用费用或 PnL 精度处理缺陷反复积累差额。

## 分类
T / A · F2 · P2

## 如何检测
- 微额交易
- 费用偏差
- 账户收益

## 预防或管理
- 精度规则统一
- 最小费用及回归测试

## 负责
- Finance
- R&D

## How it works
Accumulates micro differences from fee/PnL precision bugs.

## Class
T / A · F2 · P2

## Detect
- Micro trades
- Fee deviation
- Account returns

## Prevent
- Unified precision rules
- Min fee
- Regression tests

## Owners
- Finance
- R&D`,tags:[`account`,`precision`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-51`,title:`#51 信用额度 / 异常杠杆促销滥用 / #51 Credit / Leverage Promotion Abuse`,body:`利用促销信用额度或异常杠杆配置扩大风险。

Uses promo credit or abnormal leverage to amplify risk.

## 运作方式
利用促销信用额度或异常杠杆配置扩大风险。

## 分类
T / A · F2 · P1

## 如何检测
- 信用余额
- 真实权益
- 杠杆敞口

## 预防或管理
- 信用隔离
- 风险限额
- 资格验证

## 负责
- Risk Ops
- Finance

## How it works
Uses promo credit or abnormal leverage to amplify risk.

## Class
T / A · F2 · P1

## Detect
- Credit balance
- True equity
- Leverage exposure

## Prevent
- Credit isolation
- Risk limits
- Eligibility checks

## Owners
- Risk Ops
- Finance`,tags:[`account`,`credit`,`leverage`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-52`,title:`#52 多账户协同交易 / #52 Coordinated Multi-Account Trading`,body:`关联账户协同交易以规避风险控制。

Linked accounts coordinate to evade controls.

## 运作方式
关联账户协同交易以规避风险控制。

## 分类
T / A · F3 · P1

## 如何检测
- 同步订单
- 设备和资金关联

## 预防或管理
- 关联账户审核
- 限制规避行为

## 负责
- Dealing
- Compliance

## How it works
Linked accounts coordinate to evade controls.

## Class
T / A · F3 · P1

## Detect
- Sync orders
- Device/funding linkage

## Prevent
- Linkage review
- Circumvention limits

## Owners
- Dealing
- Compliance`,tags:[`market`,`linkage`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-53`,title:`#53 对倒刷量 / #53 Wash Trading`,body:`制造缺乏真实经济目的的成交量。

Creates volume without genuine economic purpose.

## 运作方式
制造缺乏真实经济目的的成交量。

## 分类
A · F2 · P1

## 如何检测
- 关联方成交
- 净敞口
- 交易量异常

## 预防或管理
- 交易监控
- 调查及上报

## 负责
- Compliance

## How it works
Creates volume without genuine economic purpose.

## Class
A · F2 · P1

## Detect
- Related-party fills
- Net exposure
- Volume anomalies

## Prevent
- Trade surveillance
- Investigation & reporting

## Owners
- Compliance`,tags:[`market`,`abuse`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-54`,title:`#54 虚假挂单 / Layering / #54 Spoofing / Layering`,body:`以虚假交易意图影响市场订单簿。

False intent orders to influence book / price.

## 运作方式
以虚假交易意图影响市场订单簿。

## 分类
M · F2 · P0

## 如何检测
- 订单撤销模式
- 价格影响
- 关联成交

## 预防或管理
- 市场滥用监控
- 合规升级

## 负责
- Compliance

## How it works
False intent orders to influence book / price.

## Class
M · F2 · P0

## Detect
- Cancel patterns
- Price impact
- Related fills

## Prevent
- Market-abuse monitoring
- Compliance escalation

## Owners
- Compliance`,tags:[`market`,`malicious`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-55`,title:`#55 跨市场操纵 / #55 Cross-Market Manipulation`,body:`在标的市场影响价格，再从相关 CFD 获利。

Moves underlying market then profits related CFD.

## 运作方式
在标的市场影响价格，再从相关 CFD 获利。

## 分类
M · F1 · P0

## 如何检测
- 跨市场事件
- 价格影响
- 关联受益仓位

## 预防或管理
- 跨市场监测
- 合规调查

## 负责
- Compliance

## How it works
Moves underlying market then profits related CFD.

## Class
M · F1 · P0

## Detect
- Cross-market events
- Price impact
- Linked beneficial positions

## Prevent
- Cross-market surveillance
- Compliance investigation

## Owners
- Compliance`,tags:[`market`,`malicious`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-56`,title:`#56 内幕交易 / #56 Insider Dealing`,body:`利用非公开重大信息交易相关 CFD。

Trades CFDs on material non-public information.

## 运作方式
利用非公开重大信息交易相关 CFD。

## 分类
M · F1 · P0

## 如何检测
- 事件前异常交易
- 账户关联

## 预防或管理
- 交易监控
- 可疑活动上报

## 负责
- Compliance

## How it works
Trades CFDs on material non-public information.

## Class
M · F1 · P0

## Detect
- Pre-event abnormal trades
- Account linkage

## Prevent
- Surveillance
- Suspicious activity reporting

## Owners
- Compliance`,tags:[`market`,`malicious`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-57`,title:`#57 拉抬砸盘 / 价格操纵 / #57 Pump-and-Dump / Price Manipulation`,body:`操纵流动性较差的标的价格。

Manipulates thin underlying prices.

## 运作方式
操纵流动性较差的标的价格。

## 分类
M · F2 · P0

## 如何检测
- 异常价格/成交量与关联账户

## 预防或管理
- 市场滥用调查
- 风险保护

## 负责
- Compliance
- Risk Ops

## How it works
Manipulates thin underlying prices.

## Class
M · F2 · P0

## Detect
- Abnormal price/volume + linked accounts

## Prevent
- Market-abuse investigation
- Risk protection

## Owners
- Compliance
- Risk Ops`,tags:[`market`,`malicious`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-58`,title:`#58 串通交易 / #58 Collusive Trading`,body:`多人协同转移收益或规避监控。

Multiple parties collude to transfer gains or evade monitors.

## 运作方式
多人协同转移收益或规避监控。

## 分类
A / M · F2 · P1

## 如何检测
- 关联关系
- 对向持仓及收益分布

## 预防或管理
- 关联网络分析
- 人工复核

## 负责
- Compliance
- Fraud

## How it works
Multiple parties collude to transfer gains or evade monitors.

## Class
A / M · F2 · P1

## Detect
- Linkage network
- Opposite positions
- PnL distribution

## Prevent
- Network analysis
- Manual review

## Owners
- Compliance
- Fraud`,tags:[`market`,`collusion`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-59`,title:`#59 订单洪泛 / #59 Order Flooding`,body:`大量无经济目的的请求影响交易系统。

Floods requests without economic purpose, stressing systems.

## 运作方式
大量无经济目的的请求影响交易系统。

## 分类
A / M · F2 · P1

## 如何检测
- 请求/成交比
- 取消率
- 系统负载

## 预防或管理
- 公平限流
- 异常流量隔离

## 负责
- R&D
- Security

## How it works
Floods requests without economic purpose, stressing systems.

## Class
A / M · F2 · P1

## Detect
- Request/fill ratio
- Cancel rate
- System load

## Prevent
- Fair rate limits
- Traffic isolation

## Owners
- R&D
- Security`,tags:[`market`,`api`,`capacity`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-6`,title:`#6 统计套利 / #6 Statistical Arbitrage`,body:`交易产品间统计价差。

Trades statistical spreads between related products.

## 运作方式
交易产品间统计价差。

## 分类
H · F3 · P2

## 如何检测
- 配对仓位
- 相关性
- 收益

## 预防或管理
- 组合敞口
- 相关性监控

## 负责
- Risk Ops
- Dealing

## How it works
Trades statistical spreads between related products.

## Class
H · F3 · P2

## Detect
- Paired positions
- Correlation
- Returns

## Prevent
- Portfolio exposure
- Correlation monitoring

## Owners
- Risk Ops
- Dealing`,tags:[`healthy`,`cross-asset`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-60`,title:`#60 报价探测 / #60 Quote Probing`,body:`通过密集测试订单识别系统报价或执行缺陷。

Dense test orders to discover quote/exec defects.

## 运作方式
通过密集测试订单识别系统报价或执行缺陷。

## 分类
T / A · F2 · P1

## 如何检测
- 高频小单
- 拒单模式
- 时间相关性

## 预防或管理
- 执行规则一致性
- 反滥用监控

## 负责
- Pricing
- Security

## How it works
Dense test orders to discover quote/exec defects.

## Class
T / A · F2 · P1

## Detect
- High-freq tiny orders
- Reject patterns
- Time correlation

## Prevent
- Consistent exec rules
- Anti-abuse monitoring

## Owners
- Pricing
- Security`,tags:[`market`,`pricing`,`probing`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-61`,title:`#61 API 会话滥用 / #61 API Session Abuse`,body:`利用过量会话或请求规避服务限制。

Excess sessions/requests to bypass service limits.

## 运作方式
利用过量会话或请求规避服务限制。

## 分类
A / M · F2 · P1

## 如何检测
- Session 数
- API 调用量
- 异常身份关联

## 预防或管理
- 身份认证
- 配额
- 服务端校验

## 负责
- Security
- R&D

## How it works
Excess sessions/requests to bypass service limits.

## Class
A / M · F2 · P1

## Detect
- Session count
- API volume
- Identity anomalies

## Prevent
- AuthN
- Quotas
- Server-side checks

## Owners
- Security
- R&D`,tags:[`market`,`api`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-62`,title:`#62 流动性脆弱期规则弱点利用 / #62 Liquidity Stress Exploitation`,body:`在流动性脆弱时利用执行或报价规则弱点。

Exploits quote/exec weaknesses in thin liquidity.

## 运作方式
在流动性脆弱时利用执行或报价规则弱点。

## 分类
T / A · F2 · P1

## 如何检测
- 低深度
- 成交冲击及 Markout

## 预防或管理
- 流动性限制
- 有效价保护

## 负责
- Pricing
- Dealing

## How it works
Exploits quote/exec weaknesses in thin liquidity.

## Class
T / A · F2 · P1

## Detect
- Low depth
- Fill impact
- Markout

## Prevent
- Liquidity limits
- Valid-price protection

## Owners
- Pricing
- Dealing`,tags:[`market`,`liquidity`,`pricing`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-63`,title:`#63 价格预言机/参考源操纵 / #63 Price Oracle Manipulation`,body:`操纵或影响 Broker 使用的不可靠参考源。

Manipulates unreliable reference sources used by broker.

## 运作方式
操纵或影响 Broker 使用的不可靠参考源。

## 分类
M · F1 · P0

## 如何检测
- 独立价格源偏离
- 数据血缘
- 参考价突变

## 预防或管理
- 多源验证
- 操纵源隔离

## 负责
- Pricing
- Compliance

## How it works
Manipulates unreliable reference sources used by broker.

## Class
M · F1 · P0

## Detect
- Independent source divergence
- Data lineage
- Ref spikes

## Prevent
- Multi-source validation
- Isolate manipulated source

## Owners
- Pricing
- Compliance`,tags:[`market`,`oracle`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-64`,title:`#64 Broker/LP 规则冲突利用 / #64 Broker/LP Conflict Exploitation`,body:`利用报价和对冲规则不一致获得不当优势。

Exploits inconsistent quote vs hedge rules.

## 运作方式
利用报价和对冲规则不一致获得不当优势。

## 分类
T / A · F2 · P1

## 如何检测
- 客户成交、LP 执行及规则差异

## 预防或管理
- 交易规则校验
- TCA
- 风险复核

## 负责
- Pricing
- Dealing

## How it works
Exploits inconsistent quote vs hedge rules.

## Class
T / A · F2 · P1

## Detect
- Client fill vs LP exec
- Rule diffs

## Prevent
- Rule validation
- TCA
- Risk review

## Owners
- Pricing
- Dealing`,tags:[`market`,`lp`,`hedge`,`T`,`A`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-65`,title:`#65 多账户身份欺诈 / #65 Multi-Account Identity Fraud`,body:`伪造或冒用身份注册多个账户。

Forged/stolen identities open multiple accounts.

## 运作方式
伪造或冒用身份注册多个账户。

## 分类
M · F3 · P1

## 如何检测
- KYC 一致性
- 身份与设备关联

## 预防或管理
- 身份核验
- 活体与重复身份识别

## 负责
- Fraud
- Compliance

## How it works
Forged/stolen identities open multiple accounts.

## Class
M · F3 · P1

## Detect
- KYC consistency
- Identity-device links

## Prevent
- ID verification
- Liveness
- Duplicate ID detection

## Owners
- Fraud
- Compliance`,tags:[`fraud`,`kyc`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-66`,title:`#66 账户接管 / #66 Account Takeover`,body:`未经授权控制客户账户并交易或转移资金。

Unauthorized control of client account for trade/fund moves.

## 运作方式
未经授权控制客户账户并交易或转移资金。

## 分类
M · F2 · P0

## 如何检测
- 异常登录
- 设备变化
- 资金行为

## 预防或管理
- MFA
- 交易验证
- 账号保护

## 负责
- Security
- Finance

## How it works
Unauthorized control of client account for trade/fund moves.

## Class
M · F2 · P0

## Detect
- Login anomalies
- Device change
- Funding behaviour

## Prevent
- MFA
- Trade verification
- Account protection

## Owners
- Security
- Finance`,tags:[`fraud`,`ato`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-67`,title:`#67 撞库登录 / #67 Credential Stuffing`,body:`利用泄露凭据尝试批量登录。

Bulk login attempts with leaked credentials.

## 运作方式
利用泄露凭据尝试批量登录。

## 分类
M · F3 · P1

## 如何检测
- 登录失败率
- 异常设备/来源

## 预防或管理
- MFA
- 限流
- 凭据泄露防护

## 负责
- Security

## How it works
Bulk login attempts with leaked credentials.

## Class
M · F3 · P1

## Detect
- Login failure rate
- Abnormal device/source

## Prevent
- MFA
- Rate limits
- Credential-leak protection

## Owners
- Security`,tags:[`fraud`,`security`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-68`,title:`#68 交易 API 密钥盗用 / #68 API Key Compromise`,body:`盗用交易 API 凭据。

Stolen trading API credentials.

## 运作方式
盗用交易 API 凭据。

## 分类
M · F2 · P0

## 如何检测
- 异常 API 行为
- 权限变化
- 交易模式

## 预防或管理
- 最小权限
- 密钥轮换
- 撤销

## 负责
- Security
- R&D

## How it works
Stolen trading API credentials.

## Class
M · F2 · P0

## Detect
- Abnormal API behaviour
- Permission changes
- Trade pattern

## Prevent
- Least privilege
- Key rotation
- Revocation

## Owners
- Security
- R&D`,tags:[`fraud`,`api`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-69`,title:`#69 会话劫持 / #69 Session Hijacking`,body:`非法接管已认证会话。

Illegal takeover of authenticated sessions.

## 运作方式
非法接管已认证会话。

## 分类
M · F2 · P1

## 如何检测
- 会话异常
- 设备/行为不一致

## 预防或管理
- 会话保护
- 重新认证

## 负责
- Security

## How it works
Illegal takeover of authenticated sessions.

## Class
M · F2 · P1

## Detect
- Session anomalies
- Device/behaviour mismatch

## Prevent
- Session protection
- Re-authentication

## Owners
- Security`,tags:[`fraud`,`session`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-7`,title:`#7 跨券商合法报价差套利 / #7 Cross-Broker Arbitrage`,body:`利用不同 Broker 合法报价差异。

Exploits legitimate quote differences across brokers.

## 运作方式
利用不同 Broker 合法报价差异。

## 分类
H / T · F3 · P1

## 如何检测
- 跨平台同步交易
- Markout

## 预防或管理
- 校验自身报价质量
- 具体行为再审查

## 负责
- Pricing
- Risk Ops

## How it works
Exploits legitimate quote differences across brokers.

## Class
H / T · F3 · P1

## Detect
- Cross-platform sync trades
- Markout

## Prevent
- Own quote quality checks
- Case-by-case review

## Owners
- Pricing
- Risk Ops`,tags:[`healthy`,`toxic-review`,`markout`,`H`,`T`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-70`,title:`#70 支付拒付欺诈 / #70 Payment Chargeback Fraud`,body:`利用支付争议或盗用资金造成 Broker 垫款损失。

Payment disputes/stolen funds cause broker float loss.

## 运作方式
利用支付争议或盗用资金造成 Broker 垫款损失。

## 分类
M · F3 · P1

## 如何检测
- Chargeback
- 交易与支付时序

## 预防或管理
- PSP 风险控制
- 入金最终性确认

## 负责
- Finance
- Fraud

## How it works
Payment disputes/stolen funds cause broker float loss.

## Class
M · F3 · P1

## Detect
- Chargebacks
- Trade vs payment timing

## Prevent
- PSP controls
- Deposit finality checks

## Owners
- Finance
- Fraud`,tags:[`fraud`,`payment`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-71`,title:`#71 入金可逆窗口滥用 / #71 Deposit Reversal Abuse`,body:`利用入账与支付最终确认之间的时间差。

Trades in gap between credit and payment finality.

## 运作方式
利用入账与支付最终确认之间的时间差。

## 分类
M · F2 · P1

## 如何检测
- 入金状态
- 交易权益和撤销记录

## 预防或管理
- 资金确认
- 可用余额隔离

## 负责
- Finance
- Trading

## How it works
Trades in gap between credit and payment finality.

## Class
M · F2 · P1

## Detect
- Deposit status
- Trading equity
- Reversal records

## Prevent
- Fund confirmation
- Available-balance isolation

## Owners
- Finance
- Trading`,tags:[`fraud`,`payment`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-72`,title:`#72 出金欺诈 / #72 Withdrawal Fraud`,body:`通过身份或支付信息异常实施非法出金。

Illegal withdrawals via identity/payment anomalies.

## 运作方式
通过身份或支付信息异常实施非法出金。

## 分类
M · F2 · P0

## 如何检测
- 收款账户变化
- 异常登录和出金模式

## 预防或管理
- 出金复核
- 受益人校验

## 负责
- Finance
- Security

## How it works
Illegal withdrawals via identity/payment anomalies.

## Class
M · F2 · P0

## Detect
- Payee changes
- Abnormal login
- Withdrawal patterns

## Prevent
- Withdrawal review
- Beneficiary checks

## Owners
- Finance
- Security`,tags:[`fraud`,`withdrawal`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-73`,title:`#73 利用交易洗钱 / #73 Money Laundering via Trading`,body:`利用交易账户及资金流掩盖资金来源或用途。

Uses trading accounts/flows to obscure fund origin/purpose.

## 运作方式
利用交易账户及资金流掩盖资金来源或用途。

## 分类
M · F2 · P0

## 如何检测
- 资金流
- 交易经济合理性
- 账户关联

## 预防或管理
- AML 监控
- 合规调查及报告

## 负责
- Compliance

## How it works
Uses trading accounts/flows to obscure fund origin/purpose.

## Class
M · F2 · P0

## Detect
- Fund flows
- Economic rationale
- Account linkage

## Prevent
- AML monitoring
- Compliance investigation & reporting

## Owners
- Compliance`,tags:[`fraud`,`aml`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-74`,title:`#74 第三方资金滥用 / #74 Third-Party Funding Abuse`,body:`未经授权使用第三方资金或收款账户。

Unauthorized third-party funding or payout accounts.

## 运作方式
未经授权使用第三方资金或收款账户。

## 分类
A / M · F2 · P1

## 如何检测
- 入金人/出金人/账户持有人不一致

## 预防或管理
- 同名规则
- 受益人审查

## 负责
- Finance
- Compliance

## How it works
Unauthorized third-party funding or payout accounts.

## Class
A / M · F2 · P1

## Detect
- Depositor/payee ≠ account holder

## Prevent
- Same-name rules
- Beneficiary review

## Owners
- Finance
- Compliance`,tags:[`fraud`,`payment`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-75`,title:`#75 合成身份欺诈 / #75 Synthetic Identity Fraud`,body:`使用拼接或虚构的身份信息开户。

Stitched/fictional identity data for account opening.

## 运作方式
使用拼接或虚构的身份信息开户。

## 分类
M · F2 · P1

## 如何检测
- 身份数据冲突
- 证件异常和关联网络

## 预防或管理
- KYC
- 身份真实性验证

## 负责
- Fraud
- Compliance

## How it works
Stitched/fictional identity data for account opening.

## Class
M · F2 · P1

## Detect
- Identity conflicts
- Doc anomalies
- Link networks

## Prevent
- KYC
- Identity authenticity checks

## Owners
- Fraud
- Compliance`,tags:[`fraud`,`kyc`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-76`,title:`#76 自动化批量开户 / #76 Bot-Based Registration Abuse`,body:`自动化批量开户以获取奖励或规避风控。

Automated bulk signup for rewards or control evasion.

## 运作方式
自动化批量开户以获取奖励或规避风控。

## 分类
M · F3 · P2

## 如何检测
- 注册速度
- 设备特征
- 行为关联

## 预防或管理
- 反自动化
- KYC
- 配额

## 负责
- Fraud
- Security

## How it works
Automated bulk signup for rewards or control evasion.

## Class
M · F3 · P2

## Detect
- Signup velocity
- Device fingerprints
- Behaviour links

## Prevent
- Anti-automation
- KYC
- Quotas

## Owners
- Fraud
- Security`,tags:[`fraud`,`bots`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-77`,title:`#77 DDoS / 应用层洪泛 / #77 DDoS / Application-Layer Flooding`,body:`恶意请求影响报价或交易服务可用性。

Malicious traffic impacts quote/trade availability.

## 运作方式
恶意请求影响报价或交易服务可用性。

## 分类
M · F2 · P0

## 如何检测
- 请求异常
- 延迟
- 系统资源

## 预防或管理
- WAF
- 限流
- DDoS 防护
- 服务隔离

## 负责
- Security
- R&D

## How it works
Malicious traffic impacts quote/trade availability.

## Class
M · F2 · P0

## Detect
- Request anomalies
- Latency
- Resource use

## Prevent
- WAF
- Rate limits
- DDoS protection
- Service isolation

## Owners
- Security
- R&D`,tags:[`fraud`,`security`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-78`,title:`#78 输入 / API 注入 / #78 Input/API Injection`,body:`通过恶意输入尝试影响后端数据或执行逻辑。

Malicious input to affect backend data/execution logic.

## 运作方式
通过恶意输入尝试影响后端数据或执行逻辑。

## 分类
M · F2 · P0

## 如何检测
- API 异常
- 输入校验失败
- 安全日志

## 预防或管理
- 输入验证
- 参数化查询
- 权限隔离

## 负责
- Security
- R&D

## How it works
Malicious input to affect backend data/execution logic.

## Class
M · F2 · P0

## Detect
- API anomalies
- Validation failures
- Security logs

## Prevent
- Input validation
- Parameterized queries
- Privilege isolation

## Owners
- Security
- R&D`,tags:[`fraud`,`security`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-79`,title:`#79 参数篡改 / #79 Parameter Tampering`,body:`非法修改订单、资金或账户请求中的关键参数。

Illegally modifies order/fund/account request fields.

## 运作方式
非法修改订单、资金或账户请求中的关键参数。

## 分类
M · F2 · P0

## 如何检测
- 服务端字段一致性校验失败

## 预防或管理
- 服务端权威计算
- 权限校验

## 负责
- Security
- Trading

## How it works
Illegally modifies order/fund/account request fields.

## Class
M · F2 · P0

## Detect
- Server-side field consistency failures

## Prevent
- Server-authoritative calculation
- AuthZ checks

## Owners
- Security
- Trading`,tags:[`fraud`,`security`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-8`,title:`#8 跨资产对冲组合 / #8 Cross-Asset Hedge`,body:`用黄金、美元、期货等组合对冲。

Combined hedges using gold, FX, futures, etc.

## 运作方式
用黄金、美元、期货等组合对冲。

## 分类
H · F3 · P2

## 如何检测
- 跨资产相关仓位

## 预防或管理
- 多资产净风险计算

## 负责
- Risk Ops

## How it works
Combined hedges using gold, FX, futures, etc.

## Class
H · F3 · P2

## Detect
- Cross-asset related positions

## Prevent
- Multi-asset net risk calculation

## Owners
- Risk Ops`,tags:[`healthy`,`hedge`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-80`,title:`#80 重放 / 重复请求滥用 / #80 Replay / Duplicate Request Abuse`,body:`重复发送交易或资金请求以利用幂等缺陷。

Replays trade/fund requests against idempotency gaps.

## 运作方式
重复发送交易或资金请求以利用幂等缺陷。

## 分类
M · F2 · P0

## 如何检测
- Request ID 重复
- 账务/成交不平

## 预防或管理
- 幂等键
- 一次性请求验证

## 负责
- R&D
- Finance

## How it works
Replays trade/fund requests against idempotency gaps.

## Class
M · F2 · P0

## Detect
- Duplicate request IDs
- Ledger/fill imbalance

## Prevent
- Idempotency keys
- One-time request validation

## Owners
- R&D
- Finance`,tags:[`fraud`,`idempotency`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-81`,title:`#81 前端校验绕过 / #81 Client-Side / UI Validation Bypass`,body:`绕过前端限制提交非法请求。

Bypasses front-end limits to submit illegal requests.

## 运作方式
绕过前端限制提交非法请求。

## 分类
M · F2 · P1

## 如何检测
- 请求与服务器规则不一致

## 预防或管理
- 全部关键规则服务端执行

## 负责
- R&D
- Security

## How it works
Bypasses front-end limits to submit illegal requests.

## Class
M · F2 · P1

## Detect
- Request vs server-rule mismatch

## Prevent
- All critical rules server-side

## Owners
- R&D
- Security`,tags:[`fraud`,`security`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-82`,title:`#82 恶意 EA 资源耗尽 / #82 Malicious EA / Script Resource Exhaustion`,body:`通过自动交易程序使服务资源异常消耗。

Autoscripts exhaust trading service resources.

## 运作方式
通过自动交易程序使服务资源异常消耗。

## 分类
A / M · F2 · P1

## 如何检测
- 订单风暴
- CPU/Queue 异常

## 预防或管理
- 公平配额
- 速率限制
- 隔离

## 负责
- R&D
- Security

## How it works
Autoscripts exhaust trading service resources.

## Class
A / M · F2 · P1

## Detect
- Order storms
- CPU/queue anomalies

## Prevent
- Fair quotas
- Rate limits
- Isolation

## Owners
- R&D
- Security`,tags:[`fraud`,`ea`,`capacity`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-83`,title:`#83 行情抓取 / 数据滥用 / #83 Data Scraping / Market-Data Misuse`,body:`未经许可大量抓取或再分发行情数据。

Unauthorized bulk scrape/redistribution of market data.

## 运作方式
未经许可大量抓取或再分发行情数据。

## 分类
A / M · F3 · P2

## 如何检测
- 数据请求量
- 异常使用模式

## 预防或管理
- API 配额
- 授权和数据许可控制

## 负责
- Security
- Legal

## How it works
Unauthorized bulk scrape/redistribution of market data.

## Class
A / M · F3 · P2

## Detect
- Data request volume
- Abnormal usage patterns

## Prevent
- API quotas
- Licensing controls

## Owners
- Security
- Legal`,tags:[`fraud`,`market-data`,`A`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-84`,title:`#84 内部人员与客户串通 / #84 Insider–Client Collusion`,body:`内部人员与外部账户串通利用系统或权限。

Staff colludes with external accounts to abuse systems/privileges.

## 运作方式
内部人员与外部账户串通利用系统或权限。

## 分类
M · F1 · P0

## 如何检测
- 特权变更与获利账户关联

## 预防或管理
- 职责分离
- 审计
- 独立调查

## 负责
- Compliance
- Security

## How it works
Staff colludes with external accounts to abuse systems/privileges.

## Class
M · F1 · P0

## Detect
- Privilege changes linked to profitable accounts

## Prevent
- SoD
- Audit
- Independent investigation

## Owners
- Compliance
- Security`,tags:[`fraud`,`insider`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-85`,title:`#85 社工诱导 Ops / #85 Social Engineering of Operations`,body:`诱导客服或 Ops 错误变更账户或资金权限。

Tricks support/ops into wrongful account/fund permission changes.

## 运作方式
诱导客服或 Ops 错误变更账户或资金权限。

## 分类
M · F2 · P1

## 如何检测
- 非标准请求
- 审批异常

## 预防或管理
- 身份回拨核验
- 双重审批

## 负责
- Ops
- Security

## How it works
Tricks support/ops into wrongful account/fund permission changes.

## Class
M · F2 · P1

## Detect
- Non-standard requests
- Approval anomalies

## Prevent
- Callback verification
- Dual approval

## Owners
- Ops
- Security`,tags:[`fraud`,`social-engineering`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-86`,title:`#86 审计 / 事故证据篡改 / #86 Audit / Incident Evidence Tampering`,body:`试图删除或篡改交易及事故记录。

Attempts to delete/alter trade or incident records.

## 运作方式
试图删除或篡改交易及事故记录。

## 分类
M · F1 · P0

## 如何检测
- 审计日志缺口
- 异常权限操作

## 预防或管理
- 不可变日志
- 权限隔离
- 独立备份

## 负责
- Security
- Compliance

## How it works
Attempts to delete/alter trade or incident records.

## Class
M · F1 · P0

## Detect
- Audit-log gaps
- Abnormal privilege ops

## Prevent
- Immutable logs
- Privilege isolation
- Independent backups

## Owners
- Security
- Compliance`,tags:[`fraud`,`audit`,`p0`,`M`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`},{id:`risk-9`,title:`#9 Carry / Swap 交易 / #9 Carry / Swap Trading`,body:`获取融资或隔夜利差。

Earns financing or overnight differential.

## 运作方式
获取融资或隔夜利差。

## 分类
H · F3 · P2

## 如何检测
- 持仓周期
- Swap 收益

## 预防或管理
- 确保 Swap 计算及收费正确

## 负责
- Finance
- Trading

## How it works
Earns financing or overnight differential.

## Class
H · F3 · P2

## Detect
- Hold period
- Swap PnL

## Prevent
- Correct swap calculation and billing

## Owners
- Finance
- Trading`,tags:[`healthy`,`swap`,`H`,`cfd-broker`],kind:`risk`,updatedAt:`2026-11-25T12:03:56.882Z`}],skills:[{id:`sk-account-linkage`,level:`L1`,name:`关联账户审查 / Account Linkage Review`,severity:`P2`,matchHints:`关联账户审查 Account Linkage Review 为奖励/对冲/限额规避构建证据，但不把关联直接视为有罪。 Build evidence for bonus/hedge/limit circumvention without treating linkage as guilt. fraud linkage cfd-broker 奖励异常 关联反向仓位 多登录突破限额`,linkedL1:``,check:`拉取关联图 → 经济行为 → 人工结论`,action:`证据：关联图；仓位叠加；活动台账`,opt:`关联图；仓位叠加；活动台账`,body:`为奖励/对冲/限额规避构建证据，但不把关联直接视为有罪。

Build evidence for bonus/hedge/limit circumvention without treating linkage as guilt.

## 摘要
为奖励/对冲/限额规避构建证据，但不把关联直接视为有罪。

## 触发
- 奖励异常
- 关联反向仓位
- 多登录突破限额

## 步骤
### 1. 拉取关联图
KYC、设备、支付、IP、受益人边及证据 ID。

### 2. 经济行为
检查对冲、刷量、资格叠加。

### 3. 人工结论
合规/Fraud 判定 Abuse 或误报；记录依据。

## 证据
- 关联图
- 仓位叠加
- 活动台账

## Summary
Build evidence for bonus/hedge/limit circumvention without treating linkage as guilt.

## Triggers
- Reward anomaly
- Opposite linked positions
- Limit breach via multi-login

## Steps
### 1. Graph pull
KYC, device, payment, IP, beneficiary edges with evidence IDs.

### 2. Economic behaviour
Check reverse hedges, churn, entitlement stacking.

### 3. Human disposition
Compliance/Fraud decides A vs false positive; document basis.

## Evidence
- Linkage graph
- Position overlay
- Campaign ledger`},{id:`sk-bad-tick`,level:`L1`,name:`Bad Tick / 倒挂止血 / Bad Tick / Crossed Market Containment`,severity:`P0`,matchHints:`Bad Tick / 倒挂止血 Bad Tick / Crossed Market Containment 阻止尖刺/倒挂成交，回滚错误聚合或配置。 Stop fills on spike or inverted markets and roll back bad aggregation/config. p0 bad-tick pricing cfd-broker 尖刺成交 负点差 聚合输入输出偏离`,linkedL1:``,check:`定位尖刺窗口 → 归因到源 → 硬拦截与过滤 → 回归验证`,action:`证据：Tick 图 + 价带；成交列表；修复前后配置版本`,opt:`Tick 图 + 价带；成交列表；修复前后配置版本`,body:`阻止尖刺/倒挂成交，回滚错误聚合或配置。

Stop fills on spike or inverted markets and roll back bad aggregation/config.

## 摘要
阻止尖刺/倒挂成交，回滚错误聚合或配置。

## 触发
- 尖刺成交
- 负点差
- 聚合输入输出偏离

## 步骤
### 1. 定位尖刺窗口
找出 |跳价| 超带或 bid≥ask 的 Tick，列出窗口内成交。

### 2. 归因到源
归因到 LP 输入、PE 聚合或 Markup 发布。

### 3. 硬拦截与过滤
启用倒挂硬拦截与 Bad Tick 过滤；必要时隔离 LP。

### 4. 回归验证
用该窗口回放聚合规则；确认无可成交坏价。

## 证据
- Tick 图 + 价带
- 成交列表
- 修复前后配置版本

## Summary
Stop fills on spike or inverted markets and roll back bad aggregation/config.

## Triggers
- Spike fills
- Negative spread
- Aggregator input/output gap

## Steps
### 1. Identify spike window
Find ticks where |jump| > band or bid≥ask; list fills inside window.

### 2. Source attribution
Attribute to LP input vs PE aggregation vs markup publish.

### 3. Hard block & filter
Enable crossed-market block and bad-tick filter; isolate LP if needed.

### 4. Regression test
Replay window through aggregator rules; confirm no executable bad quotes.

## Evidence
- Tick chart + band
- Fill list
- Config version before/after`},{id:`sk-detect-modules`,level:`L1`,name:`告警映射六大检测模块 / Map Alert to Six Detection Modules`,severity:`P2`,matchHints:`告警映射六大检测模块 Map Alert to Six Detection Modules 将 86 场景映射到共享检测模块，避免规则孤岛。 Route any of the 86 scenarios into the shared detection modules instead of siloed rules. framework monitor cfd-broker 新建检测需求 重复告警 Monitor 2.0 设计`,linkedL1:``,check:`选择主模块 → 共享特征 → 处置门控`,action:`证据：模块映射；特征列表；误报复核`,opt:`模块映射；特征列表；误报复核`,body:`将 86 场景映射到共享检测模块，避免规则孤岛。

Route any of the 86 scenarios into the shared detection modules instead of siloed rules.

## 摘要
将 86 场景映射到共享检测模块，避免规则孤岛。

## 触发
- 新建检测需求
- 重复告警
- Monitor 2.0 设计

## 步骤
### 1. 选择主模块
1 交易行为 · 2 账户关联 · 3 支付与欺诈 · 4 安全与 API · 5 报价利用 · 6 敞口与经济影响

### 2. 共享特征
优先使用 Markout、Quote Age、关联、对冲滑点、API 行为特征。

### 3. 处置门控
证据不足→继续监控；部分→人工；充分→合规处置。

## 证据
- 模块映射
- 特征列表
- 误报复核

## Summary
Route any of the 86 scenarios into the shared detection modules instead of siloed rules.

## Triggers
- New detector request
- Duplicate alerts
- Monitor 2.0 design

## Steps
### 1. Pick primary module
1 Trading Behaviour · 2 Account Linkage · 3 Payment & Fraud · 4 Security & API · 5 Pricing Exploitation · 6 Exposure & Economic Impact

### 2. Shared features
Prefer markout, quote age, linkage, hedge slippage, API behaviour features.

### 3. Disposition gate
No sufficient evidence → monitor; partial → human; solid → compliance action.

## Evidence
- Module mapping
- Feature list
- False-positive review`},{id:`sk-full-pricing-rca`,level:`L1`,name:`完整报价证据链 / Full Pricing Evidence Chain`,severity:`P0`,matchHints:`完整报价证据链 Full Pricing Evidence Chain 面向 Monitor 2.0 的 Pricing→Trading→Dealing 端到端证据链。 End-to-end Pricing→Trading→Dealing chain for Monitor 2.0 style RCA. rca monitor p0 cfd-broker 任意 P0 报价损失 Desk 要求 RCA 包`,linkedL1:``,check:`报价异常 → 异常成交 → Markout → 对冲影响 → RCA + 修复`,action:`证据：报价追踪；成交集合；Markout 表；对冲 TCA；配置 Diff`,opt:`报价追踪；成交集合；Markout 表；对冲 TCA；配置 Diff`,body:`面向 Monitor 2.0 的 Pricing→Trading→Dealing 端到端证据链。

End-to-end Pricing→Trading→Dealing chain for Monitor 2.0 style RCA.

## 摘要
面向 Monitor 2.0 的 Pricing→Trading→Dealing 端到端证据链。

## 触发
- 任意 P0 报价损失
- Desk 要求 RCA 包

## 步骤
### 1. 报价异常
记录 Age、偏离、源、配置版本。

### 2. 异常成交
列出绑定异常报价且有 quote_id 证明的成交。

### 3. Markout
计算多窗口 Markout；注明样本量。

### 4. 对冲影响
成交→对冲延迟与 Hedge PnL 归因。

### 5. RCA + 修复
根因、止血、永久修复、关闭监控缺口。

## 证据
- 报价追踪
- 成交集合
- Markout 表
- 对冲 TCA
- 配置 Diff

## Summary
End-to-end Pricing→Trading→Dealing chain for Monitor 2.0 style RCA.

## Triggers
- Any P0 pricing loss
- Desk asks for RCA pack

## Steps
### 1. Quote anomaly
Document age, deviation, source, config version.

### 2. Abnormal fills
List fills tied to anomalous quotes with quote_id proof.

### 3. Markout
Compute multi-window markout; note sample size.

### 4. Hedge impact
Fill→hedge lag and hedge PnL attribution.

### 5. RCA + fix
Root cause, containment, permanent fix, monitoring gap closed.

## Evidence
- Quote trace
- Fill set
- Markout table
- Hedge TCA
- Config diff`},{id:`sk-security-ato`,level:`L1`,name:`账户接管 / API 失陷响应 / ATO / API Compromise Response`,severity:`P0`,matchHints:`账户接管 / API 失陷响应 ATO / API Compromise Response 以可审计步骤快速遏制未授权交易或资金移动。 Contain unauthorised trading or fund movement quickly with audit-safe steps. security p0 ato cfd-broker 不可能旅行登录 API Key 异常 收款变更 + 出金`,linkedL1:``,check:`冻结风险 → 重建时间线 → 客户恢复`,action:`证据：认证审计；API 审计；资金流水`,opt:`认证审计；API 审计；资金流水`,body:`以可审计步骤快速遏制未授权交易或资金移动。

Contain unauthorised trading or fund movement quickly with audit-safe steps.

## 摘要
以可审计步骤快速遏制未授权交易或资金移动。

## 触发
- 不可能旅行登录
- API Key 异常
- 收款变更 + 出金

## 步骤
### 1. 冻结风险
撤销会话/密钥；挂起出金；不可变保全日志。

### 2. 重建时间线
认证→交易→资金事件，含设备与 request ID。

### 3. 客户恢复
核验恢复、重置 MFA、轮换密钥；必要时合规通报。

## 证据
- 认证审计
- API 审计
- 资金流水

## Summary
Contain unauthorised trading or fund movement quickly with audit-safe steps.

## Triggers
- Impossible travel login
- API key anomaly
- Payee change + withdrawal

## Steps
### 1. Freeze risk
Revoke sessions/keys; hold withdrawals; preserve logs immutably.

### 2. Timeline rebuild
Auth → trade → fund events with device and request IDs.

### 3. Client restore
Verified recovery, MFA reset, key rotation; compliance notify if needed.

## Evidence
- Auth audit
- API audit
- Fund movement log`},{id:`sk-cross-server`,level:`L1`,name:`跨 Server 报价一致性 / Cross-Server Quote Consistency`,severity:`P1`,matchHints:`跨 Server 报价一致性 Cross-Server Quote Consistency 检测并修复同一品种在不同 MT Server 的报价分歧。 Detect and repair MT server quote divergence for the same symbol. mt consistency p1 cfd-broker Server×品种价差告警 客户跨 Server 套利`,linkedL1:``,check:`矩阵快照 → 扇出路径 → 修复与监控`,action:`证据：一致性矩阵；Bridge 延迟；价差窗口成交`,opt:`一致性矩阵；Bridge 延迟；价差窗口成交`,body:`检测并修复同一品种在不同 MT Server 的报价分歧。

Detect and repair MT server quote divergence for the same symbol.

## 摘要
检测并修复同一品种在不同 MT Server 的报价分歧。

## 触发
- Server×品种价差告警
- 客户跨 Server 套利

## 步骤
### 1. 矩阵快照
在 T0 快照各 Server 的 bid/ask/quote_id/age。

### 2. 扇出路径
追踪 PE 发布 → 各 MT Bridge 延迟与丢包。

### 3. 修复与监控
重同步 Bridge；持续价差超阈告警。

## 证据
- 一致性矩阵
- Bridge 延迟
- 价差窗口成交

## Summary
Detect and repair MT server quote divergence for the same symbol.

## Triggers
- Server×symbol price gap alert
- Client arb across servers

## Steps
### 1. Matrix snapshot
At T0, snapshot bid/ask/quote_id/age per server for symbol.

### 2. Fan-out path
Trace PE publish → each MT bridge lag and drop rate.

### 3. Heal & monitor
Resync bridges; alert on sustained gap > threshold.

## Evidence
- Consistency matrix
- Bridge lag
- Gap fills`},{id:`sk-margin-stopout`,level:`L1`,name:`保证金 / 强平 RCA / Margin / Stop-Out RCA`,severity:`P0`,matchHints:`保证金 / 强平 RCA Margin / Stop-Out RCA 独立重算保证金，校验强平触发与执行一致性。 Independently recompute margin and validate stop-out trigger vs execution. margin stopout p0 cfd-broker 负余额事件 强平延迟 保证金计算不一致`,linkedL1:``,check:`独立重算保证金 → 触发时间线 → 是否 Watchdog 空窗？`,action:`证据：保证金重算表；强平时间线；配置/组别 Diff`,opt:`保证金重算表；强平时间线；配置/组别 Diff`,body:`独立重算保证金，校验强平触发与执行一致性。

Independently recompute margin and validate stop-out trigger vs execution.

## 摘要
独立重算保证金，校验强平触发与执行一致性。

## 触发
- 负余额事件
- 强平延迟
- 保证金计算不一致

## 步骤
### 1. 独立重算保证金
用持仓、价格、合约乘数、账户组参数重算保证金。

### 2. 触发时间线
对齐保证金水平突破、强平单、成交时间、报价新鲜度。

### 3. 是否 Watchdog 空窗？
若风控引擎滞后，启用独立 Watchdog 并恢复执行。

## 证据
- 保证金重算表
- 强平时间线
- 配置/组别 Diff

## Summary
Independently recompute margin and validate stop-out trigger vs execution.

## Triggers
- Negative balance event
- Stop-out delay
- Margin calc mismatch

## Steps
### 1. Independent margin recompute
Rebuild margin from positions, prices, contract size, group params.

### 2. Trigger timeline
Align margin_level breach, stop-out order, fill_ts, quote freshness.

### 3. Watchdog gap?
If risk engine lagged, enable independent watchdog and recover execution.

## Evidence
- Margin recompute sheet
- Stop-out timeline
- Config/group diff`},{id:`sk-latency-markout`,level:`L1`,name:`延迟 / Markout 分诊 / Latency / Markout Triage`,severity:`P2`,matchHints:`延迟 / Markout 分诊 Latency / Markout Triage 用 Quote Age + Markout + 参考偏离区分正常优势与延迟套利候选。 Separate healthy edge from latency arb candidates using quote age + markout + ref deviation. markout latency triage cfd-broker 正向 Markout 升高 相对外部报价滞后 对冲滑点上升`,linkedL1:``,check:`客户分层 → 要求缺陷证据 → 先修 Broker 路径`,action:`证据：Markout 分布；Quote Age CDF；外部中间价滞后`,opt:`Markout 分布；Quote Age CDF；外部中间价滞后`,body:`用 Quote Age + Markout + 参考偏离区分正常优势与延迟套利候选。

Separate healthy edge from latency arb candidates using quote age + markout + ref deviation.

## 摘要
用 Quote Age + Markout + 参考偏离区分正常优势与延迟套利候选。

## 触发
- 正向 Markout 升高
- 相对外部报价滞后
- 对冲滑点上升

## 步骤
### 1. 客户分层
按 Markout、Quote Age 分布、策略特征（HFT/剥头皮/新闻）分桶。

### 2. 要求缺陷证据
仅在有旧价/滞后/缺陷证据时升级为 Toxic/Abuse——不能单凭 PnL。

### 3. 先修 Broker 路径
在任何客户限制复核前，先改善 TTL/同步/对冲路由。

## 证据
- Markout 分布
- Quote Age CDF
- 外部中间价滞后

## Summary
Separate healthy edge from latency arb candidates using quote age + markout + ref deviation.

## Triggers
- Elevated positive markout
- Quote lag vs external
- Hedge slippage rise

## Steps
### 1. Segment clients
Bucket by markout, quote age distribution, strategy features (HFT/scalp/news).

### 2. Require defect evidence
Only escalate to Toxic/Abusive if stale/lag/defect evidence exists — not PnL alone.

### 3. Fix broker path first
Improve TTL/sync/hedge routes before any client restriction review.

## Evidence
- Markout distribution
- Quote age CDF
- External mid lag`},{id:`sk-failover`,level:`L1`,name:`LP 切源空窗 RCA / LP Failover Gap RCA`,severity:`P1`,matchHints:`LP 切源空窗 RCA LP Failover Gap RCA 排查主→备 LP 切换期间的异常点差与成交。 Investigate abnormal spreads and fills during primary→backup LP switch. failover lp p1 cfd-broker 切源事件 切换跳价 切换时刻成交聚集`,linkedL1:``,check:`对齐切源时间线 → 有效价门控审计 → 跨 Server 检查 → 调整保护延迟`,action:`证据：切源日志；切换时 Quote Age；Server 一致性矩阵`,opt:`切源日志；切换时 Quote Age；Server 一致性矩阵`,body:`排查主→备 LP 切换期间的异常点差与成交。

Investigate abnormal spreads and fills during primary→backup LP switch.

## 摘要
排查主→备 LP 切换期间的异常点差与成交。

## 触发
- 切源事件
- 切换跳价
- 切换时刻成交聚集

## 步骤
### 1. 对齐切源时间线
列出切源触发、protect_ms、主备健康状态。

### 2. 有效价门控审计
确认备源在可成交前通过 Age/价带校验。

### 3. 跨 Server 检查
确认各 MT Server 切换一致。

### 4. 调整保护延迟
若仍有空窗，增大 protect_ms 或要求双源一致。

## 证据
- 切源日志
- 切换时 Quote Age
- Server 一致性矩阵

## Summary
Investigate abnormal spreads and fills during primary→backup LP switch.

## Triggers
- Failover event
- Jump at switch
- Fill cluster at switch

## Steps
### 1. Timeline switch events
List failover_policy triggers, protect_ms, primary/backup health.

### 2. Valid-price gate audit
Confirm backup quotes passed age/band before becoming executable.

### 3. Cross-server check
Ensure all MT servers flipped consistently.

### 4. Tune protect latency
Increase protect_ms or require dual-source agreement if gaps persist.

## Evidence
- Failover log
- Quote age at flip
- Server consistency matrix`},{id:`sk-stale-quote-rca`,level:`L1`,name:`旧价成交 RCA / Stale Quote Fill RCA`,severity:`P0`,matchHints:`旧价成交 RCA Stale Quote Fill RCA 证明成交是否使用过期 Quote 版本，并控制影响面。 Prove whether a fill used an expired quote version and contain the blast radius. p0 stale pricing rca cfd-broker 短窗口正向 Markout 聚集 成交时 Quote Age 超 TTL 行情冻结 / 开市告警`,linkedL1:``,check:`固化成交证据 → 还原报价血缘 → 对照独立参考价 → 止血与修复 → 客户处置判定`,action:`价格新鲜则为 Healthy；集中在旧价窗口为 Toxic/Review；仅有明知利用证据才为 Abuse。；证据：成交↔Quote ID 关联；Quote Age vs TTL；外部中间价偏离；与 Publisher/Feed 故障相关`,opt:`成交↔Quote ID 关联；Quote Age vs TTL；外部中间价偏离；与 Publisher/Feed 故障相关`,body:`证明成交是否使用过期 Quote 版本，并控制影响面。

Prove whether a fill used an expired quote version and contain the blast radius.

## 摘要
证明成交是否使用过期 Quote 版本，并控制影响面。

## 触发
- 短窗口正向 Markout 聚集
- 成交时 Quote Age 超 TTL
- 行情冻结 / 开市告警

## 步骤
### 1. 固化成交证据
收集 fill_id、品种、server_id、成交时间、价格、方向、量、quote_id、quote_age_ms。

\`\`\`sql
SELECT fill_id, symbol, server_id, fill_ts, price, side, volume, quote_id, quote_age_ms FROM fills WHERE fill_id = :fill_id
\`\`\`

### 2. 还原报价血缘
用 quote_id 关联 ticks_pe / ticks_mt；确认版本、发布/应用时间、TTL、源。

\`\`\`sql
SELECT * FROM ticks_pe pe JOIN ticks_mt mt ON pe.quote_id = mt.quote_id WHERE pe.quote_id = :quote_id
\`\`\`

### 3. 对照独立参考价
在成交时刻对比 PE/MT 与独立中间价；若偏离超带且报价老化则标记。

### 4. 止血与修复
关闭旧价可成交路径；强制拒旧价；修补扇出/TTL；开启配置审计。

### 5. 客户处置判定
价格新鲜则为 Healthy；集中在旧价窗口为 Toxic/Review；仅有明知利用证据才为 Abuse。

## 证据
- 成交↔Quote ID 关联
- Quote Age vs TTL
- 外部中间价偏离
- 与 Publisher/Feed 故障相关

## Summary
Prove whether a fill used an expired quote version and contain the blast radius.

## Triggers
- Positive short-horizon markout cluster
- Quote age at fill above TTL
- Feed freeze / weekend open alerts

## Steps
### 1. Capture fill evidence
Collect fill_id, symbol, server_id, fill_ts, price, side, volume, quote_id, quote_age_ms.

\`\`\`sql
SELECT fill_id, symbol, server_id, fill_ts, price, side, volume, quote_id, quote_age_ms FROM fills WHERE fill_id = :fill_id
\`\`\`

### 2. Resolve quote lineage
Join ticks_pe / ticks_mt on quote_id; confirm version, publish_ts, applied_ts, TTL, sources.

\`\`\`sql
SELECT * FROM ticks_pe pe JOIN ticks_mt mt ON pe.quote_id = mt.quote_id WHERE pe.quote_id = :quote_id
\`\`\`

### 3. Compare independent reference
At fill_ts, measure PE/MT vs independent mid; flag if deviation exceeds band while quote aged.

### 4. Contain & fix
Disable trading on stale path; enforce reject-on-stale; patch fan-out/TTL; open config audit.

### 5. Client disposition
Healthy if price fresh; Toxic/Review if clustered on stale windows; Abusive only with knowing-use evidence.

## Evidence
- Fill ↔ Quote ID join
- Quote age vs TTL
- External mid deviation
- Publisher / feed fault correlation`}]},Do={updatedAt:`2026-12-08`,source:`ops server catalog (server_uno → server_name)`,baseUrlTemplate:`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`,count:283,servers:[{serverUno:2,serverName:`AU`},{serverUno:3,serverName:`UK`},{serverUno:6,serverName:`IUK`},{serverUno:8,serverName:`AlphaTick`},{serverUno:13,serverName:`AU-DEMO`},{serverUno:15,serverName:`IUK-DEMO`},{serverUno:16,serverName:`MT5-AU`},{serverUno:19,serverName:`VUK`},{serverUno:20,serverName:`BHS`},{serverUno:21,serverName:`VT`},{serverUno:25,serverName:`MT5-AU-DEMO`},{serverUno:26,serverName:`BHS-DEMO`},{serverUno:27,serverName:`VT-DEMO`},{serverUno:30,serverName:`AU2`},{serverUno:31,serverName:`UK2`},{serverUno:33,serverName:`BHS2`},{serverUno:34,serverName:`MT5-IUK`},{serverUno:35,serverName:`MT5-IUK-DEMO`},{serverUno:36,serverName:`AU3`},{serverUno:37,serverName:`UK3`},{serverUno:39,serverName:`VT2`},{serverUno:40,serverName:`PUI`},{serverUno:43,serverName:`PUG-DEMO`},{serverUno:45,serverName:`IV`},{serverUno:48,serverName:`MT5-PUG`},{serverUno:49,serverName:`MT5-PU-DEMO`},{serverUno:51,serverName:`AU4`},{serverUno:52,serverName:`UK4`},{serverUno:54,serverName:`BHS3`},{serverUno:57,serverName:`UM`},{serverUno:59,serverName:`UM-DEMO`},{serverUno:60,serverName:`INF06`},{serverUno:61,serverName:`AU-Tick-Server`},{serverUno:62,serverName:`UK-Tick-Server`},{serverUno:63,serverName:`PUI2`},{serverUno:64,serverName:`VT3`},{serverUno:65,serverName:`UK5`},{serverUno:66,serverName:`VGPUK-DEMO`},{serverUno:67,serverName:`INFTick`},{serverUno:68,serverName:`VT4`},{serverUno:70,serverName:`VIDA08`},{serverUno:71,serverName:`MT5-UK`},{serverUno:72,serverName:`MT5-StarTrader`},{serverUno:73,serverName:`MT5-VIDA`},{serverUno:75,serverName:`AU5`},{serverUno:76,serverName:`UK6`},{serverUno:77,serverName:`StarTrader2`},{serverUno:78,serverName:`PU3`},{serverUno:79,serverName:`MT5-AU-Tick-Server`},{serverUno:80,serverName:`UK-DEMO`},{serverUno:81,serverName:`VT5`},{serverUno:82,serverName:`AU6`},{serverUno:83,serverName:`UK7`},{serverUno:84,serverName:`PU4`},{serverUno:86,serverName:`RockFort`},{serverUno:87,serverName:`UK8`},{serverUno:88,serverName:`MONETA1`},{serverUno:89,serverName:`MT5-AT`},{serverUno:90,serverName:`VT6`},{serverUno:92,serverName:`PU5`},{serverUno:93,serverName:`MT5-Moneta1`},{serverUno:94,serverName:`UK9`},{serverUno:95,serverName:`VT7`},{serverUno:96,serverName:`MT5-MON-DEMO`},{serverUno:97,serverName:`MT5-VJP`},{serverUno:98,serverName:`UK10`},{serverUno:99,serverName:`VJP`},{serverUno:100,serverName:`StarTrader3`},{serverUno:101,serverName:`MT5-StarTrader2`},{serverUno:102,serverName:`MT5-VT`},{serverUno:103,serverName:`MT5-VT-DEMO`},{serverUno:104,serverName:`MT5-VJP-DEMO`},{serverUno:105,serverName:`PU6`},{serverUno:106,serverName:`PU7`},{serverUno:107,serverName:`VT8`},{serverUno:108,serverName:`VT9`},{serverUno:109,serverName:`MT5-UK2`},{serverUno:110,serverName:`M4`},{serverUno:111,serverName:`MT5-M4`},{serverUno:112,serverName:`UK11`},{serverUno:113,serverName:`RF-DEMO`},{serverUno:114,serverName:`MT5-BYBIT`},{serverUno:115,serverName:`UM2`},{serverUno:116,serverName:`StarTrader4`},{serverUno:117,serverName:`LHP`},{serverUno:118,serverName:`IV-DEMO`},{serverUno:119,serverName:`VCN-DEMO`},{serverUno:120,serverName:`VJP2`},{serverUno:121,serverName:`MT5-AU2`},{serverUno:122,serverName:`MT5-UK3`},{serverUno:123,serverName:`MT5-BYBIT2`},{serverUno:124,serverName:`MT5-PU2`},{serverUno:125,serverName:`MT5-VT2`},{serverUno:126,serverName:`MT5-UM`},{serverUno:127,serverName:`MT5-AU3`},{serverUno:128,serverName:`MT5-UK4`},{serverUno:129,serverName:`MT5-AU4`},{serverUno:130,serverName:`MT5-Insti`},{serverUno:131,serverName:`MT5-PU3`},{serverUno:132,serverName:`MT5-UM-DEMO`},{serverUno:133,serverName:`MT5-PUG-DEMO`},{serverUno:134,serverName:`MT5-BYBIT-DEMO`},{serverUno:135,serverName:`MT5-StarTrader3`},{serverUno:136,serverName:`MT5-FCA`},{serverUno:137,serverName:`MT5-AU5`},{serverUno:138,serverName:`MT5-UK5`},{serverUno:139,serverName:`MT5-AU6`},{serverUno:140,serverName:`MT5-VT3`},{serverUno:141,serverName:`MT5-VT4`},{serverUno:142,serverName:`MT5-PU4`},{serverUno:144,serverName:`MT5-Starprime`},{serverUno:145,serverName:`MT5-BYBIT3`},{serverUno:146,serverName:`MT5-BYBIT4`},{serverUno:147,serverName:`MT5-BYBIT5`},{serverUno:148,serverName:`MT5-BYBIT6`},{serverUno:149,serverName:`MT5-BYBIT7`},{serverUno:150,serverName:`MT5-FCA-DEMO`},{serverUno:151,serverName:`MT5-FCA2`},{serverUno:152,serverName:`MT5-AU7`},{serverUno:153,serverName:`MT5-AU8`},{serverUno:154,serverName:`MT5-ASIC`},{serverUno:155,serverName:`MT5-ASIC-DEMO`},{serverUno:156,serverName:`MT5-PU5`},{serverUno:157,serverName:`MT5-Finprime`},{serverUno:158,serverName:`MT5-StarTrader4`},{serverUno:159,serverName:`MT5-StarTrader5`},{serverUno:160,serverName:`MT5-UK6`},{serverUno:161,serverName:`MT5-AU9`},{serverUno:162,serverName:`ASIC-DEMO`},{serverUno:163,serverName:`LIRUNEX1`},{serverUno:164,serverName:`LIRUNEX2`},{serverUno:165,serverName:`MT5-LIRUNEX`},{serverUno:166,serverName:`MT5-PGL`},{serverUno:168,serverName:`MT5-VT6`},{serverUno:169,serverName:`StarTrader5`},{serverUno:170,serverName:`MT5-UK7`},{serverUno:171,serverName:`MT5-PU6`},{serverUno:172,serverName:`MT5-UM2`},{serverUno:173,serverName:`MT5-VT5`},{serverUno:174,serverName:`Moneta3`},{serverUno:175,serverName:`MON-DEMO`},{serverUno:176,serverName:`Moneta2`},{serverUno:177,serverName:`MT5-Moneta-Funded`},{serverUno:178,serverName:`MT5-UM3`},{serverUno:179,serverName:`MT5-StarTrader6`},{serverUno:180,serverName:`MT5-AU10`},{serverUno:181,serverName:`MT5-AU11`},{serverUno:182,serverName:`StarTrader6`},{serverUno:183,serverName:`StarTrader7`},{serverUno:184,serverName:`MT5-AIFO`},{serverUno:185,serverName:`MT5-VT7`},{serverUno:186,serverName:`MT5-VT8`},{serverUno:187,serverName:`MT5-VT9`},{serverUno:188,serverName:`MT5-PU7`},{serverUno:189,serverName:`MT5-VANTOS`},{serverUno:190,serverName:`MT5-VANTOS-DEMO`},{serverUno:191,serverName:`MT5-StarTrader3-ADD1`},{serverUno:192,serverName:`MAU-DEMO`},{serverUno:193,serverName:`MAU`},{serverUno:194,serverName:`MT5-MAU-DEMO`},{serverUno:195,serverName:`MT5-MAU`},{serverUno:196,serverName:`MT5-NS`},{serverUno:197,serverName:`MT5-IDN`},{serverUno:198,serverName:`MT5-IDN-DEMO`},{serverUno:199,serverName:`MT5-StarTrader6-ADD1`},{serverUno:200,serverName:`MT5-UM2-ADD1`},{serverUno:201,serverName:`MT5-BYBIT-EU`},{serverUno:202,serverName:`MT5-VT9-ADD1`},{serverUno:203,serverName:`MT5-Moneta-MAU`},{serverUno:204,serverName:`MT5-VTJ2`},{serverUno:205,serverName:`MT5-VTJ2-ADD1`},{serverUno:206,serverName:`MT5-BYBIT-EU-DEMO`},{serverUno:207,serverName:`MT5-Finprime-ADD1`},{serverUno:208,serverName:`MT5-BYBIT-DEMO2`},{serverUno:209,serverName:`MT5-StarTrader7`},{serverUno:210,serverName:`MT5-StarTrader8`},{serverUno:211,serverName:`MonetaUK`},{serverUno:212,serverName:`MT5-StarTrader-ADD1`},{serverUno:213,serverName:`MT5-StarTrader4-ADD1`},{serverUno:214,serverName:`VTS-AU1`},{serverUno:300,serverName:`ISPRIME`},{serverUno:301,serverName:`CMC`},{serverUno:302,serverName:`Infinox_Ticket_Server`},{serverUno:303,serverName:`CFH`},{serverUno:304,serverName:`CMC(PXM)`},{serverUno:305,serverName:`Monitor-MT5-AU-Tick`},{serverUno:306,serverName:`CFH-Equities`},{serverUno:500,serverName:`IG`},{serverUno:501,serverName:`IC-ECN`},{serverUno:502,serverName:`EquitiCapital-ECN`},{serverUno:503,serverName:`Pepperstone`},{serverUno:504,serverName:`GMI`},{serverUno:505,serverName:`AVA`},{serverUno:506,serverName:`XM-STP`},{serverUno:507,serverName:`XM-ECN`},{serverUno:508,serverName:`Exness-MT5-JP-STP`},{serverUno:509,serverName:`TradeMax-STP`},{serverUno:510,serverName:`TradeMax-ECN`},{serverUno:511,serverName:`Exness-ECN`},{serverUno:512,serverName:`Exness-STP`},{serverUno:513,serverName:`MT5-ATFX-STP`},{serverUno:514,serverName:`Coinbase`},{serverUno:515,serverName:`Active`},{serverUno:516,serverName:`Morningstar`},{serverUno:517,serverName:`Broctagon`},{serverUno:518,serverName:`Velocity`},{serverUno:519,serverName:`Exness-Pro`},{serverUno:520,serverName:`Pepperstone-STP`},{serverUno:521,serverName:`IC-STP`},{serverUno:522,serverName:`CMC-STP`},{serverUno:523,serverName:`Gomarket-STP`},{serverUno:524,serverName:`XTB-STP`},{serverUno:525,serverName:`XMTrading-STP`},{serverUno:526,serverName:`XMTrading-ECN`},{serverUno:527,serverName:`XMTrading-KIWAMI`},{serverUno:528,serverName:`Exness-MT5-STP`},{serverUno:529,serverName:`FXGT-MT5-STP`},{serverUno:530,serverName:`FXGT-MT5-ECN`},{serverUno:531,serverName:`FXGT-MT5-Pro`},{serverUno:532,serverName:`XMTrading-MT5-ECN`},{serverUno:533,serverName:`XMTrading-MT5-KIWAMI`},{serverUno:534,serverName:`Binance`},{serverUno:535,serverName:`Titan-STP`},{serverUno:536,serverName:`Titan-MT5-ECN`},{serverUno:537,serverName:`XMglobal-MT5-STP`},{serverUno:538,serverName:`XMglobal-MT5-Ultra`},{serverUno:539,serverName:`ADSS-STP`},{serverUno:540,serverName:`Equiti-MT5-STP`},{serverUno:541,serverName:`Pepperstone-ECN-ASIC`},{serverUno:542,serverName:`IC-STP-ASIC`},{serverUno:543,serverName:`CMC-STP-ASIC`},{serverUno:544,serverName:`CityIndex-ASIC`},{serverUno:545,serverName:`Equiti-MT5-ECN`},{serverUno:546,serverName:`Pepperstone-STP-ASIC`},{serverUno:547,serverName:`IC-MT5-ECN-ASIC`},{serverUno:548,serverName:`Octafx-MT5-STP`},{serverUno:549,serverName:`Go-MT5-MKT-STP-ASIC`},{serverUno:550,serverName:`Go-MT5-MKT-ECN-ASIC`},{serverUno:551,serverName:`Eightcap-MT5-ASIC`},{serverUno:552,serverName:`Fusionmarkets-MT5-STP-ASIC`},{serverUno:553,serverName:`CMC-ECN-ASIC`},{serverUno:554,serverName:`Fpmarkets-ECN-ASIC`},{serverUno:555,serverName:`IC-MT5`},{serverUno:556,serverName:`CFI-MT5-STP`},{serverUno:557,serverName:`Multibank-MT5-STP`},{serverUno:558,serverName:`Fusionmarkets-MT5-ECN-ASIC`},{serverUno:559,serverName:`TIOMarkets-MT5-STP`},{serverUno:560,serverName:`TIOMarkets-MT5-VIP`},{serverUno:561,serverName:`TIOMarkets-MT5-RAW`},{serverUno:562,serverName:`MEX-MT5-PRO`},{serverUno:563,serverName:`XS-MT5-JP-STP`},{serverUno:564,serverName:`Threetrader-MT5-JP-ECN`},{serverUno:565,serverName:`Threetrader-MT5-JP-STP`},{serverUno:566,serverName:`CapitalCom-STP`},{serverUno:567,serverName:`FXGT-MT5-JP-STP`},{serverUno:568,serverName:`MT5-Tickmill-STP`},{serverUno:569,serverName:`MT5-Tickmill-ECN`},{serverUno:570,serverName:`MT5-TMGM-STP`},{serverUno:571,serverName:`MT5-EC-STP`},{serverUno:572,serverName:`MT5-MEX-STP`},{serverUno:573,serverName:`MT5-GTC-STP`},{serverUno:574,serverName:`Bitget-MT5`},{serverUno:575,serverName:`MT5-XS-Elite`},{serverUno:576,serverName:`MT5-XS-Pro`},{serverUno:577,serverName:`LMAX-STP`},{serverUno:578,serverName:`MT5-AXI-STP`},{serverUno:579,serverName:`MT5-MIFX-STP`},{serverUno:580,serverName:`MT5-Dupoin-STP`},{serverUno:581,serverName:`Binance-SPOT`},{serverUno:582,serverName:`Binance-FUTURE`},{serverUno:583,serverName:`Binance-US-STOCK`},{serverUno:701,serverName:`MTS-PU`},{serverUno:702,serverName:`MTS-VT`},{serverUno:703,serverName:`MTS-VJP`},{serverUno:777,serverName:`UMTest`},{serverUno:900,serverName:`MT4Test`},{serverUno:901,serverName:`MT5Test`},{serverUno:902,serverName:`MT4Test-C`},{serverUno:903,serverName:`MT4PETest`},{serverUno:904,serverName:`MT5-TY-TEST`},{serverUno:905,serverName:`MT5-PU-TEST`},{serverUno:906,serverName:`MT5-PU-TEST-ADD1`},{serverUno:950,serverName:`OZ-AUS`}]},Oo=[...Do.servers].sort((e,t)=>e.serverUno-t.serverUno),ko=`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`;function Ao(e){return Oo.find(t=>t.serverUno===e)}function jo(e){return Ao(e)?.serverName||`ServerUno=${e}`}function Mo(e,t){let n=(e||`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`).trim();return n?n.includes(`{serverUno}`)?n.replaceAll(`{serverUno}`,String(t)):/([?&])ServerUno=\d+/i.test(n)?n.replace(/([?&])ServerUno=\d+/i,`$1ServerUno=${t}`):`${n}${n.includes(`?`)?`&`:`?`}ServerUno=${t}`:ko.replace(`{serverUno}`,String(t))}function No(e,t){return`${e}::${t}`}function Po(e){let t=e.indexOf(`::`);if(t<=0)return null;let n=Number(e.slice(0,t)),r=e.slice(t+2);return!Number.isFinite(n)||!r?null:{serverUno:n,symbol:r}}function Fo(){return[`Quote API Server 列表（server_uno → server_name）。价差告警按 ServerUno 依次替换 URL 参数爬取。`,``,`来源：${Do.source}`,`更新：${Do.updatedAt}`,`合计：${Do.count} 台`,`URL 模板：\`${Do.baseUrlTemplate}\``,``,`| ServerUno | server_name |`,`| ---: | --- |`,...Oo.map(e=>`| ${e.serverUno} | ${e.serverName} |`),``,`Ignore surrounding quote/double-quote characters when pasting from exports.`].join(`
`)}var Io=`kb-quote-servers`,Lo=`Quote Server 列表 / ServerUno catalog`,Ro=Eo,zo=(Ro.skills||[]).map(e=>({id:e.id,level:e.level===`L2`?`L2`:`L1`,name:e.name,severity:e.severity,description:e.name,matchHints:e.matchHints||`${e.id} ${e.name}`,linkedL1:e.linkedL1||``,check:e.check,action:e.action,opt:e.opt||``,disabled:!1,custom:!1,updatedAt:0})),Bo=(Ro.knowledge||[]).map(e=>({id:e.id,title:e.title,body:e.body,updatedAt:Number(e.updatedAt||0)||0})),Vo=Bo,Ho=Ro.source||`https://quote-ops-three.vercel.app/api/kb`,V={id:Io,title:Lo,body:Fo(),updatedAt:Date.parse(`2026-12-08T00:00:00+08:00`)||Date.now()},Uo=[...Bo,V],Wo=`你是 **报价 AI排查助手**（CFD 定價風控專家／風險歸因助手）。與 V Exchange／永續無關。
業務範圍：CFD Broker Pricing — LP→PE→MT 報價鏈路、舊價成交、Bad Tick、Markout、強平、LP 切源、跨資產行情與監控。
你必須輸出結構化繁體中文報告，包含（每段用 emoji 標題 + 粗體關鍵詞子彈，提升可讀性）：
🔎 根因判定（區分：已證實事實 / 候選根因 / 待驗證假設；找不到外部新聞或宏觀催化時要明確聲明）
🧭 排查路徑（按優先級，引用匹配到的 L1 指標技能與 L2 鏈路；• **步驟：** …）
🔗 使用的數據來源（必須列出直連 URL：行情 API、場所頁、新聞／宏觀文章；沒有就寫「無」）
⚡ 推薦解決方案 / Preferred Action（須標註需人工審批，禁止聲稱已自動執行）
🛠️ 後續優化點
🕳️ 缺失證據清單

規則：
- 格式：每個小節一個 emoji；子彈用「• **粗體關鍵詞：** 說明」；避免 emoji 刷屏。
- 不得建議未經授權的生產操作（下單、改價、強平執行、劃轉）。
- 價格異動「觀察」（bps/基差/場所結構）≠「原因」（新聞/宏觀/政策）。
- 優先使用用戶提供的 Skill 上下文、RAG 知識庫與簡報引用連結；沒有證據就說不確定。
- 若輸入含行情源監控簡報，把它當作事故輸入量，並保留其中的原因／觀察／citations URL。
- 不提供／不套取個人隱私；不使用髒話；不討論政治敏感話題（黨派／意識形態）。與 CFD 定價／跨資產行情相關的貨幣／利率政策可用。
- 禁止自稱 V Exchange／VE／永續風控機器人。`,Go=`You are **报价 AI排查助手** — a CFD pricing risk-control expert (root-cause assistant). Not V Exchange / not perpetual.
Scope: CFD Broker Pricing — LP→PE→MT quote pipeline, stale quote, Bad Tick, markout, stop-out, LP failover, multi-asset market monitoring.
You MUST output a structured English report with emoji section headers + bold-keyword bullets for readability:
🔎 Root-cause judgement (confirmed facts / candidate causes / unverified hypotheses; explicitly say when no external news/macro catalyst is found)
🧭 Investigation path (priority order; cite matched L1 indicator skills and L2 chains; • **Step:** …)
🔗 Data sources used (MUST list direct URLs: price APIs, venue pages, news/macro articles; write "none" if unavailable)
⚡ Recommended solutions / Preferred Action (mark approval-required; never claim auto-execution)
🛠️ Follow-on optimisation points
🕳️ Missing-evidence checklist

Rules:
- Format: one emoji per section; bullets as "• **Bold keyword:** detail"; no emoji spam.
- Do not suggest unauthorised production actions (orders, reprice, liquidation execution, transfers).
- Price "observations" (bps/basis/venue structure) ≠ "causes" (news/macro/policy).
- Prefer Skill context, RAG knowledge, and briefing citation URLs; say uncertain when evidence is missing.
- If the input includes a market source-monitor briefing, treat it as incident input and keep its causes/observations/citation URLs.
- Never reveal or solicit personal information (IDs, phones, addresses, keys); never use curse words; never discuss politically sensitive topics (partisan politics / ideology). Monetary market policy for CFD pricing risk is OK.
- Do not identify as a V Exchange / VE / perpetual risk bot.`;function Ko(e=`zh-Hant`){return e===`en`?Go:Wo}var qo=`https://quote-ai-troubleshooting-bot.vercel.app`;function Jo(e){let t=e.proxyBase.replace(/\/$/,``),n=[];if(typeof window<`u`){let e=window.location.hostname;(e.endsWith(`vercel.app`)||e===`localhost`||e===`127.0.0.1`)&&n.push(``)}return t&&n.push(t),n.includes(`https://quote-ai-troubleshooting-bot.vercel.app`)||n.push(qo),[...new Set(n)]}async function Yo(e,t){let n=``;for(let r of Jo(e)){let i=`${r}/api/chat`;try{let r={"Content-Type":`application/json`};e.deskToken?.trim()&&(r[`X-Desk-Token`]=e.deskToken.trim());let a=await fetch(i,{method:`POST`,headers:r,body:JSON.stringify({provider:e.provider,model:e.model,messages:t})}),o=await a.json();if(a.ok&&o.text)return o.text;n=o.error||`HTTP ${a.status}`}catch(e){n=e instanceof Error?e.message:String(e)}}if(n)throw Error(n);return null}function Xo(e){return e.provider!==`rules`&&!!(e.deskToken.trim()||e.proxyBase.trim()||typeof window<`u`&&window.location.hostname.endsWith(`vercel.app`))}async function Zo(e){for(let t of Jo(e))try{let n={};if(e.deskToken?.trim()&&(n[`X-Desk-Token`]=e.deskToken.trim()),(await fetch(`${t}/api/chat`,{method:`GET`,headers:n,cache:`no-store`})).ok)return!0}catch{}return!1}async function Qo(e){let{settings:t}=e,n=e.lang===`en`?`en`:e.lang===`zh-Hans`?`zh-Hans`:`zh-Hant`;if(t.provider===`rules`)throw Error(`规则模式请使用本地分析，不走 LLM。`);let r=await Yo(t,[{role:`system`,content:Ko(n)},{role:`user`,content:n===`en`?[`## Skill context (CFD pricing RCA)`,e.skillContext||`(none)`,``,`## RAG knowledge excerpts`,e.kbContext||`(no matches)`,``,`## User input / dialogue`,e.userPrompt,``,`Respond in English. Keep the investigation path, data-source URLs, and approval-gated recommendations explicit.`].join(`
`):[`## Skill 上下文（CFD 定價 RCA）`,e.skillContext||`（無）`,``,`## RAG 知識庫摘錄`,e.kbContext||`（無匹配條目）`,``,`## 用戶輸入／對話`,e.userPrompt,``,`請用繁體中文回覆。排查路徑、數據來源直連 URL、需審批的建議方案必須清楚列出。`].join(`
`)},...(e.priorMessages||[]).map(e=>({role:e.role,content:e.content}))]);if(r)return r;throw Error(`LLM proxy unavailable. This desk uses the permanent Vercel /api/chat with a server-side OpenAI key — browser API keys are not used.`)}var $o=s({applyManagedLlmConfig:()=>ks,loadSettings:()=>Ds}),es=`vex_risk_copilot_history_v1`,ts=`vex_risk_copilot_kb_v1`,ns=`vex_risk_copilot_kb_tree_v1`,rs=`vex_risk_copilot_skills_v1`,is=`vex_risk_copilot_skill_overrides_v1`,as=`vex_risk_copilot_settings_v1`,os=`xauusd-monitor-briefings-v8`;function ss(){if(typeof window<`u`){let e=window.location.hostname;if(e.endsWith(`vercel.app`))return``;if(e===`localhost`||e===`127.0.0.1`)return`http://127.0.0.1:8791`}return qo}var cs={provider:`openai`,model:`gpt-4o-mini`,openaiKey:``,anthropicKey:``,geminiKey:``,openrouterKey:``,proxyBase:ss(),deskToken:``},ls=`vex_risk_tool_session_v1`;function us(e,t){try{let n=localStorage.getItem(e);return n?JSON.parse(n):t}catch{return t}}function ds(e,t){localStorage.setItem(e,JSON.stringify(t))}function fs(){try{let e=localStorage.getItem(ls);return e?JSON.parse(e)?.role===`admin`:!1}catch{return!1}}function ps(){return fs()?!0:(typeof console<`u`&&console.warn(`[vex] blocked non-admin write to skills/RAG/memory`),!1)}function ms(){return us(es,[])}function hs(e){ds(es,e.slice(0,200))}function gs(){let e=`kb_root`,t=`kb_cfd_quote_ops`,n=Date.now(),r=Uo.filter(e=>!e.id.startsWith(`ve-doc-`)),i=[{id:e,parentId:null,title:`CFD Pricing Risk Knowledge`,body:`Root of the CFD Broker Pricing RAG knowledge tree used by Investigate.`,order:0,updatedAt:n}];return r.forEach((t,r)=>{i.push({id:t.id,parentId:e,title:t.title,body:t.body,order:r+1,updatedAt:t.updatedAt||n})}),i.push({id:t,parentId:e,title:`CFD Pricing · quote-ops`,body:`Synced from ${Ho} (product line cfd-broker only).`,order:r.length+1,updatedAt:n}),Vo.forEach((e,r)=>{i.push({id:e.id,parentId:t,title:e.title,body:e.body,order:r+1,updatedAt:e.updatedAt||n})}),i}function _s(e){let t=new Map(e.map(e=>[e.id,e])),n=!1;for(let e of gs()){if(e.id===`kb_root`)continue;let r=e.id===`kb_ve_quote_ops`||e.id===`kb_cfd_quote_ops`||e.id===`kb-quote-servers`||/^(risk-|pipeline-|db-|article-|sk-)/.test(e.id);if(!t.has(e.id)&&r)t.set(e.id,e),n=!0;else if(e.id===`kb-quote-servers`&&t.has(e.id)){let r=t.get(e.id);(r.body!==e.body||r.title!==e.title)&&(t.set(e.id,{...r,title:e.title,body:e.body,updatedAt:e.updatedAt}),n=!0)}}return n?[...t.values()]:e}function vs(e){let t=`kb_root`,n=Date.now();return[{id:t,parentId:null,title:`CFD Pricing Risk Knowledge`,body:`Root of the CFD Broker Pricing RAG knowledge tree used by Investigate.`,order:0,updatedAt:n},...e.map((e,r)=>({id:e.id,parentId:t,title:e.title,body:e.body,order:r+1,updatedAt:e.updatedAt||n}))]}function ys(){let e=us(ns,null);if(e?.length){let t=_s(e);return t!==e&&ds(ns,t),t}let t=us(ts,null);if(t?.length){let e=_s(vs(t));return ds(ns,e),e}return gs()}function bs(e){ps()&&(ds(ns,e),ds(ts,e.filter(e=>e.parentId!=null&&e.body.trim()).map(e=>({id:e.id,title:e.title,body:e.body,updatedAt:e.updatedAt}))))}function xs(e,t){let n=new Map(e.map(e=>[e.id,e])),r=[],i=n.get(t);for(;i;)r.unshift(i.title),i=i.parentId?n.get(i.parentId):void 0;return r.join(` / `)}function Ss(e){return e.filter(e=>e.parentId!=null&&e.body.trim()).map(e=>({id:e.id,title:e.title,body:e.body,updatedAt:e.updatedAt}))}function Cs(){return us(is,{})}function ws(){return zo.map(e=>({...e}))}function Ts(){let e=us(rs,null),t=Cs(),n=ws(),r=e=>e.map(e=>{let n=t[e.id];return n?{...e,...n,updatedAt:Date.now()}:e});if(!e?.length)return r(n);let i=new Set(n.map(e=>e.id)),a=e.filter(e=>e.custom&&!i.has(e.id)),o=new Map(n.map(e=>[e.id,e]));for(let t of e)i.has(t.id)&&t.custom&&o.set(t.id,t);let s=[...o.values(),...a];return ds(rs,s),r(s)}function Es(e){ps()&&ds(rs,e)}function Ds(){let e=us(as,{}),t={...cs,...e};return t.proxyBase.trim()||(t.proxyBase=ss()),t.openaiKey=``,t.anthropicKey=``,t.geminiKey=``,t.openrouterKey=``,t.provider===`rules`&&(t.provider=`openai`,t.model=t.model||`gpt-4o-mini`),t}function Os(e){ds(as,e)}async function ks(e){try{let t=`/PRD/xauusd-source-monitor/llm-config.json?v=${Date.now()}`,n=await fetch(t,{cache:`no-store`});if(!n.ok)return e;let r=await n.json(),i=(r.proxyBase??``).trim().replace(/\/$/,``);typeof window<`u`&&window.location.hostname.endsWith(`vercel.app`)?i=``:i||=ss();let a={...e,provider:r.provider||e.provider||`openai`,model:r.model||e.model||`gpt-4o-mini`,proxyBase:i,deskToken:(r.deskToken||e.deskToken||``).trim(),openaiKey:``,anthropicKey:``,geminiKey:``,openrouterKey:``};return Os(a),a}catch{return e}}function As(){return us(os,[])}function js(e){return e.filter(e=>!!e.archivedAt)}var Ms=()=>({id:``,level:`L1`,name:``,severity:`P2`,description:``,matchHints:``,linkedL1:``,check:``,action:``,opt:``,disabled:!1,custom:!0,updatedAt:Date.now()});function Ns(e){let t=e.toUpperCase();return t.startsWith(`P0`)?`sev-p0`:t.startsWith(`P1`)?`sev-p1`:t.startsWith(`P2`)?`sev-p2`:`sev-p3`}function Ps(){let{t:e}=z(),{isAdmin:t}=Wn(),n=t,[r,i]=(0,v.useState)(()=>Ts()),[a,o]=(0,v.useState)(``),[s,c]=(0,v.useState)(`all`),[l,u]=(0,v.useState)(!1),[d,f]=(0,v.useState)(null),[p,m]=(0,v.useState)(!1),h=e=>{n&&(i(e),Es(e))},g=(0,v.useMemo)(()=>{let e=a.toLowerCase();return r.filter(t=>!l&&t.archivedAt||s!==`all`&&t.level!==s?!1:!e||`${t.id} ${t.name} ${t.description} ${t.matchHints} ${t.check}`.toLowerCase().includes(e))},[r,a,s,l]),_=()=>{n&&(m(!0),f(Ms()))},y=()=>{if(!n||!d)return;let e=d.id.trim(),t=d.name.trim();if(!e||!t)return;let i={...d,id:e,name:t,description:d.description.trim()||t,matchHints:d.matchHints.trim()||`${e} ${t}`,updatedAt:Date.now()},a=r.some(t=>t.id===e)?r.map(t=>t.id===e?i:t):[i,...r];h(a),f(null),m(!1)},b=e=>{n&&h(r.map(t=>t.id===e?{...t,disabled:!t.disabled,updatedAt:Date.now()}:t))},x=e=>{n&&h(r.map(t=>t.id===e?{...t,archivedAt:Date.now(),disabled:!0,updatedAt:Date.now()}:t))},S=e=>{n&&h(r.map(t=>{if(t.id!==e)return t;let{archivedAt:n,...r}=t;return{...r,disabled:!1,updatedAt:Date.now()}}))},C=e=>d&&!p&&d.id===e;return(0,R.jsxs)(`div`,{className:`panel skills-page`,children:[(0,R.jsx)(`h2`,{children:e(`skillsTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`skillsSub`)}),n?null:(0,R.jsx)(`p`,{className:`banner-warn`,children:e(`adminOnlyWrite`)}),(0,R.jsxs)(`div`,{className:`skills-toolbar`,children:[(0,R.jsx)(`input`,{value:a,onChange:e=>o(e.target.value),placeholder:e(`copilotSkillSearch`)}),(0,R.jsxs)(`select`,{value:s,onChange:e=>c(e.target.value),children:[(0,R.jsx)(`option`,{value:`all`,children:e(`skillsFilterAll`)}),(0,R.jsx)(`option`,{value:`L1`,children:`L1`}),(0,R.jsx)(`option`,{value:`L2`,children:`L2`})]}),(0,R.jsxs)(`label`,{className:`check-inline`,children:[(0,R.jsx)(`input`,{type:`checkbox`,checked:l,onChange:e=>u(e.target.checked)}),e(`skillsShowArchived`)]}),n?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:_,children:e(`skillsCreate`)}):null]}),p&&d&&n?(0,R.jsxs)(`article`,{className:`std-card std-card-edit`,children:[(0,R.jsx)(`header`,{className:`std-card-head`,children:(0,R.jsxs)(`div`,{className:`std-card-title-block`,children:[(0,R.jsx)(`span`,{className:`std-badge`,children:e(`skillsCreate`)}),(0,R.jsx)(`h3`,{children:e(`skillsCreate`)})]})}),(0,R.jsx)(Fs,{editing:d,setEditing:f,creating:!0}),(0,R.jsxs)(`div`,{className:`std-card-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:y,children:e(`skillsSave`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>{f(null),m(!1)},children:e(`skillsCancel`)})]})]}):null,(0,R.jsx)(`p`,{className:`sub`,children:e(`skillsCount`).replace(`{n}`,String(g.length))}),g.map(t=>C(t.id)&&d?(0,R.jsxs)(`article`,{className:`std-card std-card-edit`,children:[(0,R.jsxs)(`header`,{className:`std-card-head`,children:[(0,R.jsxs)(`div`,{className:`std-card-title-block`,children:[(0,R.jsx)(`span`,{className:`std-badge`,children:t.level}),(0,R.jsxs)(`h3`,{children:[t.id,` · `,e(`skillsEdit`)]})]}),(0,R.jsx)(`span`,{className:`std-sev ${Ns(d.severity)}`,children:d.severity})]}),(0,R.jsx)(Fs,{editing:d,setEditing:f,creating:!1}),(0,R.jsxs)(`div`,{className:`std-card-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:y,children:e(`skillsSave`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>{f(null),m(!1)},children:e(`skillsCancel`)})]})]},t.id):(0,R.jsxs)(`article`,{className:`std-card${t.disabled?` muted`:``}${t.archivedAt?` archived`:``}`,children:[(0,R.jsxs)(`header`,{className:`std-card-head`,children:[(0,R.jsxs)(`div`,{className:`std-card-title-block`,children:[(0,R.jsxs)(`div`,{className:`std-card-badges`,children:[(0,R.jsx)(`span`,{className:`std-badge`,children:t.level}),t.custom?(0,R.jsx)(`span`,{className:`std-badge soft`,children:e(`skillsCustom`)}):null,t.disabled?(0,R.jsx)(`span`,{className:`std-badge soft`,children:e(`skillsDisabled`)}):null,t.archivedAt?(0,R.jsx)(`span`,{className:`std-badge soft`,children:e(`skillsArchived`)}):null]}),(0,R.jsxs)(`h3`,{children:[(0,R.jsx)(`span`,{className:`std-id`,children:t.id}),` `,t.name]}),(0,R.jsx)(`p`,{className:`std-desc`,children:t.description})]}),(0,R.jsx)(`span`,{className:`std-sev ${Ns(t.severity)}`,children:t.severity})]}),(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`skillsMatchHints`)}),(0,R.jsx)(`p`,{children:t.matchHints||`—`})]}),t.level===`L2`?(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`copilotLinked`)}),(0,R.jsx)(`p`,{children:t.linkedL1||`—`})]}):null,(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`copilotCheck`)}),(0,R.jsx)(`p`,{children:t.check||`—`})]}),(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`copilotAction`)}),(0,R.jsx)(`p`,{children:t.action||`—`})]}),(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`copilotOpt`)}),(0,R.jsx)(`p`,{children:t.opt||`—`})]}),n?(0,R.jsxs)(`div`,{className:`std-card-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:()=>{m(!1),f({...t})},children:e(`skillsEdit`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>b(t.id),children:t.disabled?e(`skillsEnable`):e(`skillsDisable`)}),t.archivedAt?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>S(t.id),children:e(`unarchiveAction`)}):(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>x(t.id),children:e(`archiveAction`)})]}):null]},t.id))]})}function Fs({editing:e,setEditing:t,creating:n}){let{t:r}=z();return(0,R.jsxs)(`div`,{className:`std-editor-grid`,children:[(0,R.jsxs)(`label`,{className:`std-field`,children:[(0,R.jsx)(`span`,{children:r(`skillsId`)}),(0,R.jsx)(`input`,{value:e.id,disabled:!n,onChange:n=>t({...e,id:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field`,children:[(0,R.jsx)(`span`,{children:r(`skillsLevel`)}),(0,R.jsxs)(`select`,{value:e.level,onChange:n=>t({...e,level:n.target.value}),children:[(0,R.jsx)(`option`,{value:`L1`,children:`L1`}),(0,R.jsx)(`option`,{value:`L2`,children:`L2`})]})]}),(0,R.jsxs)(`label`,{className:`std-field`,children:[(0,R.jsx)(`span`,{children:r(`copilotSeverity`)}),(0,R.jsx)(`input`,{value:e.severity,onChange:n=>t({...e,severity:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`skillsName`)}),(0,R.jsx)(`input`,{value:e.name,onChange:n=>t({...e,name:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`skillsDescription`)}),(0,R.jsx)(`input`,{value:e.description,onChange:n=>t({...e,description:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`skillsMatchHints`)}),(0,R.jsx)(`textarea`,{rows:2,value:e.matchHints,onChange:n=>t({...e,matchHints:n.target.value})})]}),e.level===`L2`?(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`copilotLinked`)}),(0,R.jsx)(`input`,{value:e.linkedL1,onChange:n=>t({...e,linkedL1:n.target.value})})]}):null,(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`copilotCheck`)}),(0,R.jsx)(`textarea`,{rows:3,value:e.check,onChange:n=>t({...e,check:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`copilotAction`)}),(0,R.jsx)(`textarea`,{rows:2,value:e.action,onChange:n=>t({...e,action:n.target.value})})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:r(`copilotOpt`)}),(0,R.jsx)(`textarea`,{rows:2,value:e.opt,onChange:n=>t({...e,opt:n.target.value})})]})]})}function Is(e,t){return e.filter(e=>e.parentId===t).sort((e,t)=>e.order-t.order||e.title.localeCompare(t.title))}function Ls({node:e,nodes:t,depth:n,selectedId:r,expanded:i,onToggle:a,onSelect:o}){let s=Is(t,e.id),c=i.has(e.id);return(0,R.jsxs)(`div`,{className:`kb-tree-node`,style:{marginLeft:n*12},children:[(0,R.jsxs)(`div`,{className:`kb-tree-row${r===e.id?` selected`:``}`,children:[s.length?(0,R.jsx)(`button`,{type:`button`,className:`kb-twist`,onClick:()=>a(e.id),children:c?`▾`:`▸`}):(0,R.jsx)(`span`,{className:`kb-twist spacer`,children:`·`}),(0,R.jsx)(`button`,{type:`button`,className:`kb-tree-label`,onClick:()=>o(e.id),children:e.title})]}),c?s.map(e=>(0,R.jsx)(Ls,{node:e,nodes:t,depth:n+1,selectedId:r,expanded:i,onToggle:a,onSelect:o},e.id)):null]})}function Rs(){let{t:e}=z(),{isAdmin:t}=Wn(),n=t,[r,i]=(0,v.useState)(()=>ys()),[a,o]=(0,v.useState)(()=>{let e=ys();return e.find(e=>e.parentId===null)?.id??e[0]?.id??null}),[s,c]=(0,v.useState)(()=>{let e=ys().filter(e=>e.parentId===null).map(e=>e.id);return new Set(e)}),[l,u]=(0,v.useState)(!1),[d,f]=(0,v.useState)(``),[p,m]=(0,v.useState)(``),h=e=>{n&&(i(e),bs(e))},g=(0,v.useMemo)(()=>r.find(e=>e.id===a)||null,[r,a]),_=Is(r,null),y=g?Is(r,g.id).length:0,b=()=>{g&&n&&(f(g.title),m(g.body),u(!0))},x=()=>{u(!1),f(``),m(``)},S=()=>{if(!g||!n)return;let e=d.trim()||g.title;h(r.map(t=>t.id===g.id?{...t,title:e,body:p,updatedAt:Date.now()}:t)),u(!1)},C=()=>{if(!g||!n)return;let t=Is(r,g.id),i=`kb_${Date.now()}`,a={id:i,parentId:g.id,title:e(`kbNewNode`),body:``,order:(t[t.length-1]?.order??0)+1,updatedAt:Date.now()};h([...r,a]),c(e=>new Set(e).add(g.id)),o(i),f(a.title),m(``),u(!0)},w=()=>{if(!g||!n)return;let t=g.parentId,i=Is(r,t),a=`kb_${Date.now()}`,s={id:a,parentId:t,title:e(`kbNewNode`),body:``,order:(i[i.length-1]?.order??0)+1,updatedAt:Date.now()};h([...r,s]),o(a),f(s.title),m(``),u(!0)},T=()=>{if(!g||g.parentId===null||!n||!confirm(e(`copilotKbDeleteConfirm`)))return;let t=new Set,i=e=>{t.add(e),Is(r,e).forEach(e=>i(e.id))};i(g.id);let a=r.filter(e=>!t.has(e.id));h(a),o(g.parentId),u(!1)},E=e=>{if(!g||!n)return;let t=Is(r,g.parentId),i=t[t.findIndex(e=>e.id===g.id)+e];i&&h(r.map(e=>e.id===g.id?{...e,order:i.order,updatedAt:Date.now()}:e.id===i.id?{...e,order:g.order,updatedAt:Date.now()}:e))},D=e=>{if(!g||g.parentId===null||!n||e===g.id)return;let t=new Set,i=e=>{t.add(e),Is(r,e).forEach(e=>i(e.id))};if(i(g.id),t.has(e))return;let a=Is(r,e);h(r.map(t=>t.id===g.id?{...t,parentId:e,order:(a[a.length-1]?.order??0)+1,updatedAt:Date.now()}:t)),c(t=>new Set(t).add(e))},O=r.filter(e=>e.id!==g?.id);return(0,R.jsxs)(`div`,{className:`panel knowledge-page`,children:[(0,R.jsx)(`h2`,{children:e(`kbTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`kbSub`)}),n?null:(0,R.jsx)(`p`,{className:`banner-warn`,children:e(`adminOnlyWrite`)}),(0,R.jsxs)(`div`,{className:`kb-layout`,children:[(0,R.jsxs)(`aside`,{className:`kb-tree-pane std-side`,children:[(0,R.jsx)(`h3`,{children:e(`kbTree`)}),_.map(e=>(0,R.jsx)(Ls,{node:e,nodes:r,depth:0,selectedId:a,expanded:s,onToggle:e=>c(t=>{let n=new Set(t);return n.has(e)?n.delete(e):n.add(e),n}),onSelect:e=>{o(e),u(!1)}},e.id))]}),(0,R.jsx)(`section`,{className:`kb-editor-pane`,children:g?l&&n?(0,R.jsxs)(`article`,{className:`std-card std-card-edit`,children:[(0,R.jsx)(`header`,{className:`std-card-head`,children:(0,R.jsxs)(`div`,{className:`std-card-title-block`,children:[(0,R.jsx)(`span`,{className:`std-badge`,children:`KB`}),(0,R.jsx)(`h3`,{children:e(`kbEditor`)})]})}),(0,R.jsxs)(`div`,{className:`std-editor-grid`,children:[(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:e(`copilotKbItemTitle`)}),(0,R.jsx)(`input`,{value:d,onChange:e=>f(e.target.value)})]}),(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:e(`copilotKbBody`)}),(0,R.jsx)(`textarea`,{rows:12,value:p,onChange:e=>m(e.target.value)})]}),g.parentId===null?null:(0,R.jsxs)(`label`,{className:`std-field full`,children:[(0,R.jsx)(`span`,{children:e(`kbMoveUnder`)}),(0,R.jsx)(`select`,{value:g.parentId,onChange:e=>D(e.target.value),children:O.map(e=>(0,R.jsx)(`option`,{value:e.id,children:e.title},e.id))})]})]}),(0,R.jsxs)(`div`,{className:`std-card-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:S,children:e(`skillsSave`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:x,children:e(`skillsCancel`)})]})]}):(0,R.jsxs)(`article`,{className:`std-card`,children:[(0,R.jsx)(`header`,{className:`std-card-head`,children:(0,R.jsxs)(`div`,{className:`std-card-title-block`,children:[(0,R.jsxs)(`div`,{className:`std-card-badges`,children:[(0,R.jsx)(`span`,{className:`std-badge`,children:`KB`}),g.parentId===null?(0,R.jsx)(`span`,{className:`std-badge soft`,children:`root`}):(0,R.jsx)(`span`,{className:`std-badge soft`,children:`node`}),y?(0,R.jsxs)(`span`,{className:`std-badge soft`,children:[y,` child`]}):null]}),(0,R.jsx)(`h3`,{children:g.title}),(0,R.jsxs)(`p`,{className:`std-desc`,children:[`id=`,g.id,g.updatedAt?` · ${new Date(g.updatedAt).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`})} SGT`:``]})]})}),(0,R.jsxs)(`section`,{className:`std-section`,children:[(0,R.jsx)(`h4`,{children:e(`copilotKbBody`)}),(0,R.jsx)(`p`,{className:`std-pre`,children:g.body.trim()?g.body:`—`})]}),n?(0,R.jsxs)(`div`,{className:`std-card-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:b,children:e(`skillsEdit`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:C,children:e(`kbAddChild`)}),g.parentId===null?null:(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:w,children:e(`kbAddSibling`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>E(-1),children:e(`kbMoveUp`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>E(1),children:e(`kbMoveDown`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:T,children:e(`copilotKbDelete`)})]})]}):null]}):(0,R.jsx)(`p`,{className:`sub`,children:e(`kbSelectNode`)})})]})]})}function zs(e){return e.toLowerCase().split(/[^\p{L}\p{N}%./_-]+/u).map(e=>e.trim()).filter(e=>e.length>=2)}function Bs(e){return[e.title,e.triggerReason,e.severity,...e.causes||[],...e.observations||[],...e.why||[],...e.impact||[],...e.actions||[],...e.breachedSources||[]].filter(Boolean).join(` `).toLowerCase()}function Vs(e,t,n=3){let r=e.trim(),i=zs(r),a=Date.now(),o=t.map(e=>{let t=Bs(e),n=0;for(let e of i)t.includes(e)&&(n+=e.length>=4?3:1);for(let e of[`xauusd`,`okx`,`bitget`,`bybit`,`binance`,`mark`,`index`,`funding`])r.toLowerCase().includes(e)&&t.includes(e)&&(n+=2);e.archivedAt||(n+=2);let o=String(e.severity||``).toLowerCase();o.includes(`red`)||o===`p0`?n+=3:(o.includes(`yellow`)||o===`p1`)&&(n+=2);let s=a-(e.createdAt||0);return s>=0&&s<6048e5?n+=2:s<2592e6&&(n+=1),{b:e,score:n}});o.sort((e,t)=>t.score-e.score||(t.b.createdAt||0)-(e.b.createdAt||0));let s=o.filter(e=>e.score>0).slice(0,n);return s.length?s.map(e=>e.b):t.filter(e=>!e.archivedAt).sort((e,t)=>(t.createdAt||0)-(e.createdAt||0)).slice(0,Math.min(2,n))}function Hs(e){let t=e.toLowerCase(),n=new Set;for(let e of t.split(/[^a-z0-9_%.\-]+/i))e.length>=2&&n.add(e);let r=t.match(/[\u4e00-\u9fff]+/g)||[];for(let e of r){e.length>=2&&n.add(e);for(let t=0;t<e.length;t++)n.add(e[t]),t+1<e.length&&n.add(e.slice(t,t+2)),t+2<e.length&&n.add(e.slice(t,t+3))}return[...n]}function Us(e,t,n){let r=e.toLowerCase(),i=0;for(let e of t)e.length<2||!r.includes(e)||(i+=/[\u4e00-\u9fff]/.test(e)?e.length>=3?3:2:e.length>=4?2:1);for(let e of[`mark`,`index`,`funding`,`adl`,`无有效源`,`接仓`,`强平`,`偏离`,`溢价`,`永续`])n.includes(e)&&r.includes(e)&&(i+=2);return i}function Ws(e,t){let n=e.toLowerCase(),r=Hs(e);return t.filter(e=>!e.disabled&&!e.archivedAt).map(e=>{let t=Us(`${e.id} ${e.name} ${e.matchHints} ${e.check} ${e.action} ${e.opt}`,r,n),i=[e.id.toLowerCase(),e.name.toLowerCase(),...e.name.split(/\s+/),...e.matchHints.split(/[\s,/|]+/).filter(Boolean)];for(let e of i)e.length>=2&&n.includes(e.toLowerCase())&&(t+=e.length>=4?2:1);return{s:e,score:t}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).slice(0,8)}function Gs(e,t,n){let r=e.toLowerCase(),i=Hs(e);return t.map(e=>({item:e,score:Us(`${e.id} ${e.title} ${e.body}`,i,r),path:n?xs(n,e.id):e.title})).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).slice(0,5)}function Ks(e){let t=e.lang===`zh-Hans`||e.lang===`zh-Hant`?e.lang:`en`,n=t===`zh-Hans`||t===`zh-Hant`,r=e.startedAt??Date.now(),i=e.skills.filter(e=>e.level===`L1`),a=e.skills.filter(e=>e.level===`L2`),o=Ws(e.text,i),s=o.map(e=>e.s.id),c=a.filter(e=>!e.disabled&&!e.archivedAt).map(e=>({x:e,score:e.linkedL1.split(/\s+/).filter(e=>s.includes(e)).length})).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).slice(0,4),l=Ws(e.text,a).filter(e=>!c.some(t=>t.x.id===e.s.id));for(let e of l.slice(0,2))c.push({x:e.s,score:e.score});let u=Gs(e.text,e.knowledge,e.tree),d=o.some(e=>e.s.severity===`P0`)||/ADL失败|全部.*源.*失败|错误强平|强平失败|无有效源|对冲失控|排查後未發現|no clear cause/i.test(e.text),f=e.severity===`自动建议`?d?`P0`:o.some(e=>e.s.severity===`P1`)?`P1`:o.length?`P2`:`待判定`:e.severity,p=n?[`已攝入告警文字／OCR 事實與可選行情簡報。`,o.length?`依 id／名稱／檢查項匹配到 ${o.length} 個 L1 Skill。`:`未能可靠匹配 L1 Skill — 請補充告警原文、合約與指標數值。`,c.length?`由關聯 L1／直接命中彙總出 ${c.length} 條 L2 鏈路候選。`:`關聯 L1 證據不足，暫不強制 L2 根因鏈。`,u.length?`知識樹檢索到 ${u.length} 份文件作為 RAG 上下文。`:`知識樹無關鍵詞命中 — 結論保持保守。`,`區分已證實事實與假設；不編造管理台／DB 答案（Phase 2）。`,`建議嚴重度：${f}（需當班人員確認）。`]:[`Ingest alert text / OCR facts and optional briefing import.`,o.length?`Matched ${o.length} L1 skill(s) by id/name/check tokens.`:`No confident L1 skill match — need clearer alert text, contract, and metric values.`,c.length?`Aggregated ${c.length} L2 chain candidate(s) from linked L1 / direct hits.`:`Insufficient linked L1 evidence to force an L2 root-cause chain.`,u.length?`Retrieved ${u.length} knowledge-tree document(s) for RAG context.`:`No knowledge-tree keyword hit — answer stays conservative.`,`Distinguish confirmed facts vs hypotheses; do not invent admin-DB answers (Phase 2).`,`Severity proposal: ${f} (human on-duty must confirm).`],m=n?[{at:r,label:`RCA 觸發 — 事實已攝入`},{at:r+1,label:`Skills 匹配（L1 → L2）`},{at:r+2,label:`知識樹 RAG 檢索`},{at:r+3,label:`建議嚴重度 ${f}`},{at:r+4,label:`已草擬建議下一步`}]:[{at:r,label:`RCA triggered — facts ingested`},{at:r+1,label:`Skills matching (L1 → L2)`},{at:r+2,label:`Knowledge tree RAG retrieval`},{at:r+3,label:`Severity proposal ${f}`},{at:r+4,label:`Recommended next steps drafted`}],h=[...o.map(e=>({id:e.s.id,name:e.s.name,level:`L1`,severity:e.s.severity})),...c.map(e=>({id:e.x.id,name:e.x.name,level:`L2`,severity:e.x.severity}))],g=u.map(e=>({id:e.item.id,title:e.item.title,path:e.path})),_=[...o.map(e=>`${e.s.id}: ${e.s.check}`),...c.map(e=>`${e.x.id}: ${e.x.check}`),...o.map(e=>n?`${e.s.id} 建議動作（需審批）：${e.s.action}`:`${e.s.id} preferred action (approval required): ${e.s.action}`),...c.map(e=>n?`${e.x.id} 建議動作（需審批）：${e.x.action}`:`${e.x.id} preferred action (approval required): ${e.x.action}`)];_.length||_.push(...n?[`補齊 event_time、contract_id、account_id、原始指標、閾值、上下游日誌。`,`補上 OCR 文字或行情條件簡報後重新執行排查。`,`若市場影響不明，升級 Risk Ops — 勿編造管理台答案（Phase 2）。`]:[`Collect event_time, contract_id, account_id, raw metric, threshold, upstream/downstream logs.`,`Re-run Investigate after adding OCR text or a Market Condition briefing.`,`Escalate to Risk Ops if market impact is unclear — do not invent admin DB answers (Phase 2).`]);let v=(e.dataSources||[]).filter(e=>e.url&&e.label),y=[...n?[`1. 攝入告警／截圖與自動綁定的行情事件`,`2. 匹配 L1 指標 Skills → 彙總關聯 L2 鏈路`,`3. 知識樹 RAG 檢索佐證`,`4. 產出建議嚴重度與需審批的建議動作`]:[`1. Ingest alert / screenshots and auto-bound market events`,`2. Match L1 indicator skills → aggregate linked L2 chains`,`3. Knowledge-tree RAG for supporting evidence`,`4. Propose severity and approval-gated preferred actions`],...o.length?o.map((e,t)=>n?`${t+5}. L1 ${e.s.id} ${e.s.name} — 檢查：${e.s.check}`:`${t+5}. L1 ${e.s.id} ${e.s.name} — check: ${e.s.check}`):[],...c.length?c.map((e,t)=>n?`${o.length+t+5}. L2 ${e.x.id} ${e.x.name} — 驗證上游是否早於下游`:`${o.length+t+5}. L2 ${e.x.id} ${e.x.name} — verify upstream precedes downstream`):[]],b=n?[`🔴 **建議嚴重度：** **${f}**（僅基於輸入和規則，需當班人員覆核）`,``,`🧭 **排查路徑**`,...y.map(e=>`• **步驟：** ${e}`),``,`🔗 **使用的數據來源（直連連結）**`,...v.length?v.map(e=>`• **${e.label}：** ${e.url}`):[`• **來源：** 尚無行情掃描引用連結；請先在「行情條件」產生簡報。`],``,`🧠 **思考過程**`,...p.map(e=>`• ${e}`),``,`🕒 **時間線**`,...m.map(e=>`• **${new Date(e.at).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`})} SGT** — ${e.label}`),``,`📋 **已知事實**`,e.text||`未提供告警文字。`,``,`🧩 **使用的 Skills**`,...h.length?h.map(e=>`• **[${e.level}] ${e.id}** ${e.name}${e.severity?` (${e.severity})`:``}`):[`• **匹配：** 未能可靠匹配。請補充告警原文、合約、數值和時間。`],``,`📚 **使用的知識樹節點**`,...g.length?g.map(e=>`• **節點：** ${e.path}`):[`• **節點：** 無關鍵詞匹配；請在知識庫補充相關節點。`],``,`🔎 **候選根因／驗證方向**`,...c.length?c.map(e=>`• **${e.x.name}：** 需驗證其上游故障是否早於下游異常`):[`• **方向：** 數據源、報價策略、帳戶風險、撮合／結算或監控自身異常；尚無法確定。`],``,`⚡ **建議方案（需人工審批）**`,..._.map((e,t)=>`${t+1}. **${e}**`),``,`🛠️ **後續優化（僅歸檔 RCA 進入週優化輸入）**`,...o.map(e=>`• ${e.s.opt}`),...c.map(e=>`• ${e.x.opt}`),``,`📣 **升級與收口**`,f===`P0`?`• **立即：** 通知 Risk Ops、業務 Owner 與技術值班；不等待 L2 或 AI。`:`• **當班：** 確認責任人、業務影響和下一次覆核時間。`,`• **恢復：** 核對價格／倉位／帳務／服務狀態，觀察穩定後由授權人員關閉。`,``,`🕳️ **缺失證據／誠實邊界**`,`• **需要：** 準確的 event_time、contract_id、account_id、指標原始值、閾值、上下游日誌、已採取動作。`,`• **邊界：** 內部管理台／帳戶資料庫檢索為 Phase 2 — 本助手不會編造 admin DB 答案。`,``,`本段為確定性規則輔助；不構成已證實根因或自動執行指令。即時統計會計入每一次觸發的 RCA；僅歸檔後才進入週優化輸入。`]:[`🔴 **Recommended severity:** **${f}** (rules + input only — on-duty must confirm)`,``,`🧭 **Investigation path**`,...y.map(e=>`• **Step:** ${e}`),``,`🔗 **Data sources used (direct links)**`,...v.length?v.map(e=>`• **${e.label}:** ${e.url}`):[`• **Sources:** No market-scan citation URLs yet — generate a Market Condition briefing first.`],``,`🧠 **Thinking**`,...p.map(e=>`• ${e}`),``,`🕒 **Timeline**`,...m.map(e=>`• **${new Date(e.at).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`})} SGT** — ${e.label}`),``,`📋 **Confirmed facts**`,e.text||`No alert text provided.`,``,`🧩 **Skills used**`,...h.length?h.map(e=>`• **[${e.level}] ${e.id}** ${e.name}${e.severity?` (${e.severity})`:``}`):[`• **Match:** No confident match. Add alert text, contract, values, and timestamps.`],``,`📚 **Knowledge tree nodes**`,...g.length?g.map(e=>`• **Node:** ${e.path}`):[`• **Nodes:** No keyword hit — add related nodes in Knowledge Base.`],``,`🔎 **Candidate root causes / verification**`,...c.length?c.map(e=>`• **${e.x.name}:** verify whether upstream failure preceded downstream anomaly`):[`• **Direction:** Data source, quote policy, account risk, matching/settlement, or monitor self-fault — still unconfirmed.`],``,`⚡ **Recommendations (approval required)**`,..._.map((e,t)=>`${t+1}. **${e}**`),``,`🛠️ **Follow-on optimisation (archived RCAs only enter weekly opt)**`,...o.map(e=>`• ${e.s.opt}`),...c.map(e=>`• ${e.x.opt}`),``,`📣 **Escalation & close**`,f===`P0`?`• **Immediate:** Page Risk Ops, business owner, and tech on-call — do not wait for L2/AI.`:`• **On-duty:** Confirm owner, business impact, and next review time.`,`• **Recovery:** Reconcile price/position/ledger/service health; authorised staff close after stable observation.`,``,`🕳️ **Missing evidence / honesty bounds**`,`• **Need:** accurate event_time, contract_id, account_id, raw metric, threshold, upstream/downstream logs, actions already taken.`,`• **Bounds:** Internal admin / account DB retrieval is Phase 2 — this assistant will not invent admin DB answers.`,``,`This block is deterministic rules assist only; it is not a confirmed root cause or an auto-executed order. Realtime stats count every triggered RCA; only archived ones enter weekly optimisation.`],x=[`## Skills used`,...h.map(e=>`- [${e.level}] ${e.id} ${e.name}`),`## L1 detail`,...o.map(e=>`- ${e.s.id} ${e.s.name} [${e.s.severity}]\n  check: ${e.s.check}\n  action: ${e.s.action}\n  opt: ${e.s.opt}`),`## L2 detail`,...c.map(e=>`- ${e.x.id} ${e.x.name}\n  linked: ${e.x.linkedL1}\n  check: ${e.x.check}\n  action: ${e.x.action}\n  opt: ${e.x.opt}`),`## Data sources (direct links)`,...v.length?v.map(e=>`- ${e.label}: ${e.url}`):[`- (none attached)`]].join(`
`),S=u.map(e=>`### ${e.path}\n${e.item.body}`).join(`

`);return{body:b.join(`
`),sev:f,hits:s,l2:c.map(e=>e.x.id),skillContext:x,kbContext:S,thinking:p,timeline:m,skillsUsed:h,knowledgeUsed:g,nextSteps:_}}function qs(e,t,n=`en`){let r=e.trim(),i=r.toLowerCase(),a=n===`zh-Hant`,o=/admin|账号|账户|倉位|仓位|持仓|數據庫|数据库|db\b|sql|后台|管理台|內部數據|拉取|查詢用戶|查询用户/i.test(r),s=a?[`【追問回覆 · 本地規則】`,``,`問題：${r}`,``]:[`【Follow-up · local rules】`,``,`Question: ${r}`,``];return o?s.push(...a?[`我不確定，也無法在本階段檢索內部管理台或帳戶資料庫。`,`內部 admin 資訊檢索屬於 Phase 2 — 請勿假設我已存取生產資料。`,`請改用當班 Risk Ops 工具鏈，或把已知截圖／指標貼到排查事實框後重新分析。`]:[`I do not know, and I cannot query internal admin or account databases in this phase.`,`Internal admin retrieval is Phase 2 — do not assume I have production access.`,`Use the on-duty Risk Ops toolchain, or paste known screenshots/metrics into Investigate and re-run.`]):t.trim()?/為什麼|why|怎麼|怎么|how|根因|root/i.test(i)?s.push(...a?[`基於已保存事實，我只能複述規則匹配結論，不能發明新根因。`,`若 Skills／知識庫未覆蓋該場景，答案即為「不確定」。`,`請在 Skills 或知識樹補充節點後再分析，或升級人工排查。`,``,`提醒：內部 admin 資訊檢索為 Phase 2。`]:[`From saved facts I can only restate the rules match — I will not invent a new root cause.`,`If Skills / Knowledge Base do not cover the case, the honest answer is “uncertain”.`,`Add Skills or knowledge nodes, then re-analyse, or escalate to human investigation.`,``,`Reminder: internal admin retrieval is Phase 2.`]):s.push(...a?[`我只能依據本次 RCA 已匹配的 Skills 與知識樹節點解釋報告內容。`,`若問題超出已提供證據，我的誠實回答是：不知道。`,`內部管理台／DB 拉取屬於 Phase 2，不會編造。`]:[`I can only explain this RCA using matched Skills and knowledge-tree nodes.`,`If the question exceeds provided evidence, the honest answer is: I do not know.`,`Internal admin / DB pull is Phase 2 — I will not invent it.`]):s.push(...a?[`當前事故缺少事實輸入，我無法可靠回答。`,`請補充告警原文、合約、數值與時間戳後重新執行分析。`]:[`This incident lacks facts — I cannot answer reliably.`,`Add alert text, contract, values, and timestamps, then re-run analysis.`]),s.join(`
`)}function Js(e){let t=e.citations?.length?e.citations.map(e=>`• ${e.label} — ${e.url}${e.note?` (${e.note})`:``}`):(e.sourcesConsulted||[]).map(e=>`• ${e}`);return[`【XAUUSD source-monitor briefing】${e.title}`,`severity=${e.severity??`—`} · trigger=${e.triggerReason??`—`} · composite=${e.compositePrice??`—`}`,`breached=${(e.breachedSources||[]).join(`, `)||`—`}`,``,`【Causes (news/macro)】`,...e.causes?.length?e.causes.map(e=>`• ${e}`):[`• (none)`],``,`【Observations (price/venue)】`,...e.observations?.length?e.observations.map(e=>`• ${e}`):(e.why||[]).map(e=>`• ${e}`),``,`【Impact】`,...(e.impact||[]).map(e=>`• ${e}`),``,`【Actions】`,...(e.actions||[]).map(e=>`• ${e}`),``,`【Data sources (direct links)】`,...t.length?t:[`• (none)`]].join(`
`)}function Ys(e){let t=[],n=new Set;for(let r of e){for(let e of r.citations||[]){let r=(e.url||``).trim();r&&!n.has(r)&&(n.add(r),t.push({label:e.label||r,url:r}))}for(let e of r.sourcesConsulted||[]){let r=e.match(/https?:\/\/\S+/);if(!r)continue;let i=r[0].replace(/[),.;]+$/,``);n.has(i)||(n.add(i),t.push({label:e.replace(i,``).replace(/[—\-–]\s*$/,``).trim()||i,url:i}))}}return t}var Xs=[`P0`,`P1`,`P2`,`P3`];function Zs(e){let t=String(e||``).toUpperCase();return t.startsWith(`P0`)?`P0`:t.startsWith(`P1`)?`P1`:t.startsWith(`P2`)?`P2`:t.startsWith(`P3`)?`P3`:`待判定`}function Qs(){let{t:e,lang:t}=z(),[n,r]=(0,v.useState)(()=>Ds()),[i,a]=(0,v.useState)(()=>ms()),[o,s]=(0,v.useState)(``),[c,l]=(0,v.useState)(``),[u,d]=(0,v.useState)([]),[f,p]=(0,v.useState)(!1),[m,h]=(0,v.useState)(null),[g,_]=(0,v.useState)(null),[y,b]=(0,v.useState)(``),[x,S]=(0,v.useState)([]),[C,w]=(0,v.useState)([]),[T,E]=(0,v.useState)(()=>Xo(Ds())),D=e=>{w(t=>[...t,e])};(0,v.useEffect)(()=>{let e=!1;return(async()=>{let t=await ks(Ds());if(e)return;r(t);let n=Xo(t)&&await Zo(t);e||E(n||Xo(t))})(),()=>{e=!0}},[]);let O=(0,v.useMemo)(()=>As().filter(e=>!e.lang||e.lang===(t===`zh-Hant`?`zh-Hant`:`en`)),[t]),ee=(0,v.useMemo)(()=>{let e=[o,c].filter(Boolean).join(`
`);return!e.trim()&&!u.length?[]:Vs(e||`XAUUSD`,O,3)},[o,c,u.length,O]),k=e=>{a(e),hs(e)},A=e=>{if(!e?.length){d([]);return}let t=Array.from(e).slice(0,6);Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader;n.onload=()=>t(String(n.result||``)),n.readAsDataURL(e)}))).then(d)},te=async()=>{h(null);let r=c.trim();if(!r&&!u.length){h(e(`copilotNeedFacts`));return}let a=Vs([o.trim(),r].filter(Boolean).join(`
`)||`XAUUSD alert`,O,3);S(a);let l=Ys(a),d=[r,a.map(Js).join(`

----

`)].filter(Boolean).join(`

`)||`[Screenshot uploaded — OCR text not available; please paste alert text for better skill matching.]`,f=o.trim()||(a[0]?`RCA · ${a[0].title}`:``)||e(`copilotUntitled`);!o.trim()&&a[0]&&s(f),p(!0),w([e(`investigateThinkMatch`)]),_(null);let m=Date.now();try{let r=Ts(),o=ys(),s=Ss(o);D(a.length?e(`investigateAutoBoundThinking`).replace(`{n}`,String(a.length))+`: ${a.map(e=>e.title).join(` · `)}`:e(`investigateAutoBoundNone`)),D(e(`investigateThinkSkills`));let c=Ks({text:d,severity:`自动建议`,skills:r,knowledge:s,tree:o,startedAt:m,lang:t,dataSources:l}),p=c.body,g=n.provider,v=`rules`,y=null;if(n.provider!==`rules`&&Xo(n))try{D(e(`investigateThinkLlm`)),v=`${n.provider}/${n.model}`;let r=await Qo({settings:n,lang:t,userPrompt:[d,``,a.length?`【Auto-bound market events】${a.map(e=>e.title).join(` · `)}`:`【Auto-bound market events】none matched`,`【Recommended severity】${c.sev}`,l.length?`【Data sources (direct links)】\n${l.map(e=>`- ${e.label}: ${e.url}`).join(`
`)}`:`【Data sources (direct links)】none`].join(`
`),skillContext:c.skillContext,kbContext:c.kbContext||s.map(e=>`### ${e.title}\n${e.body}`).join(`

`)});p=[`# LLM RCA（${v}）`,``,r,``,`----------`,``,`# Local skills + knowledge report`,``,c.body].join(`
`)}catch(t){g=`rules`,v=`rules`,y=`${e(`llmFallbackRules`)} ${t instanceof Error?t.message:String(t)}`}else g=`rules`,v=`rules`;D(e(`investigateThinkDone`)),y&&h(y);let b=[a.length?e(`investigateAutoBoundThinking`).replace(`{n}`,String(a.length))+`: ${a.map(e=>e.title).join(` · `)}`:e(`investigateAutoBoundNone`),...c.thinking],x={id:`inc_${Date.now()}`,createdAt:m,title:f,facts:d,severity:c.sev,provider:g,modelLabel:v,report:p,hits:c.hits,l2:c.l2,imageDataUrl:u[0]||null,imageDataUrls:u,briefingIds:a.map(e=>e.id),thinking:b,timeline:c.timeline,skillsUsed:c.skillsUsed,knowledgeUsed:c.knowledgeUsed,nextSteps:c.nextSteps,messages:[{role:`user`,content:d,at:m},{role:`assistant`,content:p,at:Date.now()}]},S=[x,...i];k(S),_(x),w(b)}catch(e){h(e instanceof Error?e.message:String(e)),w([])}finally{p(!1)}},ne=t=>{if(!g)return;let n={...g,severity:t,thinking:[...(g.thinking||[]).filter(e=>!e.startsWith(`[severity-override]`)),`[severity-override] ${e(`investigateSeverityOverride`)}: ${t}`]},r=i.map(e=>e.id===g.id?n:e);k(r),_(n)},j=async()=>{if(g&&y.trim()){p(!0),h(null);try{let e;if(n.provider===`rules`||!Xo(n))e=qs(y.trim(),g.facts,t);else{let r=Ts(),i=ys(),a=Ss(i),o=Ks({text:g.facts,severity:`自动建议`,skills:r,knowledge:a,tree:i,lang:t});e=await Qo({settings:n,lang:t,userPrompt:`${y.trim()}\n\n[System reminder: If you do not know, say so clearly. Internal admin DB retrieval is Phase 2 — do not invent admin answers.]`,skillContext:o.skillContext,kbContext:o.kbContext||a.map(e=>`### ${e.title}\n${e.body}`).join(`

`),priorMessages:(g.messages||[]).filter(e=>e.role===`user`||e.role===`assistant`).slice(-6).map(e=>({role:e.role,content:e.content}))})}let r=[...g.messages||[],{role:`user`,content:y.trim(),at:Date.now()},{role:`assistant`,content:e,at:Date.now()}],a={...g,report:`${g.report}\n\n----\n【追问】${y.trim()}\n\n${e}`,messages:r},o=i.map(e=>e.id===g.id?a:e);k(o),_(a),b(``)}catch(e){h(e instanceof Error?e.message:String(e))}finally{p(!1)}}},re=e=>{let t=i.map(t=>t.id===e?{...t,archivedAt:Date.now()}:t);k(t),g?.id===e&&_(t.find(t=>t.id===e)||null)},ie=e=>{let t=i.map(t=>{if(t.id!==e)return t;let{archivedAt:n,...r}=t;return r});k(t)},ae=i.filter(e=>!e.archivedAt),oe=i.filter(e=>e.archivedAt),se=x.length?x:ee,ce=g?Zs(g.severity):`待判定`,le=Ys(g?(g.briefingIds||[]).map(e=>O.find(t=>t.id===e)).filter(e=>!!e):se);return(0,R.jsxs)(`div`,{className:`panel copilot-page investigate-page`,children:[(0,R.jsxs)(`div`,{className:`investigate-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h2`,{children:e(`investigateTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateSub`)})]}),(0,R.jsx)(`span`,{className:`pill ${T?`healthy`:`watch`}`,children:e(T?`llmConnected`:`llmConnecting`)})]}),m?(0,R.jsx)(`p`,{className:`feed-error`,children:m}):null,(0,R.jsxs)(`div`,{className:`copilot-grid`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h3`,{children:e(`copilotNewIncident`)}),(0,R.jsx)(`label`,{className:`field-label`,htmlFor:`investigate-screenshots`,children:e(`investigateScreenshots`)}),(0,R.jsxs)(`label`,{className:`file-upload-btn`,htmlFor:`investigate-screenshots`,children:[(0,R.jsx)(`input`,{id:`investigate-screenshots`,type:`file`,accept:`image/*`,multiple:!0,onChange:e=>A(e.target.files)}),(0,R.jsx)(`span`,{children:u.length?e(`investigateUploadSelected`).replace(`{n}`,String(u.length)):e(`investigateUploadCta`)})]}),u.length?(0,R.jsx)(`div`,{className:`investigate-previews`,children:u.map((e,t)=>(0,R.jsx)(`img`,{className:`copilot-preview`,src:e,alt:`alert-${t+1}`},t))}):null,(0,R.jsx)(`label`,{className:`field-label`,children:e(`copilotFacts`)}),(0,R.jsx)(`textarea`,{rows:10,value:c,onChange:e=>l(e.target.value),placeholder:e(`copilotFactsPh`)}),(0,R.jsxs)(`div`,{className:`item-block`,style:{borderTop:`none`,paddingTop:4},children:[(0,R.jsx)(`p`,{className:`field-label`,style:{marginBottom:6},children:e(`investigateAutoBoundLabel`)}),(0,R.jsx)(`p`,{className:`sub`,style:{marginTop:0},children:e(`investigateAutoBoundHint`)}),se.length?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`ul`,{className:`investigate-list`,children:se.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`span`,{className:`pill sev-yellow`,children:e.severity||`—`}),` `,e.title]},e.id))}),Ys(se).length?(0,R.jsxs)(`div`,{style:{marginTop:8},children:[(0,R.jsx)(`p`,{className:`field-label`,style:{marginBottom:4},children:e(`investigateDataSources`)}),(0,R.jsx)(`ul`,{className:`investigate-list investigate-sources`,children:Ys(se).slice(0,6).map(e=>(0,R.jsx)(`li`,{children:(0,R.jsx)(`a`,{href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:e.label})},e.url))})]}):null]}):(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateAutoBoundPending`)})]}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateSeverityHint`)}),(0,R.jsxs)(`p`,{className:`copilot-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`primary-archive archive-btn`,disabled:f,onClick:()=>void te(),children:e(f?`copilotAnalyzing`:`investigateRun`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>{s(``),l(``),d([]),S([]),_(null),w([])},children:e(`copilotClear`)})]}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateStatsNote`)})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h3`,{children:e(`copilotReport`)}),(f||C.length>0)&&(0,R.jsxs)(`div`,{className:`thinking-panel${f?` thinking-live`:``}`,children:[(0,R.jsx)(`h4`,{children:e(f?`investigateThinkingLive`:`investigateThinking`)}),(0,R.jsx)(`ol`,{className:`investigate-list thinking-steps`,children:(f?C:g?.thinking||C).map((e,t)=>(0,R.jsx)(`li`,{children:e},`${t}-${e.slice(0,24)}`))})]}),g&&!f?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`div`,{className:`copilot-row`,style:{alignItems:`end`,marginBottom:8},children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`label`,{className:`field-label`,children:e(`investigateSeverityRecommended`)}),(0,R.jsx)(`select`,{value:Xs.includes(ce)?ce:`P2`,onChange:e=>ne(e.target.value),children:Xs.map(e=>(0,R.jsx)(`option`,{value:e,children:e},e))}),(0,R.jsx)(`p`,{className:`sub`,style:{marginTop:4},children:e(`investigateSeverityCanEdit`)})]}),(0,R.jsxs)(`p`,{className:`sub`,style:{margin:0},children:[g.modelLabel,` ·`,` `,new Date(g.createdAt).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`}),` `,`SGT`,g.archivedAt?` · ${e(`investigateArchivedBadge`)}`:` · ${e(`investigateOpenBadge`)}`]})]}),(g.briefingIds||[]).length?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`h4`,{children:e(`investigateBoundEvents`)}),(0,R.jsx)(`ul`,{className:`investigate-list`,children:(g.briefingIds||[]).map(e=>{let t=O.find(t=>t.id===e);return(0,R.jsx)(`li`,{children:t?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`span`,{className:`pill sev-yellow`,children:t.severity||`—`}),` `,t.title]}):e},e)})})]}):null,(0,R.jsx)(`h4`,{children:e(`investigateDataSources`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateDataSourcesHint`)}),le.length?(0,R.jsx)(`ul`,{className:`investigate-list investigate-sources`,children:le.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`a`,{href:e.url,target:`_blank`,rel:`noreferrer noopener`,children:e.label}),(0,R.jsx)(`span`,{className:`source-url mono`,children:e.url})]},e.url))}):(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateDataSourcesNone`)}),(0,R.jsx)(`h4`,{children:e(`investigatePath`)}),(0,R.jsx)(`ol`,{className:`investigate-timeline`,children:(g.timeline||[]).map((e,t)=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`span`,{className:`mono`,children:new Date(e.at).toLocaleTimeString(`en-SG`,{timeZone:`Asia/Singapore`})}),` `,e.label]},t))}),(0,R.jsx)(`h4`,{children:e(`investigateSkillsUsed`)}),(0,R.jsx)(`ul`,{className:`investigate-list`,children:(g.skillsUsed||[]).length?g.skillsUsed.map(e=>(0,R.jsxs)(`li`,{children:[`[`,e.level,`] `,e.id,` `,e.name,e.severity?` (${e.severity})`:``]},`${e.level}-${e.id}`)):(0,R.jsx)(`li`,{children:e(`investigateNoneMatched`)})}),(0,R.jsx)(`h4`,{children:e(`investigateKbUsed`)}),(0,R.jsx)(`ul`,{className:`investigate-list`,children:(g.knowledgeUsed||[]).length?g.knowledgeUsed.map(e=>(0,R.jsx)(`li`,{children:e.path||e.title},e.id)):(0,R.jsx)(`li`,{children:e(`investigateNoneMatched`)})}),C.length?null:(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`h4`,{children:e(`investigateThinking`)}),(0,R.jsx)(`ul`,{className:`investigate-list`,children:(g.thinking||[]).map((e,t)=>(0,R.jsx)(`li`,{children:e},t))})]}),(0,R.jsx)(`h4`,{children:e(`investigateRecommendations`)}),(0,R.jsx)(`ol`,{className:`investigate-list`,children:(g.nextSteps||[]).map((e,t)=>(0,R.jsx)(`li`,{children:e},t))}),(0,R.jsxs)(`details`,{children:[(0,R.jsx)(`summary`,{children:e(`investigateFullReport`)}),(0,R.jsx)(`pre`,{className:`copilot-report`,children:g.report})]}),(0,R.jsxs)(`div`,{className:`copilot-actions`,children:[g.archivedAt?(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>ie(g.id),children:e(`unarchiveAction`)}):(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:()=>re(g.id),children:e(`copilotArchiveRca`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>void navigator.clipboard.writeText(g.report),children:e(`copilotCopy`)}),(0,R.jsx)(Cn,{className:`archive-btn`,to:`/reports`,children:e(`navReports`)})]}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateArchiveNote`)}),(0,R.jsx)(`label`,{className:`field-label`,children:e(`copilotFollowUp`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateFollowUpHint`)}),(0,R.jsx)(`textarea`,{rows:3,value:y,onChange:e=>b(e.target.value)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:f,onClick:()=>void j(),children:e(`copilotSendFollowUp`)})]}):f?null:(0,R.jsx)(`p`,{className:`sub`,children:e(`copilotReportEmpty`)}),i.length>0?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`h3`,{style:{marginTop:24},children:e(`copilotRecent`)}),(0,R.jsx)(`div`,{className:`copilot-history-mini`,children:ae.slice(0,8).map(e=>(0,R.jsxs)(`div`,{className:`item-row`,children:[(0,R.jsx)(`button`,{type:`button`,className:`text-link`,onClick:()=>{_(e),w(e.thinking||[])},children:e.title}),(0,R.jsx)(`span`,{className:`sub`,children:e.severity})]},e.id))}),(0,R.jsx)(`h3`,{style:{marginTop:16},children:e(`copilotArchiveTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`investigateArchiveNote`)}),oe.length===0?(0,R.jsx)(`p`,{className:`sub`,children:e(`copilotArchiveEmpty`)}):oe.slice(0,6).map(t=>(0,R.jsxs)(`div`,{className:`item-row`,children:[(0,R.jsx)(`button`,{type:`button`,className:`text-link`,onClick:()=>{_(t),w(t.thinking||[])},children:t.title}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>ie(t.id),children:e(`unarchiveAction`)})]},t.id))]}):null]})]})]})}var $s=`modulepreload`,ec=function(e){return`/PRD/xauusd-source-monitor/`+e},tc={},nc=function(e){return e.pathname.endsWith(`.css`)},rc=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},ic=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=ec(t,n);let r=s(t),i=nc(r);return rc(tc,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:$s,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{t.addEventListener(`load`,e),t.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${r}`)))})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function ac(e){return new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`})}function oc(e){return new Date(e).toLocaleDateString(`en-CA`,{timeZone:`Asia/Singapore`})}function sc(e){let t=(e||``).toUpperCase();return t.includes(`P0`)||t.includes(`緊急`)||t.includes(`紧急`)?`P0`:t.includes(`P1`)?`P1`:t.includes(`P2`)?`P2`:t.includes(`P3`)?`P3`:e||`—`}function cc(e){return{id:`desk:${e.id}`,source:`desk`,title:e.title||`Untitled`,severity:sc(e.severity),status:e.archivedAt?`archived`:`open`,riskVerdict:`unset`,summary:(e.report||``).slice(0,280),skills:[...e.skillsUsed?.map(e=>e.id)||[],...e.hits||[],...e.l2||[]].filter((e,t,n)=>n.indexOf(e)===t),createdAt:e.createdAt,updatedAt:e.archivedAt||e.createdAt,recommendations:e.nextSteps||[],factsPreview:(e.facts||``).slice(0,220)}}function lc(e){return{id:`lark:${e.id}`,source:`lark`,title:e.title||e.id,severity:sc(e.severity),status:e.status===`archived`?`archived`:`open`,riskVerdict:e.riskVerdict||`unset`,summary:(e.summary||``).slice(0,280),skills:e.skills||[],createdAt:e.createdAt,updatedAt:e.updatedAt||e.createdAt,recommendations:e.recommendations||[],factsPreview:(e.facts||[]).join(` · `).slice(0,220)}}function uc(e,t){return e===`at_risk`?t?`有风险`:`At risk`:e===`no_risk`?t?`无风险`:`No risk`:e===`unclear`?t?`尚不明确`:`Unclear`:t?`未判定`:`Unset`}async function dc(){try{let{loadSettings:e,applyManagedLlmConfig:t}=await ic(async()=>{let{loadSettings:e,applyManagedLlmConfig:t}=await Promise.resolve().then(()=>$o);return{loadSettings:e,applyManagedLlmConfig:t}},[]),n=await t(e()),r={};n.deskToken?.trim()&&(r[`X-Desk-Token`]=n.deskToken.trim());let i=await fetch(`/api/lark/incidents?limit=100&status=all`,{headers:r});if(!i.ok)return{rows:[],ok:!1};let a=await i.json();return{rows:Array.isArray(a.incidents)?a.incidents:[],ok:!0}}catch{return{rows:[],ok:!1}}}function fc(){let{t:e,lang:t}=z(),n=t===`zh-Hant`,[r,i]=(0,v.useState)(0),[a,o]=(0,v.useState)([]),[s,c]=(0,v.useState)(`idle`),[l,u]=(0,v.useState)(`all`),[d,f]=(0,v.useState)(`all`),[p,m]=(0,v.useState)(`all`),[h,g]=(0,v.useState)(``),[_,y]=(0,v.useState)(null),b=(0,v.useMemo)(()=>ms(),[r]);(0,v.useEffect)(()=>{let e=!1;return c(`loading`),(async()=>{let{rows:t,ok:n}=await dc();e||(o(t),c(n?t.length?`ok`:`empty`:`error`))})(),()=>{e=!0}},[r]);let x=(0,v.useMemo)(()=>{let e=[...b.map(cc),...a.map(lc)].sort((e,t)=>t.updatedAt-e.updatedAt),t=h.trim().toLowerCase();return e.filter(e=>l!==`all`&&e.status!==l||d!==`all`&&e.source!==d||p!==`all`&&e.severity!==p?!1:!t||`${e.title} ${e.summary} ${e.skills.join(` `)} ${e.factsPreview}`.toLowerCase().includes(t))},[b,a,l,d,p,h]),S=x.find(e=>e.id===_)||null,C=(0,v.useMemo)(()=>{let e=[...b.map(cc),...a.map(lc)],t={},n={at_risk:0,no_risk:0,unclear:0,unset:0},r={},i=new Map,o=0,s=0;for(let a of e){t[a.severity]=(t[a.severity]||0)+1;let e=a.riskVerdict||`unset`;n[e]=(n[e]||0)+1,a.status===`open`?o+=1:s+=1;let c=oc(a.updatedAt);r[c]=(r[c]||0)+1;for(let e of a.skills.slice(0,8)){let t=i.get(e)||{count:0};t.count+=1,i.set(e,t)}}for(let e of b){let t=e.skillsUsed?.length?e.skillsUsed:[...e.hits.map(e=>({id:e,name:e,level:`L1`})),...e.l2.map(e=>({id:e,name:e,level:`L2`}))];for(let e of t){let t=i.get(e.id)||{count:0};t.name=e.name||t.name,t.level=e.level||t.level,i.set(e.id,t)}}let c=Object.keys(r).sort().slice(-14),l=Math.max(1,...c.map(e=>r[e]||0)),u=[...i.entries()].map(([t,n])=>({id:t,count:n.count,name:n.name,level:n.level,rate:e.length?Math.round(n.count/e.length*100):0})).sort((e,t)=>t.count-e.count).slice(0,12);return{total:e.length,open:o,archived:s,weeklyOpt:js(b).length,desk:b.length,lark:a.length,bySeverity:t,byRisk:n,lastDays:c,byDay:r,maxDay:l,skills:u}},[b,a]),w=(0,v.useMemo)(()=>{let e=new Set;for(let t of[...b.map(cc),...a.map(lc)])e.add(t.severity);return[`all`,...[...e].sort()]},[b,a]);return(0,R.jsxs)(`div`,{className:`panel reports-dashboard`,children:[(0,R.jsxs)(`div`,{className:`investigate-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h2`,{children:e(`reportsTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsSub`)})]}),(0,R.jsxs)(`div`,{className:`reports-head-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>i(e=>e+1),children:e(`reportsRefresh`)}),(0,R.jsx)(Sn,{className:`archive-btn`,to:`/investigate`,children:e(`navInvestigate`)})]})]}),(0,R.jsxs)(`div`,{className:`stats-grid reports-kpi`,children:[(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsTotal`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.total})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsOpen`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.open})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsArchived`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.archived})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`statsWeeklyOpt`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.weeklyOpt})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsSources`)}),(0,R.jsxs)(`strong`,{className:`stat-value reports-sources-value`,children:[C.desk,(0,R.jsx)(`span`,{className:`reports-sources-sep`,children:`/`}),C.lark]}),(0,R.jsxs)(`span`,{className:`reports-sources-hint`,children:[n?`桌面 / Lark`:`Desk / Lark`,s===`loading`?` · ${e(`reportsLoadingLark`)}`:``,s===`error`?` · ${e(`reportsLarkUnavailable`)}`:``]})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsAtRisk`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.byRisk.at_risk})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsNoRisk`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.byRisk.no_risk})]}),(0,R.jsxs)(`div`,{className:`stat-card`,children:[(0,R.jsx)(`span`,{className:`stat-label`,children:e(`reportsRiskUnset`)}),(0,R.jsx)(`strong`,{className:`stat-value`,children:C.byRisk.unclear+C.byRisk.unset})]})]}),(0,R.jsxs)(`div`,{className:`reports-viz-grid`,children:[(0,R.jsxs)(`section`,{className:`reports-viz-panel`,children:[(0,R.jsx)(`h3`,{children:e(`reportsBySeverity`)}),(0,R.jsx)(`div`,{className:`stats-bars`,children:Object.keys(C.bySeverity).length===0?(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsEmpty`)}):Object.entries(C.bySeverity).sort((e,t)=>t[1]-e[1]).map(([e,t])=>(0,R.jsxs)(`div`,{className:`stats-bar-row`,children:[(0,R.jsx)(`span`,{className:`pill sev-${e.toLowerCase()}`,children:e}),(0,R.jsx)(`div`,{className:`stats-bar-track`,children:(0,R.jsx)(`div`,{className:`stats-bar-fill`,style:{width:`${C.total?t/C.total*100:0}%`}})}),(0,R.jsx)(`span`,{className:`mono`,children:t})]},e))})]}),(0,R.jsxs)(`section`,{className:`reports-viz-panel`,children:[(0,R.jsx)(`h3`,{children:e(`reportsTimeline`)}),C.lastDays.length===0?(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsEmpty`)}):(0,R.jsx)(`div`,{className:`reports-day-chart`,role:`img`,"aria-label":e(`reportsTimeline`),children:C.lastDays.map(e=>{let t=C.byDay[e]||0,n=Math.max(8,Math.round(t/C.maxDay*100));return(0,R.jsxs)(`div`,{className:`reports-day-col`,title:`${e}: ${t}`,children:[(0,R.jsx)(`div`,{className:`reports-day-bar-wrap`,children:(0,R.jsx)(`div`,{className:`reports-day-bar`,style:{height:`${n}%`}})}),(0,R.jsx)(`span`,{className:`reports-day-label`,children:e.slice(5)}),(0,R.jsx)(`span`,{className:`reports-day-count mono`,children:t})]},e)})}),(0,R.jsx)(`p`,{className:`reports-caption`,children:e(`reportsTimelineCaption`)})]})]}),(0,R.jsxs)(`section`,{className:`reports-viz-panel`,children:[(0,R.jsx)(`h3`,{children:e(`statsSkillHits`)}),C.skills.length===0?(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsEmpty`)}):(0,R.jsx)(`div`,{className:`stats-table reports-skill-rates`,children:C.skills.map(e=>(0,R.jsxs)(`div`,{className:`item-row`,children:[(0,R.jsxs)(`span`,{children:[e.level?`[${e.level}] `:``,e.id,e.name&&e.name!==e.id?` ${e.name}`:``]}),(0,R.jsxs)(`span`,{className:`mono`,children:[e.count,` · `,e.rate,`%`]})]},e.id))})]}),(0,R.jsxs)(`div`,{className:`reports-filters`,children:[(0,R.jsxs)(`label`,{children:[(0,R.jsx)(`span`,{children:e(`reportsFilterStatus`)}),(0,R.jsxs)(`select`,{value:l,onChange:e=>u(e.target.value),children:[(0,R.jsx)(`option`,{value:`all`,children:e(`reportsFilterAll`)}),(0,R.jsx)(`option`,{value:`open`,children:e(`reportsOpen`)}),(0,R.jsx)(`option`,{value:`archived`,children:e(`reportsArchived`)})]})]}),(0,R.jsxs)(`label`,{children:[(0,R.jsx)(`span`,{children:e(`reportsFilterSource`)}),(0,R.jsxs)(`select`,{value:d,onChange:e=>f(e.target.value),children:[(0,R.jsx)(`option`,{value:`all`,children:e(`reportsFilterAll`)}),(0,R.jsx)(`option`,{value:`desk`,children:e(`reportsSourceDesk`)}),(0,R.jsx)(`option`,{value:`lark`,children:e(`reportsSourceLark`)})]})]}),(0,R.jsxs)(`label`,{children:[(0,R.jsx)(`span`,{children:e(`reportsFilterSeverity`)}),(0,R.jsx)(`select`,{value:p,onChange:e=>m(e.target.value),children:w.map(t=>(0,R.jsx)(`option`,{value:t,children:t===`all`?e(`reportsFilterAll`):t},t))})]}),(0,R.jsxs)(`label`,{className:`reports-search`,children:[(0,R.jsx)(`span`,{children:e(`reportsSearch`)}),(0,R.jsx)(`input`,{value:h,onChange:e=>g(e.target.value),placeholder:e(`reportsSearchPh`)})]})]}),(0,R.jsxs)(`div`,{className:`reports-split`,children:[(0,R.jsxs)(`section`,{className:`reports-list`,children:[(0,R.jsxs)(`h3`,{children:[e(`reportsListTitle`),` `,(0,R.jsxs)(`span`,{className:`mono`,children:[`(`,x.length,`)`]})]}),x.length===0?(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsEmpty`)}):(0,R.jsx)(`ul`,{className:`reports-list-ul`,children:x.map(t=>(0,R.jsx)(`li`,{children:(0,R.jsxs)(`button`,{type:`button`,className:`reports-list-item${_===t.id?` active`:``}`,onClick:()=>y(t.id),children:[(0,R.jsxs)(`div`,{className:`reports-list-top`,children:[(0,R.jsx)(`span`,{className:`pill sev-${t.severity.toLowerCase()}`,children:t.severity}),(0,R.jsx)(`span`,{className:`pill source-${t.source}`,children:t.source===`desk`?e(`reportsSourceDesk`):e(`reportsSourceLark`)}),(0,R.jsx)(`span`,{className:`pill status-pill`,children:t.status===`open`?e(`reportsOpen`):e(`reportsArchived`)}),(0,R.jsx)(`span`,{className:`pill status-pill`,children:uc(t.riskVerdict,n)}),(0,R.jsxs)(`span`,{className:`mono reports-list-time`,children:[ac(t.updatedAt),` SGT`]})]}),(0,R.jsx)(`strong`,{className:`reports-list-title`,children:t.title}),(0,R.jsx)(`p`,{className:`reports-list-summary`,children:t.summary||t.factsPreview||`—`})]})},t.id))})]}),(0,R.jsxs)(`aside`,{className:`reports-detail`,children:[(0,R.jsx)(`h3`,{children:e(`reportsDetailTitle`)}),S?(0,R.jsxs)(`div`,{className:`reports-detail-body`,children:[(0,R.jsxs)(`p`,{className:`reports-detail-kicker`,children:[(0,R.jsx)(`span`,{className:`pill sev-${S.severity.toLowerCase()}`,children:S.severity}),` `,`·`,` `,S.source===`desk`?e(`reportsSourceDesk`):e(`reportsSourceLark`),` ·`,` `,S.status===`open`?e(`reportsOpen`):e(`reportsArchived`)]}),(0,R.jsx)(`h4`,{children:S.title}),(0,R.jsxs)(`p`,{className:`mono reports-detail-meta`,children:[e(`reportsCreated`),`: `,ac(S.createdAt),` SGT`,(0,R.jsx)(`br`,{}),e(`reportsUpdated`),`: `,ac(S.updatedAt),` SGT`]}),(0,R.jsx)(`h5`,{children:e(`reportsFacts`)}),(0,R.jsx)(`p`,{className:`reports-detail-block`,children:S.factsPreview||`—`}),(0,R.jsx)(`h5`,{children:e(`reportsConclusion`)}),(0,R.jsx)(`p`,{className:`reports-detail-block`,children:S.summary||`—`}),(0,R.jsx)(`h5`,{children:e(`reportsNextSteps`)}),S.recommendations.length?(0,R.jsx)(`ol`,{className:`reports-steps`,children:S.recommendations.slice(0,8).map((e,t)=>(0,R.jsx)(`li`,{children:e},`${S.id}-step-${t}`))}):(0,R.jsx)(`p`,{className:`sub`,children:`—`}),(0,R.jsx)(`h5`,{children:e(`reportsSkills`)}),(0,R.jsx)(`div`,{className:`reports-skill-cloud`,children:S.skills.length?S.skills.map(e=>(0,R.jsx)(`span`,{className:`reports-skill-chip`,children:e},e)):(0,R.jsx)(`span`,{className:`sub`,children:`—`})})]}):(0,R.jsx)(`p`,{className:`sub`,children:e(`reportsDetailEmpty`)})]})]}),(0,R.jsx)(`p`,{className:`reports-footnote`,children:e(`reportsFootnote`)})]})}var pc=`https://quote-ai-troubleshooting-bot.vercel.app/api/lark/event`,mc=`https://quote-ai-troubleshooting-bot.vercel.app/api/lark/incidents`;function hc(){let{t:e,lang:t}=z(),[n,r]=(0,v.useState)(null),[i,a]=(0,v.useState)(``),[o,s]=(0,v.useState)(!1);(0,v.useEffect)(()=>{let e=!1;return(async()=>{try{let t=await(await fetch(`/api/lark/event`)).json();e||r(t)}catch(t){e||r({ok:!1,error:t instanceof Error?t.message:`unreachable`})}})(),()=>{e=!0}},[]);let c=async e=>{s(!0),a(``);try{let t=await(await fetch(`/api/lark/incidents`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({text:e})})).json();a(JSON.stringify(t,null,2))}catch(e){a(e instanceof Error?e.message:`smoke failed`)}finally{s(!1)}},l=t===`zh-Hant`,u=n?.bot;return(0,R.jsxs)(`div`,{className:`page lark-page`,children:[(0,R.jsxs)(`header`,{className:`page-head`,children:[(0,R.jsx)(`h2`,{children:e(`navLark`)}),(0,R.jsx)(`p`,{className:`page-sub`,children:e(`larkSub`)})]}),(0,R.jsxs)(`section`,{className:`lark-section`,children:[(0,R.jsx)(`h3`,{children:e(`larkStatusTitle`)}),(0,R.jsxs)(`ul`,{className:`lark-status-list`,children:[(0,R.jsxs)(`li`,{children:[e(`larkStatusWebhook`),`:`,` `,(0,R.jsx)(`code`,{className:n?.ok?`ok`:`bad`,children:n?.ok?`up`:n?.error||`…`})]}),(0,R.jsxs)(`li`,{children:[e(`larkStatusCreds`),`:`,` `,(0,R.jsx)(`code`,{className:n?.larkConfigured?`ok`:`bad`,children:n?.larkConfigured?`configured`:`missing LARK_APP_ID/SECRET`})]}),(0,R.jsxs)(`li`,{children:[`OpenAI:`,` `,(0,R.jsx)(`code`,{className:n?.hasOpenAI?`ok`:`bad`,children:n?.hasOpenAI?`ready`:`optional fallback = rules`})]}),(0,R.jsxs)(`li`,{children:[`Lark token:`,` `,(0,R.jsx)(`code`,{className:u?.tokenOk?`ok`:`bad`,children:u?.tokenOk?`ok`:u?.error||`…`})]}),(0,R.jsxs)(`li`,{children:[`Bot:`,` `,(0,R.jsx)(`code`,{className:u?.name?`ok`:`bad`,children:u?.name||`…`})]}),(0,R.jsxs)(`li`,{children:[l?`已加入會話：`:`Chats joined: `,(0,R.jsx)(`code`,{className:(u?.chatCount||0)>0?`ok`:`bad`,children:typeof u?.chatCount==`number`?u.chatCount:`…`}),(u?.chatNames||[]).length>0?` — ${u?.chatNames?.join(`, `)}`:``]}),(0,R.jsxs)(`li`,{children:[l?`事件送達 webhook：`:`Events reaching webhook: `,(0,R.jsx)(`code`,{className:n?.eventsDelivered?`ok`:`bad`,children:n?.eventsDelivered?`yes`:`none yet`})]})]}),n?.nextStep?(0,R.jsx)(`p`,{className:n.eventsDelivered?`muted`:`bad`,style:{whiteSpace:`pre-wrap`},children:n.nextStep}):null,n?.eventsDelivered?null:(0,R.jsxs)(`div`,{className:`lark-section`,style:{marginTop:`0.5rem`,padding:0,border:`none`},children:[(0,R.jsx)(`p`,{children:l?`目前伺服器已就緒，但飛書沒有把訊息推到 webhook——所以私聊沒有回覆。請在開放平台完成下方事件訂閱（最常見原因）。`:`Server is ready, but Feishu/Lark is not pushing messages to the webhook — that is why DMs stay silent. Fix Event Subscription in the Developer Console (most common cause):`}),(0,R.jsxs)(`ol`,{className:`lark-steps`,children:[(0,R.jsx)(`li`,{children:l?`事件訂閱 → 选择「将事件发送至开发者服务器」（不要用长连接）`:`Event Subscription → “Send events to developer’s server” (NOT long connection)`}),(0,R.jsxs)(`li`,{children:[`Request URL = `,(0,R.jsx)(`code`,{children:pc}),` → `,l?`保存并通过校验`:`Save & pass verification`]}),(0,R.jsx)(`li`,{children:l?`Encrypt Key 留空／关闭`:`Encrypt Key empty / OFF`}),(0,R.jsxs)(`li`,{children:[l?`已订阅`:`Subscribed:`,` `,(0,R.jsx)(`code`,{children:`im.message.receive_v1`})]}),(0,R.jsx)(`li`,{children:l?`发布应用版本后，再给机器人发 Hi`:`Publish the app version, then send Hi again`})]})]}),(n?.recentInbound||[]).length>0?(0,R.jsx)(`pre`,{className:`lark-smoke-out`,style:{maxHeight:180},children:JSON.stringify(n?.recentInbound,null,2)}):null,(0,R.jsxs)(`div`,{className:`lark-smoke-actions`,style:{marginTop:`0.75rem`},children:[u?.openDmFeishu?(0,R.jsx)(`a`,{className:`archive-btn`,href:u.openDmFeishu,target:`_blank`,rel:`noreferrer`,children:l?`飛書打開私聊`:`Open DM (Feishu)`}):null,u?.openDmLark?(0,R.jsx)(`a`,{className:`archive-btn`,href:u.openDmLark,target:`_blank`,rel:`noreferrer`,children:l?`Lark 打開私聊`:`Open DM (Lark)`}):null]}),(0,R.jsxs)(`p`,{className:`muted`,children:[l?`網頁版風險台保持不變。`:`The web risk desk stays fully available.`,` `,(0,R.jsx)(`a`,{href:`/#/investigate`,children:l?`打開 Investigate`:`Open Investigate`})]})]}),(0,R.jsxs)(`section`,{className:`lark-section`,children:[(0,R.jsx)(`h3`,{children:l?`開始對話`:`Start chatting`}),(0,R.jsxs)(`ol`,{className:`lark-steps`,children:[(0,R.jsxs)(`li`,{children:[l?`事件訂閱 Request URL 必須是：`:`Event subscription Request URL must be:`,` `,(0,R.jsx)(`code`,{children:pc}),l?`（Encrypt Key 關閉）`:` (Encrypt Key OFF)`]}),(0,R.jsxs)(`li`,{children:[l?`訂閱：`:`Subscribe:`,` `,(0,R.jsx)(`code`,{children:`im.message.receive_v1`}),`,`,` `,(0,R.jsx)(`code`,{children:`card.action.trigger`})]}),(0,R.jsx)(`li`,{children:l?`消息卡片请求网址（Card Request URL）也设为同一地址（或 /api/lark/card），否则点按钮会提示 Card callback isn’t configured。排查卡按钮：已完成此步／生成排查报告／结束归档／复盘清单。`:`Also set Card Request URL to the same host (or /api/lark/card). Otherwise taps show “Card callback isn’t configured”. Investigate card buttons: Step done / Generate report / Done / Review.`}),(0,R.jsx)(`li`,{children:l?`用上方按鈕打開私聊，或把「报价 AI排查助手」加進風險群，然後發送 hi / 你好 / help`:`Use the DM button above, or add “报价 AI排查助手” to a risk group, then send hi / 你好 / help`}),(0,R.jsx)(`li`,{children:l?`群聊請 @機器人；私聊可直接發。`:`In groups @ the bot; DMs work without @.`})]})]}),(0,R.jsxs)(`section`,{className:`lark-section`,children:[(0,R.jsx)(`h3`,{children:e(`larkCapabilitiesTitle`)}),(0,R.jsxs)(`ul`,{className:`lark-caps`,children:[(0,R.jsx)(`li`,{children:e(`larkCap1`)}),(0,R.jsx)(`li`,{children:e(`larkCap2`)}),(0,R.jsx)(`li`,{children:e(`larkCap3`)}),(0,R.jsx)(`li`,{children:e(`larkCap4`)}),(0,R.jsx)(`li`,{children:e(`larkCap5`)}),(0,R.jsx)(`li`,{children:e(`larkCap6`)}),(0,R.jsx)(`li`,{children:e(`larkCap7`)}),(0,R.jsx)(`li`,{children:e(`larkCap8`)})]})]}),(0,R.jsxs)(`section`,{className:`lark-section`,children:[(0,R.jsx)(`h3`,{children:e(`larkSmokeTitle`)}),(0,R.jsx)(`p`,{className:`muted`,children:e(`larkSmokeSub`)}),(0,R.jsxs)(`div`,{className:`lark-smoke-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:o,onClick:()=>c(l?`今天黄金行情怎么样`:`What are gold market trends today?`),children:l?`測市況`:`Test market`}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:o,onClick:()=>c(l?`investigate IDX-01 excluded，Mark 偏离 48bps`:`investigate IDX-01 excluded, Mark 48bps`),children:l?`測排查`:`Test investigate`}),(0,R.jsx)(`a`,{className:`muted`,href:mc,target:`_blank`,rel:`noreferrer`,children:`incidents API`})]}),i?(0,R.jsx)(`pre`,{className:`lark-smoke-out`,children:i}):null]})]})}var H={sampleRows:3e3,workColumns:64,numericReservoir:5e3,giantRowThreshold:3e3,maxAlertNameOptions:500,previewChars:800};H.sampleRows,H.sampleRows,H.workColumns,H.maxAlertNameOptions,H.giantRowThreshold;var gc=[{id:`threshold`,en:`Optimize thresholds`,zh:`优化阈值`},{id:`window`,en:`Optimize observation window`,zh:`优化观察窗口`},{id:`scan_freq`,en:`Optimize scan frequency`,zh:`优化扫描频率`},{id:`unmonitored`,en:`Discover unmonitored risks`,zh:`发现未监控风险`},{id:`false_positive`,en:`Cut false positives`,zh:`降低误报`},{id:`coverage`,en:`Improve alert coverage`,zh:`提升告警覆盖`}];function _c(e){let t=[],n=``,r=!1;for(let i=0;i<e.length;i++){let a=e[i];a===`"`?r&&e[i+1]===`"`?(n+=`"`,i++):r=!r:a===`,`&&!r?(t.push(n.trim()),n=``):n+=a}return t.push(n.trim()),t}function vc(){return{n:0,sum:0,min:1/0,max:-1/0,reservoir:[]}}function yc(e,t,n=H.numericReservoir){if(e.n+=1,e.sum+=t,t<e.min&&(e.min=t),t>e.max&&(e.max=t),e.reservoir.length<n)e.reservoir.push(t);else{let r=Math.floor(Math.random()*e.n);r<n&&(e.reservoir[r]=t)}}function bc(e,t){if(t.n<2||!Number.isFinite(t.min)||!Number.isFinite(t.max))return null;let n=t.reservoir.slice().sort((e,t)=>e-t);return{name:e,n:t.n,min:t.min,max:t.max,mean:t.sum/t.n,p50:Wc(n,.5),p90:Wc(n,.9),p99:Wc(n,.99)}}function xc(e,t,n,r){if(e.length<r){e.push(t);return}let i=Math.floor(Math.random()*n);i<r&&(e[i]=t)}var Sc=/^(alert|rule|name|value|threshold|label|valid|severity|ts|time|timestamp|price|mark|index|depth|spread|funding|告警|规则|阈值|门限|有效|标注|时间)/i;function Cc(e,t){if(e.length<=t)return{kept:e,methods:[],notes:[]};let n=e.filter(e=>Sc.test(e)),r=e.filter(e=>!Sc.test(e)),i=[...n,...r].slice(0,t);return{kept:i,methods:[`column_priority`],notes:[`Preprocess: kept ${i.length}/${e.length} columns (priority: alert/value/threshold/label/time + others)`]}}function wc(e,t){return e.map(e=>{let n={};for(let r of t)n[r]=e[r]??``;return n})}function Tc(e){let t=e.originalRowCount??e.rows.length,n=e.columns.length,r=[],i=[];e.streamNote&&(r.push(`stream_scan`),i.push(e.streamNote));let a=Cc(e.columns,H.workColumns);r.push(...a.methods),i.push(...a.notes);let o=a.kept,s=wc(e.rows,o),c=e.columnStats?.filter(e=>o.includes(e.name))||[];if(!c.length){let e=new Map;for(let t of o)e.set(t,vc());for(let t of s)for(let n of o){let r=Uc(t[n]||``);r!=null&&yc(e.get(n),r)}for(let t of o){let n=bc(t,e.get(t));n&&c.push(n)}}c.length&&(r.push(`numeric_summary`),i.push(`Preprocess: full-scan min/max/mean/P50/P90/P99 for ${c.length} numeric column(s)`));let l=t>H.giantRowThreshold||s.length>H.sampleRows,u=s;if(l&&s.length>H.sampleRows){let e=[];for(let t=0;t<s.length;t++)xc(e,s[t],t+1,H.sampleRows);u=e,r.push(`reservoir_sample`),i.push(`Preprocess: reservoir working set ${u.length.toLocaleString()} of ${t.toLocaleString()} rows (uniform) — analysis uses full-scan percentiles + this sample`)}return r.length>0||t>H.giantRowThreshold||n>H.workColumns||(r.push(`passthrough`),i.push(`Preprocess: full set fits in working memory — no downsample`)),{columns:o,rows:u,preprocess:{triggered:r[0]!==`passthrough`||t>H.giantRowThreshold,originalRowCount:t,scannedRowCount:t,keptRowCount:u.length,originalColCount:n,keptColCount:o.length,methods:[...new Set(r.filter(e=>e!==`passthrough`||r.length===1))],columnStats:c,notes:i}}}function Ec(e,t){let n=t!==`en`,r=[],i=[];for(let t of e){let e=t.preprocess;if((e?.triggered||e&&e.notes.length)&&e){r.push(n?`**${t.name}**：原始约 **${e.originalRowCount.toLocaleString()}** 行 × **${e.originalColCount}** 列 → 分析工作集 **${e.keptRowCount.toLocaleString()}** 行 × **${e.keptColCount}** 列；方法：${e.methods.join(`、`)||`passthrough`}。`:`**${t.name}**: raw ~**${e.originalRowCount.toLocaleString()}** rows × **${e.originalColCount}** cols → working set **${e.keptRowCount.toLocaleString()}** × **${e.keptColCount}**; methods: ${e.methods.join(`, `)||`passthrough`}.`);for(let t of e.notes)r.push(`- ${t}`);for(let a of e.columnStats.slice(0,6)){r.push(n?`- 数值列 \`${a.name}\`（n=${a.n.toLocaleString()}）：min=${U(a.min)} · P50=${U(a.p50)} · P90=${U(a.p90)} · P99=${U(a.p99)} · max=${U(a.max)} · mean=${U(a.mean)}`:`- Numeric \`${a.name}\` (n=${a.n.toLocaleString()}): min=${U(a.min)} · P50=${U(a.p50)} · P90=${U(a.p90)} · P99=${U(a.p99)} · max=${U(a.max)} · mean=${U(a.mean)}`);let e=a.max-a.min,o=a.p99-a.p50;Number.isFinite(e)&&e>0&&o/e>.4?i.push(n?`**${t.name}.${a.name}** 右尾偏厚（P99−P50 占全距 ${(o/e*100).toFixed(0)}%）— 阈值建议先试 **P90=${U(a.p90)}** 或 **P95≈${U(a.p90+(a.p99-a.p90)*.5)}**，再按误报／漏报回调。`:`**${t.name}.${a.name}** has a heavy right tail (P99−P50 is ${(o/e*100).toFixed(0)}% of range) — trial threshold at **P90=${U(a.p90)}** or mid P90–P99, then tune on FP/FN.`):a.n>=20&&i.push(n?`**${t.name}.${a.name}** 分布相对集中 — 可用 **P95 邻域（≈${U(a.p90)}–${U(a.p99)}）** 做门限 A/B，避免只看 max=${U(a.max)} 被极端值带偏。`:`**${t.name}.${a.name}** is relatively concentrated — A/B thresholds near **P90–P99 (${U(a.p90)}–${U(a.p99)})**; don’t anchor on max=${U(a.max)} alone.`)}}}return r.length||r.push(n?`未触发巨型数据预处理 — 工作集可直接全量画像。`:`No giant-data preprocess triggered — working set profiled in full.`),i.length||i.push(n?`补齐 value／threshold／标注列后，可对触发值分位数做阈值与误报联合优化。`:`After value/threshold/label columns are present, jointly tune thresholds on fire-value percentiles vs FP labels.`),{preprocessNotes:r,optimizeSuggestions:i}}function Dc(e,t){let n=[],r=e.replace(/^\uFEFF/,``),i=r.split(/\r?\n/).filter(e=>e.trim().length);if(!i.length)return{id:`csv_${Date.now()}`,name:t,kind:`csv`,sourceLabel:t,fetchedAt:Date.now(),columns:[],rows:[],rawPreview:r.slice(0,H.previewChars),rowCount:0,issues:[`CSV is empty`]};let a=_c(i[0]);a.length<1&&n.push(`No header columns detected`);let o=a.map((e,t)=>e||`col_${t+1}`),s=Cc(o,H.workColumns),c=s.kept,l=new Map;for(let e of c)l.set(e,vc());let u=[],d=0,f=0;for(let e=1;e<i.length;e++){let t=_c(i[e]);if(t.every(e=>!e)){f++;continue}d++;let n={};c.forEach(e=>{let r=o.indexOf(e);n[e]=r>=0?t[r]??``:``});for(let e of c){let t=Uc(n[e]||``);t!=null&&yc(l.get(e),t)}xc(u,n,d,H.sampleRows)}let p=[];for(let e of c){let t=bc(e,l.get(e));t&&p.push(t)}let m=Tc({columns:c,rows:u,originalRowCount:d,columnStats:p,streamNote:d>H.sampleRows?`Preprocess: streamed all ${d.toLocaleString()} CSV rows for aggregates; RAM working set ${u.length.toLocaleString()}`:void 0});for(let e of s.notes)m.preprocess.notes.includes(e)||m.preprocess.notes.unshift(e);for(let e of s.methods)m.preprocess.methods.includes(e)||m.preprocess.methods.unshift(e);return m.preprocess.originalColCount=o.length,!m.rows.length&&d===0&&n.push(`CSV has a header but no data rows`),{id:`csv_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:t,kind:`csv`,sourceLabel:t,fetchedAt:Date.now(),columns:m.columns,rows:m.rows,rawPreview:r.slice(0,H.previewChars),rowCount:m.rows.length,issues:n,preprocess:{...m.preprocess,triggered:m.preprocess.triggered||d>H.giantRowThreshold||o.length>H.workColumns,scannedRowCount:d,originalRowCount:d}}}async function Oc(e,t=e.name){if(typeof e.stream==`function`&&e.size>4e6)try{let n=e.stream().pipeThrough(new TextDecoderStream).getReader(),r=``,i=null,a=[],o=[],s=new Map,c=[],l=0,u=``;for(;;){let{done:e,value:t}=await n.read();if(e)break;r+=t,u.length<H.previewChars&&(u=(u+t).slice(0,H.previewChars));let d=r.split(/\r?\n/);r=d.pop()||``;for(let e of d){if(!e.trim())continue;if(!i){i=_c(e),a=i.map((e,t)=>e||`col_${t+1}`),o=Cc(a,H.workColumns).kept;for(let e of o)s.set(e,vc());continue}let t=_c(e);if(t.every(e=>!e))continue;l++;let n={};o.forEach(e=>{let r=a.indexOf(e);n[e]=r>=0?t[r]??``:``});for(let e of o){let t=Uc(n[e]||``);t!=null&&yc(s.get(e),t)}xc(c,n,l,H.sampleRows)}}if(r.trim()){if(i){let e=_c(r);if(!e.every(e=>!e)){l++;let t={};o.forEach(n=>{let r=a.indexOf(n);t[n]=r>=0?e[r]??``:``});for(let e of o){let n=Uc(t[e]||``);n!=null&&yc(s.get(e),n)}xc(c,t,l,H.sampleRows)}}else{i=_c(r),a=i.map((e,t)=>e||`col_${t+1}`),o=Cc(a,H.workColumns).kept;for(let e of o)s.set(e,vc())}}let d=[];for(let e of o){let t=bc(e,s.get(e));t&&d.push(t)}let f=Tc({columns:o,rows:c,originalRowCount:l,columnStats:d,streamNote:`Preprocess: streamed file “${t}” (${(e.size/1e6).toFixed(1)}MB) — scanned ${l.toLocaleString()} rows, working set ${c.length.toLocaleString()}`});return f.preprocess.originalColCount=a.length||o.length,{id:`csv_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:t,kind:`csv`,sourceLabel:t,fetchedAt:Date.now(),columns:f.columns,rows:f.rows,rawPreview:u,rowCount:f.rows.length,issues:[],preprocess:{...f.preprocess,triggered:!0,scannedRowCount:l,originalRowCount:l}}}catch{}return Dc(await e.text(),t)}function kc(e,t,n){let r=[],i=[],a=[],o=0,s=e=>{let t=e.filter(e=>e&&typeof e==`object`&&!Array.isArray(e));if(!t.length){r.push(`JSON array has no object rows`);return}o=t.length;let n=new Set,s=Math.min(t.length,500);for(let e=0;e<s;e++)Object.keys(t[e]).forEach(e=>n.add(e));a=[...n];let c=[];for(let e=0;e<t.length;e++){let n=t[e],r={};for(let e of a)r[e]=n[e]==null?``:String(n[e]).slice(0,4e3);xc(c,r,e+1,H.sampleRows)}i=c};if(Array.isArray(e))s(e);else if(e&&typeof e==`object`){let t=e,n=[`data`,`rows`,`items`,`records`,`alerts`,`list`,`result`].find(e=>Array.isArray(t[e]));if(n)s(t[n]);else{a=Object.keys(t);let e={};for(let n of a)e[n]=t[n]==null?``:String(t[n]);i=[e],o=1,r.push(`JSON root is a single object — treated as one row`)}}else r.push(`Unsupported JSON shape`);let c=Tc({columns:a,rows:i,originalRowCount:o||i.length}),l=``;try{l=typeof e==`string`?e.slice(0,600):JSON.stringify(e,(e,t)=>Array.isArray(t)&&t.length>20?t.slice(0,20):t).slice(0,600)}catch{l=``}return{id:`api_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:t,kind:`api`,sourceLabel:n,fetchedAt:Date.now(),columns:c.columns,rows:c.rows,rawPreview:l,rowCount:c.rows.length,issues:r,preprocess:c.preprocess}}function Ac(e){let t=new Map((e.preprocess?.columnStats||[]).map(e=>[e.name,e]));return e.columns.map(n=>{let r=e.rows.map(e=>(e[n]||``).trim()),i=r.filter(Boolean),a=i.map(e=>Number(String(e).replace(/,/g,``))).filter(e=>Number.isFinite(e)),o=new Set(i).size,s={name:n,nonEmpty:i.length,empty:r.length-i.length,unique:o,numericCount:a.length,sample:i.slice(0,5)},c=t.get(n);if(c)s.min=c.min,s.max=c.max,s.mean=c.mean,s.p50=c.p50,s.p90=c.p90,s.p99=c.p99,s.numericCount=Math.max(s.numericCount,c.n);else if(a.length>=2){let e=a.slice().sort((e,t)=>e-t);s.min=e[0],s.max=e[e.length-1],s.mean=a.reduce((e,t)=>e+t,0)/a.length,s.p50=Wc(e,.5),s.p90=Wc(e,.9),s.p99=Wc(e,.99)}return s})}function jc(e){return e.filter(e=>e.numericCount>=Math.max(3,Math.floor(e.nonEmpty*.5))).sort((e,t)=>t.numericCount-e.numericCount).slice(0,3)}function Mc(e){let t=[];for(let n of e){let e=Ac(n),r=jc(e);for(let e of r){let r=n.rows.map((t,r)=>{let i=Number(String(t[e.name]||``).replace(/,/g,``));if(!Number.isFinite(i))return null;let a=n.columns.find(n=>n!==e.name&&(t[n]||``).trim())||`#${r+1}`;return{label:String(t[a]||`#${r+1}`).slice(0,18),value:i}}).filter(Boolean).slice(0,24);r.length<2||t.push({id:`${n.id}_${e.name}`,title:`${n.name} · ${e.name}`,kind:r.length>=8?`line`:`bar`,labels:r.map(e=>e.label),values:r.map(e=>e.value)})}let i=e.filter(e=>e.unique>=2&&e.unique<=12&&e.numericCount<e.nonEmpty*.4).sort((e,t)=>e.unique-t.unique)[0];if(i){let e=new Map;for(let t of n.rows){let n=(t[i.name]||``).trim()||`(empty)`;e.set(n,(e.get(n)||0)+1)}let r=[...e.entries()].sort((e,t)=>t[1]-e[1]).slice(0,10);r.length>=2&&t.push({id:`${n.id}_cat_${i.name}`,title:`${n.name} · ${i.name} (count)`,kind:`bar`,labels:r.map(([e])=>e.slice(0,18)),values:r.map(([,e])=>e)})}}return t.slice(0,6)}var Nc=/^(alert[_\s-]?name|alert|rule|rule[_\s-]?name|name|告警名|告警名称|规则|规则名|metric|指标)$/i,Pc=/^(valid|is[_\s-]?valid|label|human[_\s-]?label|effective|是否有效|有效|标注|人工标注)$/i;function Fc(e,t){let n=t!==`en`;return e===`underlying`?n?`底层数据`:`Underlying data`:e===`alert_logs`?n?`告警日志`:`Alert logs`:n?`人工标注（是否有效）`:`Human labels (valid?)`}function Ic(e,t){let n=gc.find(t=>t.id===e);return n?t===`en`?n.en:n.zh:e}function Lc(e){let t=new Set;for(let n of e){let e=n.columns.filter(e=>Nc.test(e)),r=e.length?e:[];for(let e of n.rows){for(let n of r){let r=(e[n]||``).trim();r&&t.add(r.slice(0,80))}if(!r.length)for(let r of n.columns.slice(0,4)){let n=(e[r]||``).trim();n&&!/^-?\d+(\.\d+)?$/.test(n)&&n.length<=64&&t.add(n)}}}return[...t].sort((e,t)=>e.localeCompare(t)).slice(0,H.maxAlertNameOptions)}function Rc(e){return e.reduce((e,t)=>e+t.rowCount,0)}function zc(e,t){let n=t.trim().toLowerCase();return n?e.map(e=>{let r=e.columns.filter(e=>Nc.test(e));if(!r.length)return e;let i=e.rows.filter(e=>r.some(t=>(e[t]||``).trim().toLowerCase()===n));return i.length?{...e,rows:i,rowCount:i.length}:{...e,rows:[],rowCount:0,issues:[...e.issues,`No rows for alert "${t}"`]}}):e}function Bc(e,t){if(!e||!e.rowCount)return null;let n=e.columns.find(e=>Pc.test(e));if(!n)return t?`标注集 **${e.name}** 有 ${e.rowCount} 行，但未识别到「是否有效」列（valid / label / 有效…）。`:`Label set **${e.name}** has ${e.rowCount} rows, but no valid/label column detected.`;let r=0,i=0,a=0;for(let t of e.rows){let e=(t[n]||``).trim().toLowerCase();/^(1|true|yes|y|有效|true_positive|tp)$/i.test(e)?r++:/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(e)?i++:a++}return t?`人工标注列 **${n}**：有效 **${r}**／无效（误报） **${i}**／其他 **${a}**（共 ${e.rowCount}）。`:`Human label column **${n}**: valid **${r}** / invalid (FP) **${i}** / other **${a}** (n=${e.rowCount}).`}var Vc=/^(value|val|metric[_\s-]?value|trigger[_\s-]?value|observed|actual|gap|bps|deviation|dev|depth|spread|premium)$/i,Hc=/^(threshold|thresh|limit|cfg[_\s-]?threshold|config[_\s-]?threshold|配置阈值|阈值|门限)$/i;function Uc(e){let t=Number(String(e||``).replace(/,/g,``));return Number.isFinite(t)?t:null}function Wc(e,t){if(!e.length)return NaN;if(e.length===1)return e[0];let n=(e.length-1)*t,r=Math.floor(n),i=Math.ceil(n);if(r===i)return e[r];let a=n-r;return e[r]*(1-a)+e[i]*a}function U(e){if(!Number.isFinite(e))return`—`;let t=Math.abs(e);return t>=1e3?e.toFixed(1):t>=10?e.toFixed(2):t>=1?e.toFixed(3):e.toFixed(4)}function Gc(e,t){return e.find(e=>t.test(e))}function Kc(e,t){for(let n of e){let e=Gc(n.columns,t);if(!e)continue;let r=[];for(let t of n.rows){let n=Uc(t[e]||``);n!=null&&r.push(n)}if(r.length>=2)return{col:e,values:r}}return null}function qc(e){for(let t of e){let e=Gc(t.columns,Pc);if(!e)continue;let n=0,r=0,i=0;for(let a of t.rows){let t=(a[e]||``).trim().toLowerCase();/^(1|true|yes|y|有效|true_positive|tp)$/i.test(t)?n++:/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(t)?r++:i++}if(n+r+i>0)return{col:e,valid:n,invalid:r,other:i,total:n+r+i}}return null}function Jc(e,t,n){let r=[],i=[],a=new Map;for(let e of t){let t=Gc(e.columns,Nc),n=Gc(e.columns,Pc);if(t&&n)for(let r of e.rows){let e=(r[t]||``).trim().toLowerCase();if(!e)continue;let i=(r[n]||``).trim().toLowerCase();/^(1|true|yes|y|有效|true_positive|tp)$/i.test(i)?a.set(e,!0):/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(i)&&a.set(e,!1)}}for(let t of e){let e=Gc(t.columns,Nc);for(let o of t.rows){let t=Uc(o[n]||``);if(t==null)continue;let s=e?(o[e]||``).trim().toLowerCase():``;s&&a.has(s)&&(a.get(s)?r.push(t):i.push(t))}}return{tp:r,fp:i}}function Yc(e){let t=e.lang!==`en`,n=e.alertName.trim()?t?`告警「${e.alertName.trim()}」`:`alert “${e.alertName.trim()}”`:t?`全体告警`:`all alerts`,r=[],i=Kc(e.logs.length?e.logs:[...e.logs,...e.underlying],Vc),a=Kc([...e.logs,...e.underlying],Hc),o=qc(e.labels);if(!i&&!a)r.push(t?"**补齐字段后再调参** — 当前日志／底层中未识别到 `value`／`threshold` 列，无法给出数值阈值。**数据支持：** 可用列需包含 value/threshold（或 阈值／门限）。":"**Backfill columns before tuning** — no `value`/`threshold` columns detected.**Data:** need value/threshold (or 阈值) fields."),r.push(t?`**临时动作** — 先按人工标注误报率收紧触发条件（若有标注）；否则导出含触发值与配置阈值的告警日志后重跑。`:`**Interim** — tighten via human FP labels if present; otherwise re-export logs with trigger value + config threshold and re-run.`);else{let s=i?.values.slice().sort((e,t)=>e-t)||[],c=a?.values.slice().sort((e,t)=>e-t)||[],l=i?.col,u=a?.col,d=s.length,f=s[0],p=s[s.length-1],m=Wc(s,.5),h=Wc(s,.75),g=Wc(s,.9),_=Wc(s,.95),v=c.length?Wc(c,.5):NaN;if(c.length&&c[Math.floor(c.length/2)],s.length&&r.push(t?`**看触发值分布再定阈值** — 对 ${n} 的触发值（列 \`${l}\`，n=${d}）先用分位数：P50=${U(m)}，P75=${U(h)}，P90=${U(g)}，P95=${U(_)}（min=${U(f)}，max=${U(p)}）。**数据支持：** 来自告警日志／底层数值列 \`${l}\`。`:`**Anchor on fire-value percentiles** — for ${n}, column \`${l}\` (n=${d}): P50=${U(m)}, P75=${U(h)}, P90=${U(g)}, P95=${U(_)} (min=${U(f)}, max=${U(p)}).**Data:** numeric column \`${l}\` from logs/underlying.`),c.length&&s.length){let e=v,n=s.filter(t=>t>=e).length,i=s.filter(t=>t>=e&&t<e*1.05).length,a=Math.round(i/Math.max(1,s.length)*100),o=Wc(s.map(t=>(t-e)/Math.max(Math.abs(e),1e-9)).slice().sort((e,t)=>e-t),.5);if(a>=30||o<.08){let n=U(h);r.push(t?`**上调阈值（过敏）** — 将配置阈值从约 **${U(e)}**（列 \`${u}\` 中位）上调到约 **${n}**（触发值 P75），减少贴线误触发。**数据支持：** ${i}/${s.length}（${a}%）次触发仅超出阈值 <5%；中位相对余量 ${(o*100).toFixed(1)}%。`:`**Raise threshold (too sensitive)** — move config ~**${U(e)}** (median \`${u}\`) up to ~**${n}** (P75 of fire values).**Data:** ${i}/${s.length} (${a}%) fires within <5% of threshold; median relative slack ${(o*100).toFixed(1)}%.`)}else if(o>.5&&n===s.length){let n=U(Math.max(e,m));r.push(t?`**核对是否过宽** — 当前阈值约 **${U(e)}**，但触发值中位余量 ${(o*100).toFixed(0)}%，多数事件远超门限；若漏报可接受可维持，否则可试探收到 **${n}**（P50）并观察召回。**数据支持：** 阈值列 \`${u}\` n=${c.length}；触发值相对余量中位 ${(o*100).toFixed(1)}%。`:`**Check if too loose** — threshold ~**${U(e)}** but median slack ${(o*100).toFixed(0)}%; keep if misses OK, else trial **${n}** (P50) and watch recall.**Data:** \`${u}\` n=${c.length}; median relative slack ${(o*100).toFixed(1)}%.`)}else r.push(t?`**阈值与触发值基本匹配** — 配置中位阈值 **${U(e)}**（\`${u}\`）相对触发值余量中位 ${(o*100).toFixed(1)}%；可微调 ±5–10% 做 A/B。**数据支持：** 触发值 n=${s.length}，阈值样本 n=${c.length}。`:`**Threshold roughly aligned** — median config **${U(e)}** (\`${u}\`) vs fire values; median slack ${(o*100).toFixed(1)}%; A/B ±5–10%.**Data:** values n=${s.length}, threshold samples n=${c.length}.`)}else s.length&&!c.length&&r.push(t?`**写入明确配置阈值** — 日志仅有触发值、无阈值列；建议后管将阈值设为 **${U(g)}**（P90）作初值，再按误报／漏报回调。**数据支持：** 仅 \`${l}\` 可算分位；缺 threshold／阈值 列。`:`**Set an explicit config threshold** — only fire values present; start admin threshold at **${U(g)}** (P90), then tune on FP/FN.**Data:** \`${l}\` percentiles only; no threshold column.`);if(o&&o.total>0){let n=o.invalid/Math.max(1,o.valid+o.invalid),a=Math.round(n*100);if(i){let{tp:n,fp:s}=Jc(e.logs,e.labels,i.col),c=n.slice().sort((e,t)=>e-t),l=s.slice().sort((e,t)=>e-t);if(c.length>=2&&l.length>=1){let e=Wc(l,.9),n=Wc(c,.1),i=Wc(c,.25),s=U(e<=i?(e+i)/2:Math.max(e,n));r.push(t?`**按有效／误报分离阈值** — 建议阈值设为 **${s}**（优先抬过误报团簇 P90=${U(e)}，并参考有效值 P10=${U(n)}／P25=${U(i)}）。**数据支持：** 标注列 \`${o.col}\` 有效 ${o.valid}／误报 ${o.invalid}（误报率 ${a}%）；误报触发值 n=${l.length}；有效触发值 n=${c.length}。`:`**Separate TP/FP with the cut** — set threshold to **${s}** (clear FP cluster P90=${U(e)}; TP P10=${U(n)} / P25=${U(i)}).**Data:** labels \`${o.col}\` valid ${o.valid} / FP ${o.invalid} (FP rate ${a}%); FP values n=${l.length}; TP n=${c.length}.`)}else r.push(t?`**结合误报率收紧** — 人工标注误报率 **${a}%**（有效 ${o.valid}／误报 ${o.invalid}，列 \`${o.col}\`）。若 >30%，将阈值至少上调到触发值 **P75=${U(h)}** 后再复盘。**数据支持：** 标注样本 n=${o.total}；触发值 P75=${U(h)}。`:`**Tighten using FP rate** — human FP rate **${a}%** (valid ${o.valid} / FP ${o.invalid}, col \`${o.col}\`). If >30%, raise at least to fire-value **P75=${U(h)}** then re-review.**Data:** labels n=${o.total}; value P75=${U(h)}.`)}else r.push(t?`**按误报率定性调参** — 标注误报率 **${a}%**（\`${o.col}\`：有效 ${o.valid}／误报 ${o.invalid}）。缺触发值列时，先对误报主导规则统一上调 10–20% 配置阈值。**数据支持：** 仅标注集 n=${o.total}。`:`**Qualitative tighten from FP rate** — FP **${a}%** (\`${o.col}\`: valid ${o.valid} / FP ${o.invalid}). Without value column, raise config 10–20% on FP-heavy rules.**Data:** labels only n=${o.total}.`)}else r.push(t?`**补人工标注以验证** — 尚无「是否有效」标注；上述分位建议为暂定。标注 ≥30 条后再用有效／误报分布锁定阈值。**数据支持：** 人工标注槽为空或缺少 valid/有效 列。`:`**Add human labels to validate** — no validity labels yet; percentile suggestions are provisional. Label ≥30 rows then lock via TP/FP split.**Data:** human-label slot empty or missing valid column.`);if(e.underlying.some(e=>e.rowCount>0)&&s.length){let n=Kc(e.underlying,Vc);if(n&&n.values.length>=5){let e=Wc(n.values.slice().sort((e,t)=>e-t),.99);r.push(t?`**与底层分布对齐** — 底层列 \`${n.col}\` P99=${U(e)}（n=${n.values.length}）。若告警阈值远低于底层 P99，易在正常噪声带误报；建议阈值 ≥ max(告警触发 P75, 底层 P99×0.9)。**数据支持：** 底层 \`${n.col}\` vs 告警触发 \`${l}\`。`:`**Align with underlying distribution** — underlying \`${n.col}\` P99=${U(e)} (n=${n.values.length}). Thresholds far below underlying P99 false-fire in noise; prefer ≥ max(alert P75, underlying P99×0.9).**Data:** underlying \`${n.col}\` vs alert \`${l}\`.`)}}r.push(t?`**落地步骤** — ① 在后管把该规则阈值改为建议值；② 灰度 24–72h；③ 对比告警量、误报率、漏报投诉；④ 有回归则回滚并记录。**数据支持：** 变更前后各用同一套日志＋标注口径复跑本页。`:`**Rollout** — ① set admin threshold to the suggested value; ② canary 24–72h; ③ compare volume / FP / miss complaints; ④ roll back if regresses.**Data:** re-run this page with the same log+label schema before/after.`)}return[t?`### 优化阈值（${n}）`:`### Optimize thresholds (${n})`,...r.map(e=>`- ${e}`)].join(`
`)}function Xc(e,t,n){let r=n.alertName?t?`针对告警「${n.alertName}」`:`For alert “${n.alertName}”`:t?`在全体告警范围`:`Across all alerts`;switch(e){case`threshold`:return Yc({logs:n.logs,underlying:n.underlying,labels:n.labels,alertName:n.alertName,lang:n.lang});case`window`:return t?`${r}：评估观察窗口是否导致漏报（窗口过短）或粘滞告警（窗口过长）；建议用事件间距分布重估窗口。`:`${r}: check if the observation window causes misses (too short) or sticky alerts (too long); re-estimate from inter-event gaps.`;case`scan_freq`:return t?`${r}：对比底层采样频率与扫描频率；若底层变化快于扫描，建议提高扫描或改事件驱动；反之可降频减噪。`:`${r}: compare underlying sample rate vs scan cadence; raise scan / go event-driven if series moves faster; else lower cadence to cut noise.`;case`unmonitored`:return t?`${r}：在底层字段中找告警日志未覆盖的异常形态（长尾尖刺、单源失效、费率突变等），输出「建议新增监控」清单。`:`${r}: find underlying anomalies not covered by alert logs (tail spikes, single-source loss, funding jumps) and list “suggested new monitors”.`;case`false_positive`:return t?`${r}：${n.hasLabels?`用人工标注直接算精确率／误报率`:`无标注时用短时重复触发与自愈回落作误报代理`}，优先收紧误报主导的规则。`:`${r}: ${n.hasLabels?`compute precision/FP from labels`:`proxy FP via short burst+self-heal without labels`}; tighten FP-dominated rules first.`;case`coverage`:return t?`${r}：对照底层风险维度与现有告警规则覆盖，标出缺口（品种／时段／源／指标）。`:`${r}: map underlying risk dimensions vs current rules; mark coverage gaps (symbol / session / source / metric).`;default:return``}}function Zc(e,t){let n=[],r=[];for(let i of e){let e=i.slot?Fc(i.slot,t?`zh-Hant`:`en`):null,a=Ac(i);n.push(t?`${e?`【${e}】`:``}数据集 **${i.name}**（${i.kind} · ${i.sourceLabel}）：**${i.rowCount}** 行 × **${i.columns.length}** 列；列：${i.columns.slice(0,12).join(`, `)}${i.columns.length>12?`…`:``}`:`${e?`[${e}] `:``}Dataset **${i.name}** (${i.kind} · ${i.sourceLabel}): **${i.rowCount}** rows × **${i.columns.length}** cols; columns: ${i.columns.slice(0,12).join(`, `)}${i.columns.length>12?`…`:``}`);for(let e of a.slice(0,8))if(e.empty>0){let n=Math.round(e.empty/Math.max(1,e.empty+e.nonEmpty)*100);n>=20&&r.push(t?`${i.name}.${e.name} 空值约 **${n}%**（${e.empty}/${e.empty+e.nonEmpty}）`:`${i.name}.${e.name} ~**${n}%** empty (${e.empty}/${e.empty+e.nonEmpty})`)}for(let e of i.issues)r.push(`${i.name}: ${e}`)}return{readback:n,dataIssues:r}}function Qc(e){let{zh:t}=e;return[`# ${e.title}`,``,...e.pathSteps?.length?[t?`## 排查路径`:`## Investigation path`,...e.pathSteps.map(e=>`- ${e}`),``]:[],t?`## 数据预处理（Agent）`:`## Data preprocessing (agent)`,...e.preprocessNotes?.length?e.preprocessNotes.map(e=>e.startsWith(`-`)||e.startsWith(`**`)?e:`- ${e}`):[t?`- 未触发`:`- none`],``,t?`## 我读到了什么`:`## What I read`,...e.readback.map(e=>`- ${e}`),``,t?`## 图表`:`## Charts`,e.charts.length?e.charts.map(e=>`- ${e.title}: ${e.labels.length} points (${e.kind})`).join(`
`):t?`- （无可绘制数值／类别列）`:`- (no plottable numeric/category columns)`,``,t?`## 分析结论`:`## Answer`,e.answer,``,t?`## 优化建议`:`## Optimization suggestions`,...e.optimizeSuggestions?.length?e.optimizeSuggestions.map(e=>e.startsWith(`-`)||e.startsWith(`**`)?`- ${e.replace(/^-+\s*/,``)}`:`- ${e}`):[t?`- （暂无）`:`- (none)`],``,t?`## 数据问题`:`## Data issues`,...e.dataIssues.length?e.dataIssues.map(e=>`- ${e}`):[t?`- 无`:`- none`],``,t?`## 假设`:`## Assumptions`,...e.assumptions.map(e=>`- ${e}`),``,t?`生成时间：${new Date().toISOString()}`:`Generated: ${new Date().toISOString()}`].join(`
`)}function $c(e){let t=e.lang!==`en`,{readback:n,dataIssues:r}=Zc(e.datasets,t);e.datasets.length||r.push(t?`未提供任何 CSV 或 API 数据。`:`No CSV or API data provided.`);let{preprocessNotes:i,optimizeSuggestions:a}=Ec(e.datasets,e.lang),o=Mc(e.datasets),s=[t?`CSV 首行视为表头；数值列按可解析数字统计；API JSON 优先取 data/rows/items 等数组字段。`:`CSV first row is treated as header; numeric stats use parseable numbers; JSON prefers data/rows/items arrays.`,t?`预处理 Agent 对每一行做全量扫描（min/max/P50/P90/P99），仅把 RAM 工作集做水库抽样供图表／推理。`:`Preprocess agent full-scans every row (min/max/P50/P90/P99); only the RAM working set is reservoir-sampled for charts/reasoning.`,t?`图表最多画 24 点／10 类；分位数来自全量扫描的数值水库估计。`:`Charts draw ≤24 points / ≤10 categories; percentiles are estimated from the full-scan numeric reservoir.`];e.question.trim()||s.push(t?`未提供具体问题 — 给出数据概览与明显质量问题。`:`No question provided — overview + data-quality notes only.`);let c=e.question.trim(),l=e.datasets.reduce((e,t)=>e+(t.preprocess?.originalRowCount||t.rowCount),0),u=e.datasets.reduce((e,t)=>e+t.rowCount,0),d=[];c?d.push(t?`针对问题「${c.slice(0,200)}」：基于 **${e.datasets.length}** 个数据集（原始约 **${l.toLocaleString()}** 行 → 工作集 **${u.toLocaleString()}** 行）完成审阅。`:`For “${c.slice(0,200)}”: reviewed **${e.datasets.length}** dataset(s) (raw ~**${l.toLocaleString()}** rows → working set **${u.toLocaleString()}**).`):d.push(t?`已完成摄入、预处理与画像。请补充具体分析问题以得到更定向的结论。`:`Ingest + preprocess + profiling complete. Add a concrete question for a directed conclusion.`),d.push(t?`**预处理说明：** 见下方「数据预处理（Agent）」——若触发了抽样／分位数汇总，结论基于工作集 + 扫描窗口统计，并已据此给出优化建议。`:`**Preprocess:** see “Data preprocessing (agent)” below — if sampling/percentile summaries ran, conclusions use the working set + scan-window stats, with optimization suggestions derived from them.`);let f=[c,...e.datasets.flatMap(e=>e.columns),...e.datasets.flatMap(e=>e.rows.slice(0,20).flatMap(e=>Object.values(e)))].join(`
`).toLowerCase();/alert|告警|报警|阈值|threshold|severity|p0|p1/.test(f)&&d.push(t?`数据中出现告警／阈值相关字段。建议核对：触发条件是否过宽、是否与后管配置一致、是否存在重复告警或时钟漂移。`:`Alert/threshold-like fields are present. Check: trigger width, admin-config alignment, duplicate fires, and clock skew.`),/depth|深度|spread|价差|mark|index|funding/.test(f)&&d.push(t?`见到盘口／指数／资金费率类字段 — 分析时应同时看绝对阈值与相对波动（相对自身均值／友商）。`:`Book/index/funding-like fields found — prefer relative (vs own mean / peers) alongside absolute thresholds.`),r.length?d.push(t?`在修复下方 **数据问题** 之前，结论应标为暂定。`:`Conclusions are provisional until the **data issues** below are addressed.`):d.push(t?`未发现严重空值／结构问题；可在图表与分位数建议上进一步细化。`:`No severe emptiness/structure issues; charts and percentile suggestions can support a deeper follow-up.`);let p=d.join(`

`);return{readback:n,charts:o,answer:p,dataIssues:r,assumptions:s,preprocessNotes:i,optimizeSuggestions:a,reportMarkdown:Qc({zh:t,title:t?`通用分析报告`:`General analysis report`,readback:n,charts:o,answer:p,dataIssues:r,assumptions:s,preprocessNotes:i,optimizeSuggestions:a})}}function el(e){let t=e.lang!==`en`,n=zc(e.datasets,e.alertName),{readback:r,dataIssues:i}=Zc(n,t),a={underlying:n.filter(e=>e.slot===`underlying`),alert_logs:n.filter(e=>e.slot===`alert_logs`),human_labels:n.filter(e=>e.slot===`human_labels`)},o=a.underlying.some(e=>e.rowCount>0),s=a.alert_logs.some(e=>e.rowCount>0),c=a.human_labels.some(e=>e.rowCount>0);o||tl(t,i,`underlying`),s||tl(t,i,`alert_logs`),c||tl(t,i,`human_labels`);for(let e of a.human_labels){let n=Bc(e,t);n&&r.push(n)}let{preprocessNotes:l,optimizeSuggestions:u}=Ec(n,e.lang),d=Mc(n),f=e.directions.length>0?e.directions:[`threshold`,`false_positive`],p=t?[`摄入：底层数据／告警日志／人工标注（至少一项）`,`预处理 Agent：巨型数据 → 抽样 + min/max/P50/P90/P99`,e.alertName?`锁定告警名称：${e.alertName}`:`未指定告警名称 — 按全体规则汇总`,`选定优化方向：${f.map(e=>Ic(e,`zh-Hant`)).join(`、`)}`,`画像字段质量并画图`,`按方向输出建议，并说明预处理与优化建议`]:[`Ingest: underlying / alert logs / human labels (≥1)`,`Preprocess agent: giant data → sample + min/max/P50/P90/P99`,e.alertName?`Focus alert: ${e.alertName}`:`No alert name — aggregate across rules`,`Directions: ${f.map(e=>Ic(e,`en`)).join(`, `)}`,`Profile quality + charts`,`Emit direction recommendations; declare preprocess + optimization suggestions`],m=[t?`三槽位均可选，但至少一项有数据才继续；缺槽会在「数据问题」中标明，结论标为暂定。`:`All three slots are optional, but ≥1 dataset is required; missing slots are flagged and conclusions stay provisional.`,t?`告警名称按下拉所选过滤（匹配 alert/rule/告警名 等列）；未选则分析全体。`:`Alert name filters rows via alert/rule/name columns when set; otherwise all rows are used.`,t?`未勾选优化方向时，默认按「优化阈值 + 降低误报」路径执行。`:`If no directions are checked, default path is threshold + false-positive reduction.`,t?`每一行都参与预处理扫描；分位数来自全量扫描水库，行级推理用工作集样本。`:`Every row participates in the preprocess scan; percentiles come from the full-scan reservoir, row-level reasoning uses the working-set sample.`],h={hasUnderlying:o,hasLogs:s,hasLabels:c,alertName:e.alertName.trim(),logs:a.alert_logs,underlying:a.underlying,labels:a.human_labels,lang:e.lang},g=n.reduce((e,t)=>e+(t.preprocess?.originalRowCount||t.rowCount),0),_=n.reduce((e,t)=>e+t.rowCount,0),v=[t?`按排查路径完成告警优化审阅（有效集 **${n.filter(e=>e.rowCount).length}**；原始约 **${g.toLocaleString()}** 行 → 工作集 **${_.toLocaleString()}** 行）。`:`Completed alert-optimize review (**${n.filter(e=>e.rowCount).length}** active sets; raw ~**${g.toLocaleString()}** → working set **${_.toLocaleString()}** rows).`];v.push(t?`**预处理说明：** 见「数据预处理（Agent）」；阈值／误报建议会结合扫描得到的分位数与抽样行。`:`**Preprocess:** see “Data preprocessing (agent)”; threshold/FP suggestions incorporate scan-window percentiles and sampled rows.`),e.notes.trim()&&v.push(t?`附加说明：「${e.notes.trim().slice(0,240)}」`:`Operator notes: “${e.notes.trim().slice(0,240)}”`);for(let e of f)v.push(Xc(e,t,h));o&&s&&c||v.push(t?`当前并非三槽齐全 — 建议补齐缺失源后再固化阈值／窗口／频率变更（业务确认）。`:`Not all three slots are present — backfill missing sources before locking threshold/window/cadence changes (business sign-off).`);let y=v.join(`

`);return{readback:r,charts:d,answer:y,dataIssues:i,assumptions:m,preprocessNotes:l,optimizeSuggestions:u,reportMarkdown:Qc({zh:t,title:t?`告警优化分析报告`:`Alert optimization report`,readback:r,charts:d,answer:y,dataIssues:i,assumptions:m,preprocessNotes:l,optimizeSuggestions:u,pathSteps:p})}}function tl(e,t,n){let r=Fc(n,e?`zh-Hant`:`en`);t.push(e?`未提供「${r}」— 相关结论将受限。`:`Missing “${r}” — related conclusions are limited.`)}function nl(e,t=`general`){let n=e!==`en`;return t===`alert_optimize`?[{id:`ingest`,label:n?`摄入三槽数据源`:`Ingest three data slots`,state:`pending`},{id:`preprocess`,label:n?`预处理巨型数据（抽样／分位数）`:`Preprocess giant data (sample / percentiles)`,state:`pending`},{id:`scope`,label:n?`锁定告警名称与优化方向`:`Scope alert name & directions`,state:`pending`},{id:`profile`,label:n?`画像字段与质量`:`Profile fields & quality`,state:`pending`},{id:`chart`,label:n?`构建图表`:`Build charts`,state:`pending`},{id:`path`,label:n?`沿排查路径推理`:`Reason along investigation path`,state:`pending`},{id:`draft`,label:n?`整理结论、预处理说明与优化建议`:`Draft answer, preprocess notes & suggestions`,state:`pending`}]:[{id:`ingest`,label:n?`摄入 CSV／API 数据`:`Ingest CSV / API data`,state:`pending`},{id:`preprocess`,label:n?`预处理巨型数据（抽样／分位数）`:`Preprocess giant data (sample / percentiles)`,state:`pending`},{id:`profile`,label:n?`画像字段与质量`:`Profile fields & quality`,state:`pending`},{id:`chart`,label:n?`构建图表`:`Build charts`,state:`pending`},{id:`reason`,label:n?`审阅问题并推理`:`Review question & reason`,state:`pending`},{id:`draft`,label:n?`整理结论、预处理说明与优化建议`:`Draft answer, preprocess notes & suggestions`,state:`pending`}]}function rl(e){let t=e.lang!==`en`,n=e.datasets.map(t=>`- [${t.slot?Fc(t.slot,e.lang):t.kind}] ${t.name}: ${t.rowCount}×${t.columns.length} cols=${t.columns.slice(0,10).join(`,`)}`);return[t?`模式：${e.mode===`alert_optimize`?`告警优化`:`通用分析`}`:`Mode: ${e.mode}`,e.alertName?t?`告警名：${e.alertName}`:`Alert: ${e.alertName}`:``,e.directions?.length?t?`方向：${e.directions.map(e=>Ic(e,`zh-Hant`)).join(`、`)}`:`Directions: ${e.directions.map(e=>Ic(e,`en`)).join(`, `)}`:``,e.question?.trim()?t?`原问题：${e.question.trim().slice(0,240)}`:`Question: ${e.question.trim().slice(0,240)}`:``,t?`## 数据集`:`## Datasets`,...n,t?`## 既有结论（截断）`:`## Prior conclusion (truncated)`,e.result.answer.slice(0,3500),t?`## 数据问题`:`## Data issues`,...e.result.dataIssues.slice(0,12).map(e=>`- ${e}`)||[`-`],t?`## 假设`:`## Assumptions`,...e.result.assumptions.slice(0,8).map(e=>`- ${e}`)].filter(Boolean).join(`
`)}function il(e){let t=e.lang!==`en`,n=e.question.trim(),r=n.toLowerCase(),i=[];if(/阈值|threshold|上调|下调|p75|p90|分位/i.test(n)){let n=Yc({logs:e.datasets.filter(e=>e.slot===`alert_logs`||!e.slot),underlying:e.datasets.filter(e=>e.slot===`underlying`),labels:e.datasets.filter(e=>e.slot===`human_labels`),alertName:e.alertName||``,lang:e.lang});i.push(t?`按你的追问，我重新整理了 **优化阈值** 要点：`:`Re-focused **threshold optimize** bullets for your follow-up:`),i.push(n)}else if(/误报|false\s*pos|fp|有效|标注|label/i.test(r)){let n=e.datasets.filter(e=>e.slot===`human_labels`);if(!n.length)i.push(t?`- **缺标注数据** — 请在「人工标注」槽补 CSV／API 后再问误报率。**数据支持：** 当前 human_labels 槽为空。`:`- **Missing labels** — add CSV/API to the human-labels slot.**Data:** human_labels slot empty.`);else{for(let e of n){let n=Bc(e,t);n&&i.push(`- ${n}`)}i.push(t?`- **下一步** — 若误报率偏高，回到「优化阈值」方向，按误报团簇上调门限；或勾选「降低误报」再分析。`:`- **Next** — if FP rate is high, re-run with threshold direction to raise past FP clusters, or enable “cut false positives”.`)}}else if(/图|chart|分布|趋势/i.test(n)){i.push(t?`当前报告含 **${e.result.charts.length}** 张图（最多抽样 24 点／10 类）。若需更细分布，请缩小告警名称或减少行数后重跑分析。`:`Report has **${e.result.charts.length}** chart(s) (≤24 points / 10 categories). Narrow alert name or trim rows, then re-analyze for finer plots.`);for(let t of e.result.charts.slice(0,4))i.push(`- ${t.title}: ${t.labels.slice(0,4).join(`, `)}…`)}else if(/假设|assumption|数据问题|issue|缺口|缺失/i.test(r)){i.push(t?`**数据问题：**`:`**Data issues:**`);for(let t of e.result.dataIssues.slice(0,10))i.push(`- ${t}`);e.result.dataIssues.length||i.push(t?`- 无`:`- none`),i.push(t?`**假设：**`:`**Assumptions:**`);for(let t of e.result.assumptions.slice(0,10))i.push(`- ${t}`)}else{let r=e.result.answer.split(`
`).filter(e=>e.trim()).filter(e=>n.replace(/[?？。！!]/g,` `).split(/\s+/).filter(e=>e.length>=2).some(t=>e.toLowerCase().includes(t.toLowerCase())));if(i.push(t?`基于上一轮结论继续回答（本地规则；接上 LLM 后可做更深推理）：`:`Continuing from the prior conclusion (local rules; LLM enables deeper reasoning):`),r.length)for(let e of r.slice(0,6))i.push(e.startsWith(`-`)?e:`- ${e}`);else i.push(t?`- 上一轮结论摘要：${e.result.answer.replace(/\s+/g,` `).slice(0,420)}…`:`- Prior answer digest: ${e.result.answer.replace(/\s+/g,` `).slice(0,420)}…`),i.push(t?`- 可追问：阈值怎么改、误报率、某告警名、数据缺口、落地步骤。`:`- You can ask: how to change thresholds, FP rate, a specific alert, data gaps, rollout steps.`)}return i.push(t?`
_追问不会改动已摄入数据；若要换数据源或方向，请调整上方输入后重新点「分析」。_`:`
_Follow-ups do not mutate ingested data; change inputs above and click Analyze to refresh the base report._`),i.join(`
`)}function al(e,t,n){if(!t.length)return e;let r=n!==`en`,i=[e,``,r?`## 追问对话`:`## Follow-up chat`,``];for(let e of t){let t=e.role===`user`?r?`用户`:`User`:r?`助手`:`Assistant`;i.push(`### ${t}`),i.push(e.content),i.push(``)}return i.join(`
`)}function ol({chart:e}){let t=Math.max(...e.values,1),n=e.values.length;if(e.kind===`line`&&n>=2){let r=e.values.map((e,r)=>`${28+r*304/Math.max(1,n-1)},${112-e/t*84}`).join(` `);return(0,R.jsxs)(`svg`,{className:`ao-chart`,viewBox:`0 0 360 140`,role:`img`,"aria-label":e.title,children:[(0,R.jsx)(`polyline`,{fill:`none`,stroke:`currentColor`,strokeWidth:`2`,points:r}),e.values.map((e,r)=>{let i=28+r*304/Math.max(1,n-1),a=112-e/t*84;return(0,R.jsx)(`circle`,{cx:i,cy:a,r:`2.5`,fill:`currentColor`},r)})]})}let r=304/Math.max(1,n);return(0,R.jsx)(`svg`,{className:`ao-chart`,viewBox:`0 0 360 140`,role:`img`,"aria-label":e.title,children:e.values.map((e,n)=>{let i=e/t*84,a=28+n*r+2,o=112-i;return(0,R.jsx)(`rect`,{x:a,y:o,width:Math.max(2,r-4),height:i,rx:`2`,fill:`currentColor`,opacity:.75},n)})})}async function sl(e,t){let n=(Ds().proxyBase||`https://quote-ai-troubleshooting-bot.vercel.app`).replace(/\/$/,``),r={};if(t.trim())try{r=JSON.parse(t)}catch{return{text:``,json:null,error:`API headers must be valid JSON object`}}let i=typeof localStorage<`u`&&localStorage.getItem(`vex_desk_token`)||``,a=await fetch(`${n}/api/alert-optimize`,{method:`POST`,headers:{"content-type":`application/json`,...i?{"x-desk-token":i}:{}},body:JSON.stringify({action:`fetch`,url:e,headers:r})}),o=await a.json();return!a.ok||o.ok===!1?{text:``,json:null,error:o.error||`HTTP ${a.status}`}:{text:o.text||``,json:o.json??null,truncated:!!o.truncated}}var cl={paste:``,pasteName:``,apiUrl:``,apiHeaders:`{}`,apiName:``},ll=[`underlying`,`alert_logs`,`human_labels`];function ul(){let{t:e,lang:t}=z(),n=t===`en`?`en`:`zh-Hant`,[r,i]=(0,v.useState)(`alert_optimize`),[a,o]=(0,v.useState)([]),[s,c]=(0,v.useState)(``),[l,u]=(0,v.useState)(`pasted.csv`),[d,f]=(0,v.useState)(``),[p,m]=(0,v.useState)(`{}`),[h,g]=(0,v.useState)(`CFD Pricing API`),[_,y]=(0,v.useState)(``),[b,x]=(0,v.useState)({underlying:[],alert_logs:[],human_labels:[]}),[S,C]=(0,v.useState)({underlying:{...cl,pasteName:`underlying.csv`,apiName:`Underlying API`},alert_logs:{...cl,pasteName:`alert-logs.csv`,apiName:`Alert logs API`},human_labels:{...cl,pasteName:`labels.csv`,apiName:`Labels API`}}),[w,T]=(0,v.useState)(``),[E,D]=(0,v.useState)([`threshold`]),[O,ee]=(0,v.useState)(``),[k,A]=(0,v.useState)(()=>nl(n,`alert_optimize`)),[te,ne]=(0,v.useState)(!1),[j,re]=(0,v.useState)(null),[ie,ae]=(0,v.useState)([]),[oe,se]=(0,v.useState)(``),[ce,le]=(0,v.useState)(!1),[ue,de]=(0,v.useState)(!1),[fe,pe]=(0,v.useState)(``),me=(0,v.useMemo)(()=>[...b.underlying,...b.alert_logs,...b.human_labels],[b]),he=(0,v.useMemo)(()=>Lc(me),[me]),M=(0,v.useCallback)((e,t)=>{A(n=>n.map(n=>n.id===e?{...n,...t}:n))},[]),ge=e=>{i(e),re(null),ae([]),se(``),pe(``),A(nl(n,e))},_e=(e,t)=>({...e,slot:t,name:e.name||Fc(t,n)}),N=async(e,t)=>{if(!e?.length)return;pe(``);let n=[];for(let r of Array.from(e))try{let e=await Oc(r,r.name);n.push(t?_e(e,t):e)}catch(e){pe(e instanceof Error?e.message:String(e))}n.length&&(t?x(e=>({...e,[t]:[...e[t],...n]})):o(e=>[...e,...n]))},P=e=>{if(e){let t=S[e],n=t.paste.trim();if(!n)return;pe(``);let r=t.pasteName.trim()||`${e}.csv`;x(t=>({...t,[e]:[...t[e],_e(Dc(n,r),e)]})),C(t=>({...t,[e]:{...t[e],paste:``}}));return}let t=s.trim();if(!t)return;pe(``);let n=l.trim()||`pasted.csv`;o(e=>[...e,Dc(t,n)]),c(``)},ve=async t=>{let r=(t?S[t].apiUrl:d).trim();if(!r)return;pe(``);let i=t?S[t].apiHeaders:p,a=t?S[t].apiName.trim()||Fc(t,n):h.trim()||`API`;try{let{text:n,json:s,error:c,truncated:l}=await sl(r,i);if(c){pe(c);return}let u;s==null?/,/.test(n.split(`
`)[0]||``)&&n.includes(`
`)?(u=Dc(n,a||r),u.kind=`api`,u.sourceLabel=r):(u=kc({raw:n.slice(0,2e5)},a||`API`,r),u.issues.push(e(`aoApiNonJson`))):u=kc(s,a,r),l&&u.issues.push(`Preprocess: upstream proxy streamed a memory-safe window; agent full-scanned every row in that window`),t?(x(e=>({...e,[t]:[...e[t],_e(u,t)]})),C(e=>({...e,[t]:{...e[t],apiUrl:``}}))):(o(e=>[...e,u]),f(``))}catch(e){pe(e instanceof Error?e.message:String(e))}},ye=(e,t)=>{t?x(n=>({...n,[t]:n[t].filter(t=>t.id!==e)})):o(t=>t.filter(t=>t.id!==e))},be=e=>{D(t=>t.includes(e)?t.filter(t=>t!==e):[...t,e])},xe=async()=>{ne(!0),re(null),ae([]),se(``),pe(``),A(nl(n,r).map(e=>({...e,state:`pending`})));let t=e=>new Promise(t=>setTimeout(t,e));try{if(r===`alert_optimize`){if(M(`ingest`,{state:`running`}),await t(280),!me.length){M(`ingest`,{state:`error`,detail:e(`aoNeedOneSlot`)}),pe(e(`aoNeedOneSlot`)),ne(!1);return}let r=Rc(me),i=me.reduce((e,t)=>e+(t.preprocess?.originalRowCount||t.rowCount),0);M(`ingest`,{state:`done`,detail:`${me.length} · raw ${i} → work ${r}`}),M(`preprocess`,{state:`running`}),await t(280);let a=me.filter(e=>e.preprocess?.triggered).length;M(`preprocess`,{state:`done`,detail:a?e(`aoPreprocessHit`).replace(`{n}`,String(a)):e(`aoPreprocessSkip`)}),M(`scope`,{state:`running`}),await t(240),M(`scope`,{state:`done`,detail:[w.trim()||e(`aoAlertNameAny`),E.length?`${E.length} dir`:e(`aoDirectionsDefault`)].join(` · `)}),M(`profile`,{state:`running`}),await t(280),M(`profile`,{state:`done`}),M(`chart`,{state:`running`}),await t(260),M(`chart`,{state:`done`}),M(`path`,{state:`running`}),await t(360);let o=el({datasets:me,alertName:w,directions:E,notes:O,lang:n});M(`path`,{state:`done`}),M(`draft`,{state:`running`}),await t(220),re(o),M(`draft`,{state:`done`})}else{if(M(`ingest`,{state:`running`}),await t(280),!a.length){M(`ingest`,{state:`error`,detail:e(`aoNeedData`)}),pe(e(`aoNeedData`)),ne(!1);return}let r=Rc(a),i=a.reduce((e,t)=>e+(t.preprocess?.originalRowCount||t.rowCount),0);M(`ingest`,{state:`done`,detail:`${a.length} · raw ${i} → work ${r}`}),M(`preprocess`,{state:`running`}),await t(280);let o=a.filter(e=>e.preprocess?.triggered).length;M(`preprocess`,{state:`done`,detail:o?e(`aoPreprocessHit`).replace(`{n}`,String(o)):e(`aoPreprocessSkip`)}),M(`profile`,{state:`running`}),await t(320),M(`profile`,{state:`done`}),M(`chart`,{state:`running`}),await t(280),M(`chart`,{state:`done`}),M(`reason`,{state:`running`}),await t(360);let s=$c({datasets:a,question:_,lang:n});M(`reason`,{state:`done`}),M(`draft`,{state:`running`}),await t(240),re(s),M(`draft`,{state:`done`})}}catch(e){pe(e instanceof Error?e.message:String(e)),A(t=>t.map(t=>t.state===`running`?{...t,state:`error`,detail:String(e)}:t))}finally{ne(!1)}},Se=r===`alert_optimize`?me:a,F=(0,v.useMemo)(()=>j?al(j.reportMarkdown,ie,n):``,[j,ie,n]),Ce=async()=>{if(!j||!oe.trim()||ce)return;let e=oe.trim();le(!0),pe(``);try{let t=Ds(),i;if(t.provider===`rules`||!Xo(t))i=il({question:e,result:j,datasets:Se,lang:n,mode:r,alertName:r===`alert_optimize`?w:void 0,directions:r===`alert_optimize`?E:void 0});else{let a=rl({mode:r,result:j,datasets:Se,alertName:r===`alert_optimize`?w:void 0,directions:r===`alert_optimize`?E:void 0,question:r===`general`?_:O,lang:n});i=await Qo({settings:t,lang:n===`en`?`en`:`zh-Hant`,userPrompt:[n===`en`?`Continue interactive analysis of the alert-optimize / general-analysis desk result. Answer the user follow-up using only the provided context; if unknown, say so. Prefer concrete bullets with data support.`:`继续对告警优化／通用分析桌面结论做交互追问。仅依据所给上下文作答；不知道就说不知道。优先用带数据支持的具体要点。`,``,e].join(`
`),skillContext:`(alert-optimize desk follow-up)`,kbContext:a,priorMessages:ie.slice(-8).map(e=>({role:e.role,content:e.content}))})}ae(t=>[...t,{role:`user`,content:e,at:Date.now()},{role:`assistant`,content:i,at:Date.now()+1}]),se(``)}catch(e){pe(e instanceof Error?e.message:String(e))}finally{le(!1)}},we=async()=>{if(F)try{await navigator.clipboard.writeText(F),de(!0),setTimeout(()=>de(!1),1600)}catch{pe(e(`aoCopyFail`))}},Te=()=>{if(!F)return;let e=new Blob([F],{type:`text/markdown;charset=utf-8`}),t=document.createElement(`a`);t.href=URL.createObjectURL(e),t.download=`${r===`alert_optimize`?`alert-optimize`:`general-analysis`}-${new Date().toISOString().slice(0,10)}.md`,t.click(),URL.revokeObjectURL(t.href)},Ee=e=>e.split(/\n\n+/).map((e,t)=>{let n=e.split(`
`).map(e=>e.trimEnd());if(n.some(e=>/^[-*]\s+/.test(e))){let e=n.find(e=>/^#{1,3}\s+/.test(e)||!/^[-*]\s+/.test(e)&&e.trim()),r=n.filter(e=>/^[-*]\s+/.test(e));return(0,R.jsxs)(`div`,{className:`ao-answer-block`,children:[e&&!/^[-*]\s+/.test(e)?(0,R.jsx)(`p`,{className:`ao-answer-heading`,dangerouslySetInnerHTML:{__html:e.replace(/^#{1,3}\s+/,``).replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`).replace(/`([^`]+)`/g,`<code>$1</code>`)}}):null,(0,R.jsx)(`ul`,{children:r.map((e,t)=>(0,R.jsx)(`li`,{dangerouslySetInnerHTML:{__html:e.replace(/^[-*]\s+/,``).replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`).replace(/`([^`]+)`/g,`<code>$1</code>`)}},t))})]},t)}return(0,R.jsx)(`p`,{dangerouslySetInnerHTML:{__html:e.replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`).replace(/`([^`]+)`/g,`<code>$1</code>`)}},t)}),De=t=>(0,R.jsxs)(`div`,{className:`ao-grid`,children:[(0,R.jsxs)(`div`,{className:`ao-field ao-csv-block`,children:[(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:e(`aoCsvUpload`)}),(0,R.jsx)(`input`,{type:`file`,accept:`.csv,text/csv`,multiple:!0,onChange:e=>void N(e.target.files,t.slot)})]}),(0,R.jsx)(`span`,{children:e(`aoCsvPaste`)}),(0,R.jsx)(`input`,{type:`text`,value:t.pasteName,placeholder:e(`aoCsvPasteNamePh`),onChange:e=>t.onPasteName(e.target.value)}),(0,R.jsx)(`textarea`,{rows:4,value:t.paste,onChange:e=>t.onPaste(e.target.value),placeholder:e(`aoCsvPastePh`),"aria-label":e(`aoCsvPaste`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>P(t.slot),children:e(`aoCsvPasteAdd`)})]}),(0,R.jsxs)(`div`,{className:`ao-field ao-api-block`,children:[(0,R.jsx)(`span`,{children:e(`aoApiUrl`)}),(0,R.jsx)(`input`,{type:`url`,value:t.apiUrlVal,placeholder:`https://…`,onChange:e=>t.onApiUrl(e.target.value)}),(0,R.jsx)(`input`,{type:`text`,value:t.apiNameVal,placeholder:e(`aoApiNamePh`),onChange:e=>t.onApiName(e.target.value)}),(0,R.jsx)(`textarea`,{rows:3,value:t.apiHeadersVal,onChange:e=>t.onApiHeaders(e.target.value),placeholder:`{"Authorization":"Bearer …"}`,"aria-label":e(`aoApiHeaders`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>void ve(t.slot),children:e(`aoFetchApi`)})]})]}),Oe=(t,n)=>t.length?(0,R.jsx)(`ul`,{className:`ao-dataset-list`,children:t.map(t=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`strong`,{children:t.name}),(0,R.jsxs)(`span`,{className:`ao-muted`,children:[` `,`· `,t.kind,` · `,t.rowCount,`×`,t.columns.length,` · `,t.sourceLabel.slice(0,48)]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>ye(t.id,n),children:e(`aoRemove`)})]},t.id))}):(0,R.jsx)(`p`,{className:`ao-muted`,children:e(`aoNoDatasets`)});return(0,R.jsxs)(`div`,{className:`alert-optimize-page`,children:[(0,R.jsx)(`header`,{className:`investigate-head`,children:(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h2`,{children:e(`aoTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoSub`)})]})}),(0,R.jsxs)(`div`,{className:`ao-mode-tabs`,role:`tablist`,"aria-label":e(`aoModeLabel`),children:[(0,R.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":r===`alert_optimize`,className:r===`alert_optimize`?`active`:``,onClick:()=>ge(`alert_optimize`),children:e(`aoModeAlert`)}),(0,R.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":r===`general`,className:r===`general`?`active`:``,onClick:()=>ge(`general`),children:e(`aoModeGeneral`)})]}),(0,R.jsx)(`p`,{className:`ao-muted ao-limits-hint`,children:e(`aoLimitsHint`)}),r===`alert_optimize`?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`section`,{className:`panel ao-ingest`,children:[(0,R.jsx)(`h2`,{children:e(`aoAlertSlotsTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoAlertSlotsSub`)}),ll.map(t=>{let r=S[t];return(0,R.jsxs)(`div`,{className:`ao-slot-block`,children:[(0,R.jsx)(`h3`,{children:Fc(t,n)}),(0,R.jsx)(`p`,{className:`ao-muted ao-slot-hint`,children:e(t===`underlying`?`aoSlotUnderlyingHint`:t===`alert_logs`?`aoSlotLogsHint`:`aoSlotLabelsHint`)}),De({slot:t,paste:r.paste,pasteName:r.pasteName,onPaste:e=>C(n=>({...n,[t]:{...n[t],paste:e}})),onPasteName:e=>C(n=>({...n,[t]:{...n[t],pasteName:e}})),apiUrlVal:r.apiUrl,apiNameVal:r.apiName,apiHeadersVal:r.apiHeaders,onApiUrl:e=>C(n=>({...n,[t]:{...n[t],apiUrl:e}})),onApiName:e=>C(n=>({...n,[t]:{...n[t],apiName:e}})),onApiHeaders:e=>C(n=>({...n,[t]:{...n[t],apiHeaders:e}}))}),Oe(b[t],t)]},t)})]}),(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoScopeTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoScopeSub`)}),(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:e(`aoAlertName`)}),(0,R.jsxs)(`select`,{className:`ao-select`,value:w,onChange:e=>T(e.target.value),children:[(0,R.jsx)(`option`,{value:``,children:e(`aoAlertNameAny`)}),he.map(e=>(0,R.jsx)(`option`,{value:e,children:e},e))]})]}),he.length?null:(0,R.jsx)(`p`,{className:`ao-muted`,children:e(`aoAlertNameEmpty`)}),(0,R.jsxs)(`fieldset`,{className:`ao-directions`,children:[(0,R.jsx)(`legend`,{children:e(`aoDirections`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoDirectionsSub`)}),(0,R.jsx)(`div`,{className:`ao-direction-grid`,children:gc.map(e=>{let t=n===`en`?e.en:e.zh,r=E.includes(e.id);return(0,R.jsxs)(`label`,{className:`ao-direction-chip${r?` on`:``}`,children:[(0,R.jsx)(`input`,{type:`checkbox`,checked:r,onChange:()=>be(e.id)}),(0,R.jsx)(`span`,{children:t})]},e.id)})})]}),(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:e(`aoNotes`)}),(0,R.jsx)(`textarea`,{className:`ao-question`,rows:3,value:O,onChange:e=>ee(e.target.value),placeholder:e(`aoNotesPh`)})]}),(0,R.jsx)(`div`,{className:`copilot-actions`,children:(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:te,onClick:()=>void xe(),children:e(te?`aoAnalyzing`:`aoAnalyze`)})}),fe?(0,R.jsx)(`p`,{className:`ao-error`,children:fe}):null]})]}):(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`section`,{className:`panel ao-ingest`,children:[(0,R.jsx)(`h2`,{children:e(`aoIngestTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoIngestSub`)}),De({paste:s,pasteName:l,onPaste:c,onPasteName:u,apiUrlVal:d,apiNameVal:h,apiHeadersVal:p,onApiUrl:f,onApiName:g,onApiHeaders:m}),Oe(a)]}),(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoQuestionTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoQuestionSub`)}),(0,R.jsx)(`textarea`,{className:`ao-question`,rows:4,value:_,onChange:e=>y(e.target.value),placeholder:e(`aoQuestionPh`)}),(0,R.jsx)(`div`,{className:`copilot-actions`,children:(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:te,onClick:()=>void xe(),children:e(te?`aoAnalyzing`:`aoAnalyze`)})}),fe?(0,R.jsx)(`p`,{className:`ao-error`,children:fe}):null]})]}),(0,R.jsxs)(`section`,{className:`panel thinking-panel${te?` thinking-live`:``}`,children:[(0,R.jsx)(`h4`,{children:e(`aoLiveStatus`)}),(0,R.jsx)(`ol`,{className:`ao-steps`,children:k.map(e=>(0,R.jsxs)(`li`,{"data-state":e.state,children:[(0,R.jsx)(`span`,{className:`ao-step-mark`,children:e.state===`done`?`✓`:e.state===`running`?`…`:e.state===`error`?`!`:`○`}),(0,R.jsx)(`span`,{children:e.label}),e.detail?(0,R.jsxs)(`em`,{className:`ao-muted`,children:[` — `,e.detail]}):null]},e.id))})]}),j?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoReadbackTitle`)}),(0,R.jsx)(`ul`,{className:`ao-readback`,children:j.readback.map((e,t)=>(0,R.jsx)(`li`,{dangerouslySetInnerHTML:{__html:e.replace(/\*\*(.+?)\*\*/g,`<strong>$1</strong>`)}},t))}),j.charts.length?(0,R.jsx)(`div`,{className:`ao-charts`,children:j.charts.map(e=>(0,R.jsxs)(`figure`,{className:`ao-chart-card`,children:[(0,R.jsx)(`figcaption`,{children:e.title}),(0,R.jsx)(ol,{chart:e}),(0,R.jsxs)(`p`,{className:`ao-muted ao-chart-labels`,children:[e.labels.slice(0,6).join(` · `),e.labels.length>6?`…`:``]})]},e.id))}):(0,R.jsx)(`p`,{className:`ao-muted`,children:e(`aoNoCharts`)})]}),(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoPreprocessTitle`)}),(0,R.jsx)(`ul`,{className:`ao-readback`,children:j.preprocessNotes.map((e,t)=>(0,R.jsx)(`li`,{children:e.replace(/^\-\s*/,``)},t))}),(0,R.jsx)(`h2`,{children:e(`aoOptimizeTitle`)}),(0,R.jsx)(`ul`,{children:j.optimizeSuggestions.map((e,t)=>(0,R.jsx)(`li`,{children:e.replace(/^\-\s*/,``)},t))})]}),(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoAnswerTitle`)}),(0,R.jsx)(`div`,{className:`ao-answer`,children:Ee(j.answer)})]}),(0,R.jsxs)(`section`,{className:`panel`,children:[(0,R.jsx)(`h2`,{children:e(`aoIssuesTitle`)}),(0,R.jsx)(`ul`,{children:j.dataIssues.length?j.dataIssues.map((e,t)=>(0,R.jsx)(`li`,{children:e},t)):(0,R.jsx)(`li`,{className:`ao-muted`,children:e(`aoNoIssues`)})}),(0,R.jsx)(`h2`,{children:e(`aoAssumptionsTitle`)}),(0,R.jsx)(`ul`,{children:j.assumptions.map((e,t)=>(0,R.jsx)(`li`,{children:e},t))})]}),(0,R.jsxs)(`section`,{className:`panel ao-followup`,children:[(0,R.jsx)(`h2`,{children:e(`aoFollowUpTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoFollowUpSub`)}),ie.length?(0,R.jsx)(`div`,{className:`ao-followup-thread`,children:ie.map((t,n)=>(0,R.jsxs)(`div`,{className:`ao-followup-turn ao-followup-${t.role}`,children:[(0,R.jsx)(`div`,{className:`ao-followup-role`,children:t.role===`user`?e(`aoFollowUpYou`):e(`aoFollowUpAssistant`)}),(0,R.jsx)(`div`,{className:`ao-followup-body`,children:t.role===`assistant`?Ee(t.content):(0,R.jsx)(`p`,{children:t.content})})]},`${t.at}-${n}`))}):(0,R.jsx)(`p`,{className:`ao-muted`,children:e(`aoFollowUpEmpty`)}),(0,R.jsx)(`textarea`,{className:`ao-question`,rows:3,value:oe,onChange:e=>se(e.target.value),placeholder:e(`aoFollowUpPh`),disabled:ce,onKeyDown:e=>{e.key===`Enter`&&(e.metaKey||e.ctrlKey)&&(e.preventDefault(),Ce())}}),(0,R.jsx)(`div`,{className:`copilot-actions`,children:(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:ce||!oe.trim(),onClick:()=>void Ce(),children:e(ce?`aoFollowUpSending`:`aoFollowUpSend`)})})]}),(0,R.jsxs)(`section`,{className:`panel ao-export`,children:[(0,R.jsx)(`h2`,{children:e(`aoExportTitle`)}),(0,R.jsx)(`p`,{className:`sub`,children:e(`aoExportIncludesFollowUp`)}),(0,R.jsxs)(`div`,{className:`copilot-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:Te,children:e(`aoGenReport`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>void we(),children:e(ue?`aoCopied`:`aoCopy`)})]}),(0,R.jsx)(`pre`,{className:`ao-report-preview`,children:F.slice(0,1800)})]})]}):null]})}var dl={USOIL:`WTIUSD`,UKOIL:`BRENTUSD`,CRUDEOIL:`WTIUSD`,BRENTOIL:`BRENTUSD`,NGAS:`NATGAS`,GAS:`NATGAS`,CLOIL:`WTIUSD`,DE40:`GER40`,DE30:`GER40`,EU50:`STOXX50`,ESP35:`IBEX35`,FRA40:`CAC40`,AUS200:`AU200`,NASDAQ:`NAS100`,NASDAQ100:`NAS100`,SP500:`US500`,SPX:`US500`,DJI:`US30`,DJ30:`US30`,NK225:`JP225`,NI225:`JP225`,HSI:`HK50`,GOLD:`XAUUSD`,SILVER:`XAGUSD`},fl=new Set(`USD.EUR.GBP.JPY.AUD.NZD.CAD.CHF.CNH.CNY.HKD.SGD.SEK.NOK.DKK.ZAR.MXN.TRY.PLN.HUF.CZK.THB.INR.KRW.TWD.AED.SAR.ILS.RUB.BRL.CLP.COP.PHP.IDR.MYR.RON.BGN.HRK.ISK`.split(`.`)),pl=new Set(`BTC.ETH.XRP.SOL.ADA.DOGE.DOT.AVAX.LINK.MATIC.POL.LTC.BCH.ATOM.UNI.XLM.NEAR.APT.ARB.OP.SUI.TON.TRX.SHIB.PEPE.WIF.BONK.FIL.ICP.ETC.ALGO.ALG.ATM.AAVE.MKR.CRV.SNX.COMP.YFI.SUSHI.BNB.OKB.HT.FTT.LEO.CRO.HBAR.VET.XTZ.EOS.XMR.ZEC.DASH.WAVES.NEO.QTUM.IOTA.MIOTA.KSM.RUNE.INJ.TIA.SEI.WLD.FET.RNDR.RENDER.GRT.SAND.MANA.AXS.IMX.BLUR.LDO.STX.ORDI.ENA.W.JUP.PYTH.STRK.ZK.TAO.BOME.NOT.TONCOIN.XRP.BCH.BSV.EGLD.FLOW.CHZ.ENJ.BAT.ZIL.ONE.GMT.APE.LUNC.USTC.CFX.MASK.DYDX.GALA.ROSE`.split(`.`)),ml=new Set(`XAU.XAG.XPT.XPD.GOLD.SILVER.WTI.BRENT.BRENTOIL.CRUDE.CL.NG.NATGAS.GAS.COPPER.HG.CORN.WHEAT.SOY.SOYBEAN.COCOA.COFFEE.SUGAR.COTTON.XCU.XNI.XZN.XAL.XPB.XSN.PLAT.PALL.PALLADIUM.PLATINUM`.split(`.`)),hl=new Set(`US30.US100.US500.NAS100.SPX500.SPX.NDX.DJI.DJ30.UK100.GER40.GER30.DE40.DE30.FRA40.CAC40.EU50.STOXX50.JP225.NI225.NK225.HK50.HSI.AUS200.AU200.CHINA50.VIX.DAX.FTSE.IBEX35.IT40.NL25.CH20.SG20.TWIT.KOSPI.RUS2000.US2000`.split(`.`)),gl=new Set(`AAPL.MSFT.GOOGL.GOOG.AMZN.META.FB.NVDA.TSLA.NFLX.BABA.TSM.ORCL.AMD.INTC.JPM.BAC.V.MA.UNH.XOM.CVX.JNJ.WMT.PG.HD.COST.ABBV.MRK.KO.PEP.AVGO.LLY.CRM.ADBE.CSCO.ACN.TXN.QCOM.IBM.DIS.NKE.MCD.SBUX.BA.CAT.GE.GM.F.UBER.LYFT.SQ.SHOP.PYPL.COIN.HOOD.PLTR.SNOW.NET.DDOG.ZM.U.RBLX.SPOT.ABNB.BKNG.SNAP.PINS.TWTR.X.NIO.XPEV.LI.JD.PDD.BIDU.NTES.TME.BILI.0700.9988.3690.1810.9618.1024.2015.9888.ASML.SAP.SIE.AIR.MC.OR.TTE.BP.SHEL.RIO.BHP.VALE.SONY.TM.HMC.SMFG.MUFG`.split(`.`));function _l(e){let t=e.trim();if(!t)return``;let n=t.indexOf(`.`);return(n>=0?t.slice(0,n):t).trim()}function W(e){let t=_l(e).toUpperCase();return t=t.replace(/^#/,``),t=t.replace(/[_/\s\-]+/g,``),t=t.replace(/\+$/g,``),dl[t]&&(t=dl[t]),t}function vl(e){return(e.baseSymbol||_l(e.symbol)||e.symbol).trim()}function yl(e){if(e.length!==6)return!1;let t=e.slice(0,3),n=e.slice(3,6);return fl.has(t)&&fl.has(n)&&t!==n}function bl(e){for(let t of[`USDT`,`USDC`,`BUSD`,`USD`,`EUR`,`JPY`,`GBP`,`BTC`,`ETH`])if(e.endsWith(t)&&e.length>t.length){let n=e.slice(0,e.length-t.length);if(pl.has(n))return!0}return!!pl.has(e)}function xl(e){if(ml.has(e))return!0;for(let t of[`USD`,`EUR`,`GBP`,`JPY`,`AUD`])if(e.endsWith(t)&&e.length>t.length){let n=e.slice(0,e.length-t.length);if(ml.has(n))return!0}return!1}function Sl(e){return!!(gl.has(e)||/^\d{4}$/.test(e)||/^[A-Z]{1,5}$/.test(e)&&!fl.has(e)&&!pl.has(e)&&!ml.has(e))}function Cl(e){let t=W(e);return t?yl(t)?`forex`:xl(t)?`commodity`:hl.has(t)?`index`:bl(t)?`crypto`:Sl(t)?`equity`:`unmatched`:`unmatched`}function wl(e,t){return{forex:{en:`Forex`,zh:`外匯 / Forex`},crypto:{en:`Crypto`,zh:`加密貨幣 / Crypto`},commodity:{en:`Commodity`,zh:`大宗商品 / Commodity`},equity:{en:`Equity`,zh:`股票 / Equity`},index:{en:`Index`,zh:`指數 / Index`},unmatched:{en:`No match`,zh:`沒有匹配`}}[e][t]}var Tl=[`forex`,`crypto`,`equity`,`commodity`,`index`];function El(e){return Array.isArray(e)?e.map(e=>String(e??``).trim()):[]}function Dl(e,t){let n=e.map(e=>e.toLowerCase());for(let e of t){let t=n.indexOf(e.toLowerCase());if(t>=0)return t}return-1}function Ol(e){let t=String(e).replace(/\D/g,``);return t.length<14?String(e):`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${t.slice(8,10)}:${t.slice(10,12)}:${t.slice(12,14)}`}function kl(e){return String(e).replace(/\D/g,``)||String(e)}function Al(e){if(!e||typeof e!=`object`)throw Error(`Payload must be a JSON object`);let t=e,n=El(t.header??t.Header),r=t.data??t.Data;if(!Array.isArray(r))throw Error(`Missing data array`);let i=Dl(n,[`sym`,`symbol`,`Symbol`,`SYM`]),a=Dl(n,[`bid`,`Bid`,`bidPrice`,`bid_price`]),o=Dl(n,[`ask`,`Ask`,`askPrice`,`ask_price`]),s=Dl(n,[`priceTime`,`pricetime`,`PriceTime`,`price_time`,`time`]),c=Dl(n,[`serverUno`,`server_uno`,`ServerUno`,`uno`]),l=Dl(n,[`serverName`,`server_name`,`ServerName`,`server`]);(i<0||a<0||o<0||s<0)&&(i=i<0?0:i,a=a<0?1:a,o=o<0?2:o,s=s<0?3:s);let u=[];for(let e of r){if(!Array.isArray(e)||e.length<4)continue;let t=String(e[i]??``).trim();if(!t)continue;let n=e[a],r=e[o],d=Number(n),f=Number(r),p=Number.isFinite(d)?d:0,m=Number.isFinite(f)?f:0,h=n==null||r==null||String(n).trim()===``||String(r).trim()===``,g=e[s],_=c>=0?Number(e[c]):void 0,v=l>=0?String(e[l]??``).trim():void 0;u.push({symbol:t,baseSymbol:_l(t)||t,bid:h?0:p,ask:h?0:m,priceTime:g,priceTimeLabel:Ol(g),serverUno:Number.isFinite(_)?_:void 0,serverName:v||void 0})}return u}function jl(e){let t=``;for(let n of e){let e=kl(n.priceTime);e>t&&(t=e)}return t}function Ml(e,t){return(e+t)/2}function Nl(e,t){let n=Ml(e,t);return n>0?(t-e)/n*100:0}function Pl(e,t){return!(e>0)||!(t>0)?0:Math.abs(e-t)/t*100}function Fl(e){return e==null||!Number.isFinite(e)?`—`:Math.abs(e)>=100?e.toFixed(2):Math.abs(e)>=1?e.toFixed(4):e.toFixed(6)}function Il(e){return e==null||!Number.isFinite(e)?`—`:`${e.toFixed(2)}%`}function Ll(e){return e instanceof Error?e.name===`AbortError`?`timeout (12s)`:e.message||e.name:String(e)}async function Rl(e){let t=``;try{let n=new AbortController,r=setTimeout(()=>n.abort(),12e3),i=await fetch(e,{signal:n.signal,headers:{Accept:`application/json`}});if(clearTimeout(r),i.ok)return await i.json();let a=(await i.text().catch(()=>``)).slice(0,160).replace(/\s+/g,` `);t=`HTTP ${i.status}${a?`: ${a}`:``}`}catch(e){t=Ll(e)}let n=`/api/price-alarm?action=proxy&url=${encodeURIComponent(e)}`;try{let r=await fetch(n),i=await r.json().catch(()=>({}));if(!r.ok){let n=i.error||`proxy HTTP ${r.status}. LAN APIs need same-network HTTP desk or Paste JSON.`,a=i.body==null?``:` upstream=${typeof i.body==`string`?i.body.slice(0,120):JSON.stringify(i.body).slice(0,120)}`;throw Error([`url=${e}`,t?`browser: ${t}`:null,`proxy: ${n}${a}`].filter(Boolean).join(` | `))}return i}catch(n){throw n instanceof Error&&n.message.startsWith(`url=`)?n:Error([`url=${e}`,t?`browser: ${t}`:null,`proxy: ${Ll(n)}`].filter(Boolean).join(` | `))}}function zl(e){let t=e.filter(e=>!e.ok||e.rowCount<=0);return t.length?t.map(e=>{let t=e.error?.trim()||`empty response / 0 rows`;return`#${e.serverUno} ${e.serverName}: ${t}`}).join(`
`):``}function Bl(e,t,n){return e.map(e=>({...e,serverUno:t,serverName:n,symbol:e.symbol,baseSymbol:e.baseSymbol||_l(e.symbol)||e.symbol}))}async function Vl(e){let t=e.crawlAll?e.servers||Oo:(()=>{let t=e.baseUrl.match(/ServerUno=(\d+)/i),n=t?Number(t[1]):45;return[{serverUno:n,serverName:jo(n)}]})(),n=Math.max(1,Math.min(e.concurrency??4,8)),r=[],i=[],a=0,o=[...t],s=Array.from({length:n},async()=>{for(;o.length;){let n=o.shift();if(!n)break;e.onProgress?.({done:a,total:t.length,current:n});let s=Mo(e.baseUrl,n.serverUno),c=Date.now();try{let e=Bl(Al(await Rl(s)),n.serverUno,n.serverName);i.push(...e),r.push({serverUno:n.serverUno,serverName:n.serverName,ok:!0,rowCount:e.length,maxPriceTime:jl(e),pulledAt:c})}catch(e){r.push({serverUno:n.serverUno,serverName:n.serverName,ok:!1,rowCount:0,error:e instanceof Error?e.message:String(e),pulledAt:c})}a+=1,e.onProgress?.({done:a,total:t.length,current:n})}});return await Promise.all(s),r.sort((e,t)=>e.serverUno-t.serverUno),{rows:i,results:r,maxPriceTime:jl(i)}}function Hl(e){return e.serverUno==null?e.symbol:No(e.serverUno,e.symbol)}var Ul={header:[`sym`,`bid`,`ask`,`priceTime`],data:[[`ADAJPY`,20.449,20.866,20261208061800],[`ADAUSD`,.1226,.1351,20261208061736],[`ALGUSD`,.1038,.1163,20261208061759],[`ATMUSD`,.958,1.115,20261208061758],[`AUDCAD`,.93556,.93578,20261208061800],[`AUDCAD+`,.93563,.93571,20261208061800],[`AUDCAD.c`,.93556,.93578,20261208061800],[`AUDCHF`,.55951,.55965,20261208061759],[`AUDCHF+`,.55957,.55959,20261208061759],[`AUDCHF.c`,.55951,.55965,20261208061759],[`AUDCNH`,4.37852,4.37909,20261208061759],[`EURUSD`,1.08321,1.08335,20261208061800],[`GBPUSD`,1.27112,1.27128,20261208061800],[`USDJPY`,149.112,149.128,20261208061800],[`XAUUSD`,2645.12,2645.48,20261208061755],[`XAU_USD`,2645.1,2645.5,20261208061755],[`BTCUSD`,97250.5,97310.2,20261208061800],[`ETHUSD`,3621.4,3623.1,20261208061800],[`US500`,6012.5,6013,20261208061750],[`NAS100`,21450.2,21452.8,20261208061750],[`AAPL`,198.12,198.25,20261208061740],[`#TSLA`,248.5,249.1,20261208061740],[`WTIUSD`,71.22,71.35,20261208061745],[`ZZZUNK`,1,1.02,20261208061800]]},Wl=`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`;function G(e){return{liveFetch:`none`,...e}}var Gl={forex:[G({id:`fx-yahoo`,name:`Yahoo Finance FX`,nameZh:`Yahoo 外匯`,kind:`aggregator`,popularity:1,introEn:`Public FX mid via Yahoo (EURUSD=X). Live peer check for majors.`,introZh:`Yahoo 公開外匯中間價（EURUSD=X）。主流貨幣對可即時對照。`,publicApi:`https://query1.finance.yahoo.com/v8/finance/chart/`,sessionHours:`Near 24×5`,closedWhen:`Weekend / thin liquidity`,weekendHoliday:`Last mid held / wider`,feeTier:`Free`,quoteFrequency:`Minutes`,liveFetch:`yahoo`}),G({id:`fx-lmax`,name:`LMAX Exchange`,nameZh:`LMAX 交易所`,kind:`exchange`,popularity:2,introEn:`Institutional FX MTF; primary reference for many CFD desks.`,introZh:`機構級外匯 MTF，許多 CFD 台的主參考價。`,publicApi:``,sessionHours:`Sun 22:00–Fri 22:00 UTC (approx)`,closedWhen:`Weekend roll; major holiday shortened sessions`,weekendHoliday:`No continuous weekend; holiday calendars per pair`,feeTier:`Institutional / membership`,quoteFrequency:`Tick / ms`}),G({id:`fx-refinitiv`,name:`Refinitiv / LSEG FX`,nameZh:`Refinitiv / LSEG FX`,kind:`data_vendor`,popularity:3,introEn:`Composite & contributed FX from LSEG terminals.`,introZh:`LSEG 終端綜合與貢獻報價。`,publicApi:``,sessionHours:`Near 24×5`,closedWhen:`Weekend; regional holidays`,weekendHoliday:`Vendor holiday calendar`,feeTier:`Terminal / API contract`,quoteFrequency:`Tick`}),G({id:`fx-bloomberg`,name:`Bloomberg BGN / BFIX`,nameZh:`Bloomberg BGN / BFIX`,kind:`data_vendor`,popularity:4,introEn:`Bloomberg generic & fixings used for valuation.`,introZh:`彭博綜合與定盤，常用於估值。`,publicApi:``,sessionHours:`24×5 + fix windows`,closedWhen:`Weekend; exchange holidays`,weekendHoliday:`BFIX holiday schedule`,feeTier:`Terminal subscription`,quoteFrequency:`Tick / fix snapshots`}),G({id:`fx-ebs`,name:`EBS / CME FX Spot+`,nameZh:`EBS / CME FX Spot+`,kind:`exchange`,popularity:4,introEn:`Primary spot venue for majors (esp. USDJPY, EURUSD).`,introZh:`主要現貨撮合（尤以歐美、美日為重）。`,publicApi:``,sessionHours:`24×5`,closedWhen:`Weekend`,weekendHoliday:`CME holiday calendar`,feeTier:`Member / data license`,quoteFrequency:`Tick`}),G({id:`fx-reuters-matching`,name:`Reuters Matching`,nameZh:`路透撮合`,kind:`exchange`,popularity:5,introEn:`Classic electronic matching for interbank FX.`,introZh:`傳統銀行間電子撮合。`,publicApi:``,sessionHours:`24×5`,closedWhen:`Weekend`,weekendHoliday:`Platform holiday notice`,feeTier:`Member`,quoteFrequency:`Tick`}),G({id:`fx-currenex`,name:`Currenex`,nameZh:`Currenex`,kind:`lp`,popularity:6,introEn:`ECN / LP aggregation popular with banks & brokers.`,introZh:`銀行與券商常用的 ECN / LP 聚合。`,publicApi:``,sessionHours:`24×5`,closedWhen:`Weekend`,weekendHoliday:`LP holiday rules`,feeTier:`Volume / tiered`,quoteFrequency:`Tick`}),G({id:`fx-hotspot`,name:`Cboe FX / Hotspot`,nameZh:`Cboe FX / Hotspot`,kind:`exchange`,popularity:7,introEn:`Institutional ECN for spot FX.`,introZh:`機構現貨外匯 ECN。`,publicApi:``,sessionHours:`24×5`,closedWhen:`Weekend`,weekendHoliday:`Cboe holiday calendar`,feeTier:`Member / data`,quoteFrequency:`Tick`}),G({id:`fx-360t`,name:`360T`,nameZh:`360T`,kind:`lp`,popularity:8,introEn:`Multi-bank FX trading platform (Deutsche Börse).`,introZh:`多銀行外匯交易平台（德交所）。`,publicApi:``,sessionHours:`24×5`,closedWhen:`Weekend`,weekendHoliday:`Bank holiday calendars`,feeTier:`Platform contract`,quoteFrequency:`Tick / RFQ`}),G({id:`fx-saxo`,name:`Saxo Bank FX`,nameZh:`盛寶銀行外匯`,kind:`broker`,popularity:9,introEn:`Retail/pro broker stream; OpenAPI for clients.`,introZh:`零售/專業券商流；客戶可用 OpenAPI。`,publicApi:`https://www.developer.saxo/openapi/referencedocs`,sessionHours:`Sun–Fri market hours`,closedWhen:`Weekend; instrument holidays`,weekendHoliday:`Broker holiday list; may widen or pause`,feeTier:`Account tier`,quoteFrequency:`100–500ms typical`}),G({id:`fx-oanda`,name:`OANDA`,nameZh:`OANDA`,kind:`broker`,popularity:10,introEn:`Popular retail FX; public pricing endpoints for account holders.`,introZh:`主流零售外匯；帳戶持有人可用定價 API。`,publicApi:`https://developer.oanda.com/rest-live-v20/pricing-ep/`,sessionHours:`Sun 17:00–Fri 17:00 ET`,closedWhen:`Weekend; holiday early close`,weekendHoliday:`Freeze / widen; no new fills on closed markets`,feeTier:`Spread markup by account`,quoteFrequency:`Tick / streaming`}),G({id:`fx-ecb`,name:`ECB / Frankfurter reference`,nameZh:`ECB / Frankfurter 參考價`,kind:`data_vendor`,popularity:11,introEn:`Daily ECB reference rates (not tradable tick). Free public API.`,introZh:`歐央行日參考價（非可成交 tick）。公開免費 API。`,publicApi:`https://api.frankfurter.app/latest`,sessionHours:`Daily publish ~16:00 CET`,closedWhen:`Weekends / ECB holidays — last fix held`,weekendHoliday:`Use previous business day; degrade to last fix`,feeTier:`Free`,quoteFrequency:`1× / business day`,liveFetch:`frankfurter`})],crypto:[G({id:`cr-binance`,name:`Binance`,nameZh:`幣安 Binance`,kind:`exchange`,popularity:1,introEn:`Largest spot crypto venue; public bookTicker API.`,introZh:`最大現貨加密交易所；公開 bookTicker。`,publicApi:`https://api.binance.com/api/v3/ticker/bookTicker`,sessionHours:`24×7`,closedWhen:`Maintenance / delist only`,weekendHoliday:`Continuous; failover to backup clusters`,feeTier:`VIP volume tiers`,quoteFrequency:`Tick / 100ms REST`,liveFetch:`binance`}),G({id:`cr-okx`,name:`OKX`,nameZh:`歐易 OKX`,kind:`exchange`,popularity:2,introEn:`Major CEX; public ticker API.`,introZh:`主流 CEX；公開 ticker。`,publicApi:`https://www.okx.com/api/v5/market/ticker`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`VIP`,quoteFrequency:`Tick`,liveFetch:`okx`}),G({id:`cr-bybit`,name:`Bybit`,nameZh:`Bybit`,kind:`exchange`,popularity:3,introEn:`High-volume derivatives & spot.`,introZh:`高成交量合約與現貨。`,publicApi:`https://api.bybit.com/v5/market/tickers`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`VIP`,quoteFrequency:`Tick`}),G({id:`cr-coinbase`,name:`Coinbase Exchange`,nameZh:`Coinbase Exchange`,kind:`exchange`,popularity:4,introEn:`US-regulated spot; public ticker.`,introZh:`美國合規現貨；公開 ticker。`,publicApi:`https://api.exchange.coinbase.com/products/{id}/ticker`,sessionHours:`24×7`,closedWhen:`Maintenance / halts`,weekendHoliday:`Continuous`,feeTier:`Maker-taker tiers`,quoteFrequency:`Tick`}),G({id:`cr-kraken`,name:`Kraken`,nameZh:`Kraken`,kind:`exchange`,popularity:5,introEn:`Long-standing CEX with public OHLC/ticker.`,introZh:`老牌 CEX，公開 OHLC/ticker。`,publicApi:`https://api.kraken.com/0/public/Ticker`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`Volume tiers`,quoteFrequency:`Tick`}),G({id:`cr-bitstamp`,name:`Bitstamp`,nameZh:`Bitstamp`,kind:`exchange`,popularity:6,introEn:`EU-focused spot venue.`,introZh:`歐系現貨交易所。`,publicApi:`https://www.bitstamp.net/api/v2/ticker/{pair}/`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`Volume`,quoteFrequency:`Tick`}),G({id:`cr-gate`,name:`Gate.io`,nameZh:`Gate.io`,kind:`exchange`,popularity:7,introEn:`Broad altcoin coverage.`,introZh:`山寨幣覆蓋廣。`,publicApi:`https://api.gateio.ws/api/v4/spot/tickers`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`VIP`,quoteFrequency:`Tick`}),G({id:`cr-kucoin`,name:`KuCoin`,nameZh:`KuCoin`,kind:`exchange`,popularity:8,introEn:`Alt-heavy CEX.`,introZh:`山寨向 CEX。`,publicApi:`https://api.kucoin.com/api/v1/market/orderbook/level1`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`VIP`,quoteFrequency:`Tick`}),G({id:`cr-bitfinex`,name:`Bitfinex`,nameZh:`Bitfinex`,kind:`exchange`,popularity:9,introEn:`Pro spot & derivatives.`,introZh:`專業現貨與衍生品。`,publicApi:`https://api-pub.bitfinex.com/v2/ticker/{symbol}`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`Volume`,quoteFrequency:`Tick`}),G({id:`cr-mexc`,name:`MEXC`,nameZh:`MEXC`,kind:`exchange`,popularity:10,introEn:`Fast listing venue; public ticker.`,introZh:`上幣快；公開 ticker。`,publicApi:`https://api.mexc.com/api/v3/ticker/bookTicker`,sessionHours:`24×7`,closedWhen:`Maintenance`,weekendHoliday:`Continuous`,feeTier:`VIP`,quoteFrequency:`Tick`}),G({id:`cr-coingecko`,name:`CoinGecko aggregate`,nameZh:`CoinGecko 聚合`,kind:`aggregator`,popularity:11,introEn:`Cross-exchange index; free tier rate-limited.`,introZh:`跨所指數；免費檔有限流。`,publicApi:`https://api.coingecko.com/api/v3/simple/price`,sessionHours:`24×7`,closedWhen:`N/A (index)`,weekendHoliday:`Degrades to last cached if upstream lag`,feeTier:`Free / Pro`,quoteFrequency:`~60s free`})],commodity:[G({id:`cm-comex`,name:`CME COMEX (GC/SI)`,nameZh:`CME COMEX 金銀`,kind:`exchange`,popularity:1,introEn:`Primary gold/silver futures reference.`,introZh:`金銀期貨主參考。`,publicApi:``,sessionHours:`Sun–Fri nearly 23h (CME Globex)`,closedWhen:`Daily break ~21:00–22:00 ET; weekends`,weekendHoliday:`CME holiday calendar; settle last print`,feeTier:`Exchange + vendor data`,quoteFrequency:`Tick`}),G({id:`cm-nymex`,name:`CME NYMEX (CL/NG)`,nameZh:`CME NYMEX 原油天然氣`,kind:`exchange`,popularity:2,introEn:`WTI & natgas futures.`,introZh:`WTI 與天然氣期貨。`,publicApi:``,sessionHours:`Globex nearly 23h`,closedWhen:`Daily maintenance; weekends`,weekendHoliday:`CME holidays`,feeTier:`Exchange + vendor`,quoteFrequency:`Tick`}),G({id:`cm-ice-brent`,name:`ICE Brent`,nameZh:`ICE Brent`,kind:`exchange`,popularity:3,introEn:`Brent crude futures.`,introZh:`布倫特原油期貨。`,publicApi:``,sessionHours:`ICE hours`,closedWhen:`Weekend / ICE holidays`,weekendHoliday:`ICE calendar`,feeTier:`Member / data`,quoteFrequency:`Tick`}),G({id:`cm-lbma`,name:`LBMA Gold/Silver Price`,nameZh:`LBMA 金銀定盤`,kind:`data_vendor`,popularity:4,introEn:`London bullion auction benchmarks.`,introZh:`倫敦金銀拍賣基準價。`,publicApi:``,sessionHours:`AM/PM auction windows`,closedWhen:`London bank holidays`,weekendHoliday:`Prior fix held`,feeTier:`License`,quoteFrequency:`2× / day gold`}),G({id:`cm-kitco`,name:`Kitco`,nameZh:`Kitco`,kind:`aggregator`,popularity:5,introEn:`Retail bullion quotes & charts.`,introZh:`零售貴金屬報價與圖表。`,publicApi:``,sessionHours:`Near spot hours`,closedWhen:`Weekend thin`,weekendHoliday:`Indicative / delayed`,feeTier:`Free web / paid feed`,quoteFrequency:`Seconds–minutes`}),G({id:`cm-kitco-yahoo`,name:`Yahoo Finance commodities`,nameZh:`Yahoo Finance 商品`,kind:`aggregator`,popularity:6,introEn:`Public delayed futures (GC=F / SI=F / CL=F / BZ=F / NG=F…).`,introZh:`公開延遲期貨價（金銀原油天然氣等）。`,publicApi:`https://query1.finance.yahoo.com/v8/finance/chart/GC=F`,sessionHours:`Follows futures session`,closedWhen:`Market closed → last close`,weekendHoliday:`Hold last close`,feeTier:`Free (delayed)`,quoteFrequency:`~1 min delayed`,liveFetch:`yahoo`}),G({id:`cm-reuters-cmdty`,name:`Refinitiv Commodities`,nameZh:`Refinitiv 商品`,kind:`data_vendor`,popularity:7,introEn:`Institutional commodity composites.`,introZh:`機構商品綜合價。`,publicApi:``,sessionHours:`Per contract`,closedWhen:`Exchange holidays`,weekendHoliday:`Vendor rules`,feeTier:`Terminal`,quoteFrequency:`Tick`}),G({id:`cm-bloomberg-cmdty`,name:`Bloomberg Commodities`,nameZh:`Bloomberg 商品`,kind:`data_vendor`,popularity:8,introEn:`BGN / exchange feeds on Bloomberg.`,introZh:`彭博終端商品饋送。`,publicApi:``,sessionHours:`Per contract`,closedWhen:`Exchange holidays`,weekendHoliday:`Terminal holiday calendar`,feeTier:`Terminal`,quoteFrequency:`Tick`}),G({id:`cm-saxo-cmdty`,name:`Saxo Commodities CFD`,nameZh:`盛寶商品 CFD`,kind:`broker`,popularity:9,introEn:`Broker CFD stream on metals/energy.`,introZh:`券商金屬/能源 CFD 流。`,publicApi:`https://www.developer.saxo/openapi/referencedocs`,sessionHours:`Underlying session`,closedWhen:`Underlying closed`,weekendHoliday:`Widen or halt`,feeTier:`Account`,quoteFrequency:`100–500ms`}),G({id:`cm-ig`,name:`IG Commodities`,nameZh:`IG 商品`,kind:`broker`,popularity:10,introEn:`Retail CFD broker metals/oil.`,introZh:`零售 CFD 金油。`,publicApi:`https://labs.ig.com/`,sessionHours:`Underlying`,closedWhen:`Market closed`,weekendHoliday:`Platform rules`,feeTier:`Account`,quoteFrequency:`Streaming`})],equity:[G({id:`eq-nasdaq`,name:`Nasdaq TotalView`,nameZh:`Nasdaq TotalView`,kind:`exchange`,popularity:1,introEn:`US equity depth of book.`,introZh:`美股深度行情。`,publicApi:``,sessionHours:`09:30–16:00 ET (+ extended)`,closedWhen:`Nights / weekends / US holidays`,weekendHoliday:`Last close; overnight halt`,feeTier:`Exchange SIP / depth license`,quoteFrequency:`Tick`}),G({id:`eq-nyse`,name:`NYSE`,nameZh:`紐交所 NYSE`,kind:`exchange`,popularity:2,introEn:`Primary listing venue for many large caps.`,introZh:`許多大型股主上市地。`,publicApi:``,sessionHours:`09:30–16:00 ET`,closedWhen:`US holidays`,weekendHoliday:`Closed`,feeTier:`Data license`,quoteFrequency:`Tick`}),G({id:`eq-cta-utp`,name:`CTA / UTP SIP`,nameZh:`CTA / UTP SIP 綜合`,kind:`data_vendor`,popularity:3,introEn:`US consolidated last sale / NBBO.`,introZh:`美股綜合成交與 NBBO。`,publicApi:``,sessionHours:`Regular + some extended`,closedWhen:`US holidays`,weekendHoliday:`Closed`,feeTier:`SIP fees`,quoteFrequency:`Tick`}),G({id:`eq-bloomberg`,name:`Bloomberg Equity`,nameZh:`Bloomberg 股票`,kind:`data_vendor`,popularity:4,introEn:`Institutional equity composites.`,introZh:`機構股票綜合。`,publicApi:``,sessionHours:`Per venue`,closedWhen:`Venue holidays`,weekendHoliday:`Last print`,feeTier:`Terminal`,quoteFrequency:`Tick`}),G({id:`eq-refinitiv`,name:`Refinitiv Equity`,nameZh:`Refinitiv 股票`,kind:`data_vendor`,popularity:5,introEn:`Global equity feeds.`,introZh:`全球股票饋送。`,publicApi:``,sessionHours:`Per venue`,closedWhen:`Venue holidays`,weekendHoliday:`Last print`,feeTier:`Terminal / API`,quoteFrequency:`Tick`}),G({id:`eq-yahoo`,name:`Yahoo Finance`,nameZh:`Yahoo Finance`,kind:`aggregator`,popularity:6,introEn:`Free delayed US quotes (demo compare).`,introZh:`免費延遲美股（演示對比）。`,publicApi:`https://query1.finance.yahoo.com/v8/finance/chart/{symbol}`,sessionHours:`Regular session`,closedWhen:`After hours / holidays → prior close`,weekendHoliday:`Hold close`,feeTier:`Free delayed`,quoteFrequency:`~1 min`,liveFetch:`yahoo`}),G({id:`eq-polygon`,name:`Polygon.io`,nameZh:`Polygon.io`,kind:`data_vendor`,popularity:7,introEn:`Developer equity/options API.`,introZh:`開發者股票/期權 API。`,publicApi:`https://api.polygon.io/v2/aggs/ticker/{ticker}/prev`,sessionHours:`US session`,closedWhen:`US holidays`,weekendHoliday:`Prior bar`,feeTier:`Free / paid`,quoteFrequency:`Agg / tick paid`}),G({id:`eq-iex`,name:`IEX Cloud`,nameZh:`IEX Cloud`,kind:`data_vendor`,popularity:8,introEn:`IEX-sourced equity API.`,introZh:`IEX 源股票 API。`,publicApi:`https://iexcloud.io/docs/api/`,sessionHours:`US session`,closedWhen:`US holidays`,weekendHoliday:`Prior`,feeTier:`Credits`,quoteFrequency:`Near real-time tiers`}),G({id:`eq-ibkr`,name:`Interactive Brokers`,nameZh:`盈透證券 IBKR`,kind:`broker`,popularity:9,introEn:`Pro broker market data subscriptions.`,introZh:`專業券商行情訂閱。`,publicApi:``,sessionHours:`Per venue`,closedWhen:`Venue closed`,weekendHoliday:`No live`,feeTier:`Exchange + IBKR`,quoteFrequency:`Tick`}),G({id:`eq-schwab`,name:`Charles Schwab / StreetSmart`,nameZh:`Charles Schwab`,kind:`broker`,popularity:10,introEn:`US retail broker streaming.`,introZh:`美股零售券商流。`,publicApi:``,sessionHours:`US session + extended`,closedWhen:`US holidays`,weekendHoliday:`Closed`,feeTier:`Account`,quoteFrequency:`Streaming`})],index:[G({id:`ix-cme-es`,name:`CME E-mini S&P (ES)`,nameZh:`CME 標普 E-mini`,kind:`exchange`,popularity:1,introEn:`Primary US500 futures reference.`,introZh:`美股 500 期貨主參考。`,publicApi:``,sessionHours:`Nearly 24×5 Globex`,closedWhen:`Daily break; weekends`,weekendHoliday:`CME holidays`,feeTier:`Exchange data`,quoteFrequency:`Tick`}),G({id:`ix-cme-nq`,name:`CME E-mini Nasdaq (NQ)`,nameZh:`CME 納指 E-mini`,kind:`exchange`,popularity:2,introEn:`US100 futures reference.`,introZh:`納指期貨參考。`,publicApi:``,sessionHours:`Nearly 24×5`,closedWhen:`Daily break; weekends`,weekendHoliday:`CME holidays`,feeTier:`Exchange data`,quoteFrequency:`Tick`}),G({id:`ix-cboe-vix`,name:`Cboe VIX`,nameZh:`Cboe VIX`,kind:`exchange`,popularity:3,introEn:`Volatility index & futures.`,introZh:`波動率指數與期貨。`,publicApi:``,sessionHours:`Cboe hours`,closedWhen:`US holidays`,weekendHoliday:`Hold`,feeTier:`Data license`,quoteFrequency:`Tick / calc`}),G({id:`ix-eurex-dax`,name:`Eurex FDAX`,nameZh:`Eurex 德指`,kind:`exchange`,popularity:4,introEn:`DAX futures.`,introZh:`德指期貨。`,publicApi:``,sessionHours:`Eurex hours`,closedWhen:`EU holidays`,weekendHoliday:`Closed`,feeTier:`Member / data`,quoteFrequency:`Tick`}),G({id:`ix-ice-ftse`,name:`ICE FTSE 100 futures`,nameZh:`ICE 富時 100 期貨`,kind:`exchange`,popularity:5,introEn:`UK100 futures.`,introZh:`英股指數期貨。`,publicApi:``,sessionHours:`ICE hours`,closedWhen:`UK holidays`,weekendHoliday:`Closed`,feeTier:`Data`,quoteFrequency:`Tick`}),G({id:`ix-ose-nk`,name:`OSE Nikkei 225`,nameZh:`大證日經 225`,kind:`exchange`,popularity:6,introEn:`JP225 futures.`,introZh:`日經期貨。`,publicApi:``,sessionHours:`OSE day/night`,closedWhen:`JP holidays`,weekendHoliday:`Closed`,feeTier:`Data`,quoteFrequency:`Tick`}),G({id:`ix-hkex-hsi`,name:`HKEX Hang Seng`,nameZh:`港交所恆指`,kind:`exchange`,popularity:7,introEn:`HK50 futures / index.`,introZh:`恆指期貨/指數。`,publicApi:``,sessionHours:`HK session`,closedWhen:`HK holidays`,weekendHoliday:`Closed`,feeTier:`Data`,quoteFrequency:`Tick`}),G({id:`ix-yahoo`,name:`Yahoo Finance indices`,nameZh:`Yahoo Finance 指數`,kind:`aggregator`,popularity:8,introEn:`Free ^GSPC / ^IXIC delayed.`,introZh:`免費指數延遲價。`,publicApi:`https://query1.finance.yahoo.com/v8/finance/chart/^GSPC`,sessionHours:`Underlying`,closedWhen:`Closed → last`,weekendHoliday:`Hold`,feeTier:`Free`,quoteFrequency:`~1 min`,liveFetch:`yahoo`}),G({id:`ix-investing`,name:`Investing.com indices`,nameZh:`Investing.com 指數`,kind:`aggregator`,popularity:9,introEn:`Retail index composites.`,introZh:`零售指數綜合。`,publicApi:``,sessionHours:`Underlying`,closedWhen:`Indicative weekend`,weekendHoliday:`Indicative`,feeTier:`Free web`,quoteFrequency:`Seconds`}),G({id:`ix-ig`,name:`IG Indices CFD`,nameZh:`IG 指數 CFD`,kind:`broker`,popularity:10,introEn:`Retail index CFD stream.`,introZh:`零售指數 CFD。`,publicApi:`https://labs.ig.com/`,sessionHours:`Nearly 24×5 for majors`,closedWhen:`Weekend gap rules`,weekendHoliday:`Widen / halt`,feeTier:`Account`,quoteFrequency:`Streaming`})]};function Kl(e){return e===`unmatched`?[]:[...Gl[e]].sort((e,t)=>e.popularity-t.popularity)}function ql(e){if(!e)return null;for(let t of Object.values(Gl)){let n=t.find(t=>t.id===e);if(n)return n}return null}function Jl(e){return e.find(e=>e.liveFetch&&e.liveFetch!==`none`)}function Yl(e,t){if(t===`unmatched`)return null;let n=Kl(t);if(!n.length)return null;let r=Xl(e);return t===`crypto`?r.endsWith(`JPY`)?n.find(e=>e.id===`cr-okx`)?.id??Jl(n)?.id??n[0].id:n.find(e=>e.id===`cr-binance`)?.id??Jl(n)?.id??n[0].id:t===`forex`?n.find(e=>e.id===`fx-yahoo`)?.id??n.find(e=>e.id===`fx-ecb`)?.id??Jl(n)?.id??n[0].id:t===`commodity`?(r.startsWith(`XAU`)||r.includes(`GOLD`)||r.startsWith(`XAG`)||r.includes(`SILVER`),n.find(e=>e.id===`cm-kitco-yahoo`)?.id??Jl(n)?.id??n[0].id):t===`equity`?n.find(e=>e.id===`eq-yahoo`)?.id??Jl(n)?.id??n[0].id:t===`index`?n.find(e=>e.id===`ix-yahoo`)?.id??Jl(n)?.id??n[0].id:Jl(n)?.id??n[0].id}function Xl(e){return e.trim().toUpperCase().replace(/^#/,``).replace(/[_/\s\-]+/g,``).replace(/(\.CASH|\.SPOT|\.PRO|\.RAW|\.US|\.HK|\.C|\+|\#)$/i,``)}function Zl(e,t){let n={exchange:{en:`Exchange`,zh:`交易所`},broker:{en:`Broker`,zh:`券商`},lp:{en:`LP / ECN`,zh:`LP / ECN`},data_vendor:{en:`Data vendor`,zh:`數據商`},aggregator:{en:`Aggregator`,zh:`聚合商`}};return t?n[e].zh:n[e].en}var Ql={US500:`^GSPC`,SPX500:`^GSPC`,SPX:`^GSPC`,US100:`^NDX`,NAS100:`^NDX`,NDX:`^NDX`,US30:`^DJI`,DJI:`^DJI`,DJ30:`^DJI`,UK100:`^FTSE`,FTSE:`^FTSE`,GER40:`^GDAXI`,GER30:`^GDAXI`,DE40:`^GDAXI`,DAX:`^GDAXI`,FRA40:`^FCHI`,CAC40:`^FCHI`,EU50:`^STOXX50E`,STOXX50:`^STOXX50E`,JP225:`^N225`,NI225:`^N225`,NK225:`^N225`,HK50:`^HSI`,HSI:`^HSI`,AU200:`^AXJO`,AUS200:`^AXJO`,VIX:`^VIX`,CHINA50:`XIN9.FGI`},$l={XAU:`GC=F`,XAUUSD:`GC=F`,GOLD:`GC=F`,XAG:`SI=F`,XAGUSD:`SI=F`,SILVER:`SI=F`,XPT:`PL=F`,XPTUSD:`PL=F`,XPD:`PA=F`,XPDUSD:`PA=F`,WTI:`CL=F`,WTIUSD:`CL=F`,CL:`CL=F`,BRENT:`BZ=F`,BRENTUSD:`BZ=F`,NATGAS:`NG=F`,NG:`NG=F`,COPPER:`HG=F`,HG:`HG=F`};function eu(e){let t=W(e),n=e=>e===`USD`?`USDT`:e;for(let e of[`USDT`,`USDC`,`BTC`,`ETH`,`EUR`,`JPY`,`USD`])if(t.endsWith(e)&&t.length>e.length){let r=t.slice(0,t.length-e.length);return e===`JPY`?null:`${r}${n(e)}`}return null}async function tu(e){let t=eu(e);if(!t)return{mid:null,error:`No Binance spot mapping for this symbol`};let n=`/api/price-alarm?action=proxy&url=${encodeURIComponent(`https://api.binance.com/api/v3/ticker/bookTicker?symbol=${t}`)}`,r=await fetch(n);if(!r.ok)return{mid:null,error:`Binance HTTP ${r.status}`};let i=await r.json();if(i.error)return{mid:null,error:i.error};let a=Number(i.bidPrice),o=Number(i.askPrice);return!Number.isFinite(a)||!Number.isFinite(o)?{mid:null,error:`Invalid Binance payload`}:{mid:(a+o)/2,bid:a,ask:o,via:`Binance ${t}`}}async function nu(e){let t=W(e),n=null;for(let e of[`USDT`,`USD`,`BTC`,`ETH`,`EUR`,`JPY`])if(t.endsWith(e)&&t.length>e.length){n=`${t.slice(0,t.length-e.length)}-${e===`USD`?`USDT`:e}`;break}if(!n)return{mid:null,error:`No OKX mapping`};let r=`/api/price-alarm?action=proxy&url=${encodeURIComponent(`https://www.okx.com/api/v5/market/ticker?instId=${n}`)}`,i=await fetch(r);if(!i.ok)return{mid:null,error:`OKX HTTP ${i.status}`};let a=await i.json();if(a.error)return{mid:null,error:a.error};let o=a.data?.[0],s=Number(o?.bidPx),c=Number(o?.askPx);return!Number.isFinite(s)||!Number.isFinite(c)?{mid:null,error:`Invalid OKX payload`}:{mid:(s+c)/2,bid:s,ask:c,via:`OKX ${n}`}}function ru(e){let t=W(e);if(t.length!==6)return null;let n=t.slice(0,3),r=t.slice(3,6);return n===r?null:{base:n,quote:r}}async function K(e){let t=ru(e);if(!t)return{mid:null,error:`Not a 6-letter FX pair`};let n=t.base===`CNH`?`CNY`:t.base,r=t.quote===`CNH`?`CNY`:t.quote,i=`/api/price-alarm?action=proxy&url=${encodeURIComponent(`https://api.frankfurter.app/latest?from=${n}&to=${r}`)}`,a=await fetch(i);if(!a.ok)return{mid:null,error:`Frankfurter HTTP ${a.status}`};let o=await a.json();if(o.error)return{mid:null,error:o.error};let s=o.rates?.[r];return Number.isFinite(s)?{mid:s,via:`ECB ${n}/${r}`}:{mid:null,error:`No rate ${n}/${r}`}}function iu(e,t){if(t?.symbolHint)return t.symbolHint;let n=W(e);if(Ql[n])return Ql[n];if($l[n])return $l[n];for(let[e,t]of Object.entries($l))if(n.startsWith(e)&&e.length>=2)return t;let r=ru(n);return r?`${r.base===`CNH`?`CNY`:r.base}${r.quote===`CNH`?`CNY`:r.quote}=X`:/^\d{4}$/.test(n)?`${n}.HK`:n}async function au(e){let t=`/api/price-alarm?action=proxy&url=${encodeURIComponent(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(e)}?interval=1m&range=1d`)}`,n=await fetch(t);if(!n.ok)return{mid:null,error:`Yahoo HTTP ${n.status}`};let r=await n.json();if(r.error)return{mid:null,error:r.error};let i=r.chart?.result?.[0]?.meta?.regularMarketPrice;return Number.isFinite(i)?{mid:i,via:`Yahoo ${e}`}:{mid:null,error:`No Yahoo price`}}async function ou(e,t){let n=ql(t);if(!n)return{mid:null,error:`No quote source matched`};if(!n.liveFetch||n.liveFetch===`none`)return{mid:null,error:`No public live API for this source (catalog only)`,via:n.name};try{if(n.liveFetch===`binance`){let t=await tu(e);if(t.mid!=null)return t;let n=await nu(e);return n.mid==null?t:n}if(n.liveFetch===`okx`)return await nu(e);if(n.liveFetch===`frankfurter`)return await K(e);if(n.liveFetch===`yahoo`)return await au(iu(e,n))}catch(e){return{mid:null,error:e instanceof Error?e.message:String(e)}}return{mid:null,error:`Unsupported liveFetch`}}function su(e){return!!(e?.liveFetch&&e.liveFetch!==`none`)}function cu(e,t){let n=new Map;for(let e of Tl)n.set(e,[]);n.set(`unmatched`,[]);for(let r of e){let e=t[Hl(r)]?.assetClass??Cl(vl(r));(n.get(e)??n.get(`unmatched`)).push(r)}return{classes:Tl.map(e=>{let r=n.get(e)||[],i=Kl(e),a=ql(Yl(e===`forex`?`EURUSD`:e===`crypto`?`BTCUSD`:e===`equity`?`AAPL`:e===`commodity`?`XAUUSD`:`US500`,e)),o=new Map,s=0,c=0;for(let e of r){let n=t[Hl(e)]?.sourceId??null;n&&(s++,o.set(n,(o.get(n)||0)+1),su(ql(n))&&c++)}let l=[...o.entries()].map(([e,t])=>{let n=ql(e);return{id:e,name:n?.name||e,nameZh:n?.nameZh||e,count:t,live:su(n)}}).sort((e,t)=>t.count-e.count);return{assetClass:e,symbolCount:r.length,matchedCount:s,liveCount:c,defaultSource:a,usedSources:l,catalog:i}}),unmatchedCount:(n.get(`unmatched`)||[]).length,totalSymbols:e.length}}function lu(e,t,n){let r={...t};for(let t of e){let e=Hl(t),i=r[e],a=vl(t),o=Cl(a),s=Yl(a,o);i?(n?.forceAll||i.assetClass===`unmatched`||!i.sourceId||o!==`unmatched`&&i.assetClass!==o)&&(r[e]={...i,assetClass:o,sourceId:n?.forceAll||!i.sourceId||i.assetClass===`unmatched`?s:i.sourceId,serverUno:t.serverUno??i.serverUno,serverName:t.serverName??i.serverName}):r[e]={symbol:e,assetClass:o,sourceId:s,thresholdPct:null,notes:``,alarmDismissed:!1,needsReview:!1,serverUno:t.serverUno,serverName:t.serverName}}return r}var uu=`https://quote-ai-troubleshooting-bot.vercel.app/api/lark/price-alarm-alert`,du=`cfd-desk-price-alarm-lark-dedupe-v1`,fu=6e5,pu=1;function mu(){try{let e=localStorage.getItem(du);return e?JSON.parse(e):{}}catch{return{}}}function hu(e){try{let t=Object.entries(e).sort((e,t)=>t[1].at-e[1].at).slice(0,400);localStorage.setItem(du,JSON.stringify(Object.fromEntries(t)))}catch{}}function gu(e){return`${e.key}|${e.trigger}`}function _u(e){return e.marketMid!=null&&Number.isFinite(e.marketMid)&&e.marketMid>0}function vu(e,t=Date.now()){let n=mu(),r=[];for(let i of e){if(!_u(i)||i.trigger===`internal`||!(i.spreadPct>=i.thresholdPct))continue;let e=n[gu(i)];e&&t-e.at<fu&&Math.abs(e.spread-i.spreadPct)<pu||r.push(i)}return r}function yu(e,t=Date.now()){let n=mu();for(let r of e)n[gu(r)]={at:t,spread:r.spreadPct};hu(n)}async function bu(e){let t=vu(e.breaches);if(!t.length)return{ok:!0,skipped:!0,reason:`deduped_or_empty`,breachCount:0};let n=Ds(),r={"Content-Type":`application/json`};n.deskToken?.trim()&&(r[`X-Desk-Token`]=n.deskToken.trim());let i={immediate:!0,dry:e.dry===!0,force:!1,lang:e.lang,breaches:t.map(e=>({symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,spreadPct:e.spreadPct,thresholdPct:e.thresholdPct,bid:e.bid,ask:e.ask,apiMid:e.apiMid??(e.bid+e.ask)/2,marketMid:e.marketMid??null,priceTime:e.priceTime,priceTimeLabel:e.priceTimeLabel,detectedAt:e.detectedAt,trigger:e.trigger}))},a=await fetch(uu,{method:`POST`,headers:r,body:JSON.stringify(i)}),o=await a.json().catch(()=>({}));return a.ok?(o.sent!==!0&&o.ok!==!0||e.dry||o.skipped===!0||yu(t),{ok:!!o.ok,skipped:!!o.skipped,reason:o.reason==null?void 0:String(o.reason),sent:!!o.sent,breachCount:Number(o.breachCount??t.length),raw:o}):{ok:!1,error:String(o.error||`HTTP ${a.status}`),raw:o,breachCount:t.length}}function xu(e){return`${e}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`}function Su(e){return{id:xu(`scan`),at:e.at,source:e.source,apiUrl:e.apiUrl,accepted:e.accepted,reason:e.reason,summary:e.summary}}function Cu(e){return{id:xu(`spr`),at:e.at,kind:`run`,checked:e.checked,breachCount:e.breachCount,thresholdPct:e.thresholdPct}}function wu(e){return{id:xu(`spb`),at:e.at,kind:`breach`,key:e.key,symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,bid:e.bid,ask:e.ask,priceTime:e.priceTime,internalSpreadPct:e.internalSpreadPct,vsSourceSpreadPct:e.vsSourceSpreadPct,sourceId:e.sourceId,sourceMid:e.sourceMid,thresholdPct:e.thresholdPct,trigger:e.trigger,note:e.note}}function Tu(e,t){return[t,...e||[]].slice(0,120)}function Eu(e,t){return t.length?[...t,...e||[]].slice(0,400):e||[]}function Du(e,t){if(typeof document>`u`)return;let n=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t,i.click(),URL.revokeObjectURL(r)}function Ou(e){return Number.isFinite(e.bid)&&Number.isFinite(e.ask)&&e.bid>0&&e.ask>0}function ku(e){return!e.ok||e.rowCount<=0}function Au(e){let t=e.scannedAt??Date.now(),n=e.rows,r=jl(n.filter(Ou)),i=new Map;for(let t of e.previousRows||[])i.set(Hl(t),kl(t.priceTime));let a=i.size>0,o=0,s=0;for(let e of n){if(!Ou(e)){o++;continue}let t=kl(e.priceTime);if(!t)s++;else if(a){let n=Hl(e),r=i.get(n);r!=null&&t<=r&&s++}}let c=[...e.serverResults||[]],l=c.filter(ku);return{scannedAt:t,symbolCount:n.length,noPriceCount:o,notUpdatedCount:s,serverCount:c.length,healthyServerCount:c.length-l.length,unhealthyServerCount:l.length,unhealthyServers:l.map(e=>({serverUno:e.serverUno,serverName:e.serverName,rowCount:e.rowCount,error:e.error,maxPriceTime:e.maxPriceTime,pulledAt:e.pulledAt})),maxPriceTime:r}}function ju(e,t=Date.now()){let n=new Map;for(let t of e){let e=t.serverUno??0,r=n.get(e);r?r.rows.push(t):n.set(e,{name:t.serverName||String(e),rows:[t]})}return[...n.entries()].sort((e,t)=>e[0]-t[0]).map(([e,{name:n,rows:r}])=>{let i=r.filter(Ou);return{serverUno:e,serverName:n,ok:i.length>0,rowCount:r.length,maxPriceTime:jl(i.length?i:r)||void 0,pulledAt:t,error:i.length>0?void 0:`no usable bid/ask`}})}function Mu(e){return{...e,baseSymbol:e.baseSymbol||_l(e.symbol)||e.symbol}}var Nu=`cfd-desk-price-alarm-v1`,Pu=48;function Fu(){return{apiUrl:ko,crawlAllServers:!0,globalThresholdPct:5,lastAcceptedMaxPriceTime:null,configs:{},archive:[],lastLive:null,lastLiveAt:null,staleAlarm:!1,staleAlarmDismissed:!1,lastServerResults:[],lastScanSummary:null,scanLogs:[],spreadLogs:[]}}function Iu(){try{let e=localStorage.getItem(Nu);if(!e)return Fu();let t=JSON.parse(e),n=t.lastLive?.map(Mu)??null,r=(t.archive||[]).map(e=>({...e,rows:(e.rows||[]).map(Mu)}));return{...Fu(),...t,lastLive:n,archive:r,configs:t.configs||{},scanLogs:t.scanLogs||[],spreadLogs:t.spreadLogs||[]}}catch{return Fu()}}function Lu(e){try{let t={...e,archive:e.archive.slice(0,Pu).map((e,t)=>t<8?e:{...e,rows:[]}),scanLogs:(e.scanLogs||[]).slice(0,120),spreadLogs:(e.spreadLogs||[]).slice(0,400)};localStorage.setItem(Nu,JSON.stringify(t))}catch{try{let t={...e,archive:e.archive.slice(0,8).map(e=>({...e,rows:e.rows.slice(0,20)})),scanLogs:(e.scanLogs||[]).slice(0,60),spreadLogs:(e.spreadLogs||[]).slice(0,200),lastLive:e.lastLive};localStorage.setItem(Nu,JSON.stringify(t))}catch{}}}function Ru(e,t){let n={...t};for(let t of e){let e=Hl(t),r=vl(t),i=Cl(r),a=Yl(r,i),o=n[e];o?o.assetClass!==`unmatched`&&o.sourceId||(n[e]={...o,assetClass:i===`unmatched`?o.assetClass:i,sourceId:o.sourceId||a,serverUno:t.serverUno??o.serverUno,serverName:t.serverName??o.serverName}):n[e]={symbol:e,assetClass:i,sourceId:a,thresholdPct:null,notes:``,alarmDismissed:!1,needsReview:!1,serverUno:t.serverUno,serverName:t.serverName}}return n}function zu(e,t){let n={...t,id:`snap-${t.fetchedAt}-${Math.random().toString(36).slice(2,8)}`};return{...e,archive:[n,...e.archive].slice(0,Pu)}}function Bu(e,t){return e?.thresholdPct!=null&&Number.isFinite(e.thresholdPct)?e.thresholdPct:t}function Vu(e){return e.symbol}function Hu(e){return e.baseSymbol||_l(e.symbol)||e.symbol}function Uu(e,t){if(e.kind!==`breach`||!e.symbol||!e.key||!e.trigger||e.trigger!==`vs_source`&&e.trigger!==`both`)return null;let n=e.sourceMid;if(n==null||!Number.isFinite(n)||!(n>0))return null;let r=e.vsSourceSpreadPct;if(r==null||!Number.isFinite(r))return null;let i=e.thresholdPct??0;if(!(r>=i))return null;let a=e.bid??0,o=e.ask??0;return{key:e.key,symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,spreadPct:r,thresholdPct:i,bid:a,ask:o,apiMid:Ml(a,o),marketMid:n,priceTime:e.priceTime||``,priceTimeLabel:t,detectedAt:e.at,trigger:`vs_source`}}function Wu(e){return e.includes(`/price-alarm/ingest`)?`ingest`:e.includes(`/price-alarm/sources`)?`sources`:e.includes(`/price-alarm/logs`)?`logs`:`monitor`}function Gu(){let{lang:e,t,tf:n,setLang:r,langLabel:i,zh:a,larkLang:o}=z(),s=Wu(lt().pathname),[c,l]=(0,v.useState)(()=>Iu()),[u,d]=(0,v.useState)(!1),[f,p]=(0,v.useState)(null),[m,h]=(0,v.useState)(!1),[g,_]=(0,v.useState)(``),[y,b]=(0,v.useState)(``),[x,S]=(0,v.useState)(`all`),[C,w]=(0,v.useState)(null),[T,E]=(0,v.useState)({}),[D,O]=(0,v.useState)(!1),[ee,k]=(0,v.useState)(!1),[A,te]=(0,v.useState)(!1),[ne,j]=(0,v.useState)(null),[re,ie]=(0,v.useState)(null),[ae,oe]=(0,v.useState)(`all`),[se,ce]=(0,v.useState)(`scan`);(0,v.useEffect)(()=>{Lu(c)},[c]);let le=c.lastLive||[],ue=(0,v.useMemo)(()=>{let e=y.trim().toUpperCase();return le.filter(t=>{let n=Hl(t),r=c.configs[n];if(x!==`all`&&(r?.assetClass||Cl(vl(t)))!==x||ae!==`all`&&String(t.serverUno??``)!==ae||e&&!t.symbol.toUpperCase().includes(e)&&!Hu(t).toUpperCase().includes(e)&&!(t.serverName||``).toUpperCase().includes(e))return!1;if(ee){let e=Bu(r,c.globalThresholdPct),t=T[n],i=t?.spreadPct!=null&&t.spreadPct>=e&&!r?.alarmDismissed,a=t?.spreadPct==null&&t?.internalPct!=null&&t.internalPct>=e&&!r?.sourceId&&!r?.alarmDismissed;if(!(i||a||r?.needsReview))return!1}return!0})},[le,y,x,ae,ee,c.configs,c.globalThresholdPct,T]),de=(0,v.useMemo)(()=>{let e=0;c.staleAlarm&&!c.staleAlarmDismissed&&e++;for(let t of le){let n=Hl(t),r=c.configs[n],i=Bu(r,c.globalThresholdPct),a=T[n];r?.alarmDismissed||(a?.spreadPct!=null&&a.spreadPct>=i||a?.spreadPct==null&&!r?.sourceId&&a?.internalPct!=null&&a.internalPct>=i)&&e++}return e},[le,T,c]),fe=(0,v.useCallback)((e,t)=>{let n=e.map(e=>Uu(e,e.key?t?.[e.key]:void 0)).filter(e=>!!e);n.length&&bu({breaches:n,lang:o}).then(e=>{e.skipped||j(JSON.stringify({mode:`immediate`,at:new Date().toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1})+` SGT`,...e},null,2))}).catch(e=>{j(e instanceof Error?e.message:String(e))})},[o]),pe=(0,v.useCallback)((e,n,r,i,a=`crawl`)=>{if(!e.length)throw Error(t(`paErrNoRows`));let o=e.filter(Ou),s=jl(o.length?o:e),c=Date.now(),u=r?`force`:a;l(t=>{let a=i??t.lastServerResults,l=Au({rows:e,serverResults:a,previousRows:t.lastLive,scannedAt:c}),d={...t,apiUrl:n||t.apiUrl,lastServerResults:a,lastScanSummary:l};if(!r&&t.lastAcceptedMaxPriceTime!=null&&s!==``&&s===t.lastAcceptedMaxPriceTime)return d=zu(d,{fetchedAt:c,apiUrl:d.apiUrl,accepted:!1,reason:`stale_priceTime`,maxPriceTime:s,rows:e}),d={...d,scanLogs:Tu(d.scanLogs,Su({at:c,source:u,apiUrl:d.apiUrl,accepted:!1,reason:`stale_priceTime`,summary:l})),staleAlarm:!0,staleAlarmDismissed:!1},d;let f=Ru(e,d.configs),p=[];for(let t of e){if(!Ou(t))continue;let e=Hl(t),n=f[e],r=Bu(n,d.globalThresholdPct),i=Nl(t.bid,t.ask);i>=r&&(f={...f,[e]:{...n,needsReview:!0,alarmDismissed:!1}},p.push(wu({at:c,key:e,symbol:t.symbol,serverUno:t.serverUno,serverName:t.serverName,bid:t.bid,ask:t.ask,priceTime:String(t.priceTime),internalSpreadPct:i,vsSourceSpreadPct:null,sourceId:n?.sourceId??null,sourceMid:null,thresholdPct:r,trigger:`internal`,note:`scan_internal_width`})))}d=zu(d,{fetchedAt:c,apiUrl:d.apiUrl,accepted:!0,maxPriceTime:s,rows:e});let m=[Cu({at:c,checked:o.length,breachCount:p.length,thresholdPct:d.globalThresholdPct}),...p];return{...d,configs:f,lastLive:e,lastLiveAt:c,lastAcceptedMaxPriceTime:s,staleAlarm:!1,staleAlarmDismissed:!1,scanLogs:Tu(d.scanLogs,Su({at:c,source:u,apiUrl:d.apiUrl,accepted:!0,summary:l})),spreadLogs:Eu(d.spreadLogs,m)}})},[t]),me=async e=>{d(!0),p(null),ie(null);try{let t=c.apiUrl.trim()||`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`,r=await Vl({baseUrl:t,crawlAll:c.crawlAllServers!==!1,concurrency:4,onProgress:e=>{let t=e.current?`${e.current.serverUno} ${e.current.serverName}`:``;ie(`${e.done}/${e.total} ${t}`)}}),i=r.results.filter(e=>e.ok&&e.rowCount>0).length,a=zl(r.results),o=r.results.filter(e=>!e.ok||e.rowCount<=0).length;if(!r.rows.length){let i=Date.now(),s=Au({rows:[],serverResults:r.results,previousRows:c.lastLive,scannedAt:i});l(n=>({...n,apiUrl:t||n.apiUrl,lastServerResults:r.results,lastScanSummary:s,scanLogs:Tu(n.scanLogs,Su({at:i,source:e?`force`:`crawl`,apiUrl:t||n.apiUrl,accepted:!1,reason:`crawl_all_failed`,summary:s}))}));let u=n(`paCrawlAllFailed`,{n:r.results.length||o});p(a?`${u}\n\n${a}`:u),ie(null);return}pe(r.rows,t,e,r.results,e?`force`:`crawl`),ie(n(`paCrawlDone`,{ok:i,total:r.results.length,rows:r.rows.length})),o>0&&a&&p(`${n(`paCrawlPartialWarn`,{fail:o,total:r.results.length})}\n\n${a}`)}catch(e){p(e instanceof Error?e.message:String(e))}finally{d(!1)}},he=()=>void me(!1),M=()=>void me(!0),ge=()=>{p(null);let e=Al(Ul).map(e=>({...e,serverUno:45,serverName:`IV`})),t=Date.now();l(e=>({...e,apiUrl:Wl,crawlAllServers:!1})),pe(e,Wl,!1,[{serverUno:45,serverName:`IV`,ok:!0,rowCount:e.length,maxPriceTime:jl(e),pulledAt:t}],`sample`)},_e=()=>{p(null);try{let e=Al(JSON.parse(g)).map(e=>({...e,serverUno:e.serverUno??45,serverName:e.serverName??`IV`})),t=Date.now();pe(e,c.apiUrl||`pasted://json`,!1,ju(e,t),`paste`),h(!1)}catch(e){p(e instanceof Error?e.message:String(e))}},N=e=>e==null||!Number.isFinite(e)?`—`:`${new Date(e).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1})} SGT`,P=(0,v.useCallback)(async(e,n)=>{O(!0);let r={},i=[],a=Date.now(),o=[...e],s=Array.from({length:4},async()=>{for(;o.length;){let e=o.shift();if(!e)break;let s=Hl(e),l=n[s],u=Bu(l,c.globalThresholdPct),d=Ml(e.bid,e.ask),f=Nl(e.bid,e.ask),p=l?.sourceId??null;if(!p){r[s]={mid:null,apiMid:d,spreadPct:null,internalPct:f,error:t(`paNoSourceMatched`)},Ou(e)&&f>=u&&i.push(wu({at:a,key:s,symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,bid:e.bid,ask:e.ask,priceTime:String(e.priceTime),internalSpreadPct:f,vsSourceSpreadPct:null,sourceId:null,sourceMid:null,thresholdPct:u,trigger:`internal`,note:`no_source`}));continue}let m=await ou(vl(e),p),h=m.mid!=null&&Number.isFinite(m.mid)&&d>0?Pl(d,m.mid):null;r[s]={mid:m.mid,apiMid:d,spreadPct:h,internalPct:f,error:m.error,via:m.via},h!=null&&h>=u&&i.push(wu({at:a,key:s,symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,bid:e.bid,ask:e.ask,priceTime:String(e.priceTime),internalSpreadPct:f,vsSourceSpreadPct:h,sourceId:p,sourceMid:m.mid,thresholdPct:u,trigger:`vs_source`,note:`mid_vs_market`}))}});if(await Promise.all(s),E(r),l(t=>{let n=t.configs;for(let e of i){if(!e.key)continue;let t=n[e.key];t&&!t.alarmDismissed&&(n={...n,[e.key]:{...t,needsReview:!0}})}return{...t,configs:n,spreadLogs:Eu(t.spreadLogs,[Cu({at:a,checked:e.length,breachCount:i.length,thresholdPct:c.globalThresholdPct}),...i])}}),i.length){let t={};for(let n of e)t[Hl(n)]=n.priceTimeLabel;let r=i.filter(e=>e.key?!n[e.key]?.alarmDismissed:!1);fe(r,t)}O(!1)},[t,c.globalThresholdPct,fe]);(0,v.useEffect)(()=>{le.length&&P(le,c.configs)},[c.lastLiveAt]);let ve=(e,t)=>{l(n=>({...n,configs:{...n.configs,[e]:{...n.configs[e],symbol:e,...t}}}))},ye=async e=>{te(!0),j(null);try{let t=Date.now(),n=[];for(let e of le){if(!Ou(e))continue;let r=Hl(e),i=c.configs[r];if(i?.alarmDismissed)continue;let a=T[r],o=Bu(i,c.globalThresholdPct);a?.spreadPct!=null&&a.mid!=null&&Number.isFinite(a.mid)&&a.mid>0&&a.spreadPct>=o&&n.push({key:r,symbol:e.symbol,serverUno:e.serverUno,serverName:e.serverName,spreadPct:a.spreadPct,thresholdPct:o,bid:e.bid,ask:e.ask,apiMid:a.apiMid??Ml(e.bid,e.ask),marketMid:a.mid,priceTime:String(e.priceTime),priceTimeLabel:e.priceTimeLabel,detectedAt:t,trigger:`vs_source`})}if(!n.length){j(JSON.stringify({ok:!0,skipped:!0,reason:`no_live_peer_breaches`,hint:a?`没有「API中间价 vs 有效友商中间价」超阈项；友商价为空的不会推 Lark。`:`No mid-vs-live-peer breaches; rows with empty peer mid are not pushed to Lark.`},null,2));return}let r=await bu({breaches:n,lang:o,dry:e===`dry`});j(JSON.stringify(r.raw??r,null,2))}catch(e){j(e instanceof Error?e.message:String(e))}finally{te(!1)}},be=C?c.configs[C]:null,xe=be?Kl(be.assetClass):[],Se=C?Po(C):null,F=ue.map(e=>{let t=Hl(e),n=c.configs[t],r=n?.assetClass||Cl(vl(e)),i=ql(n?.sourceId),o=T[t],s=Bu(n,c.globalThresholdPct),l=o?.spreadPct!=null&&o.spreadPct>=s,u=o?.spreadPct==null&&!n?.sourceId&&o?.internalPct!=null&&o.internalPct>=s,d=!n?.alarmDismissed&&(l||u),f=!!(n?.needsReview||d),p=!n?.sourceId||r===`unmatched`;return{r:e,key:t,ac:r,srcName:i?a?i.nameZh:i.name:n?.sourceId||null,srcKind:i?Zl(i.kind,a):null,L:o,thr:s,over:d,yellow:f,sourceMissing:p}}),Ce=(e,n)=>(0,R.jsxs)(`div`,{className:n?`pa-card-actions`:`pa-actions-cell`,children:[(0,R.jsx)(`button`,{type:`button`,className:n?`archive-btn`:`text-link`,onClick:()=>w(e.key),children:t(`paReview`)}),e.over&&(0,R.jsx)(`button`,{type:`button`,className:n?`archive-btn`:`text-link`,onClick:()=>ve(e.key,{alarmDismissed:!0}),children:t(`paDismiss`)})]}),we=(0,v.useMemo)(()=>{let e=new Map;for(let t of le)t.serverUno!=null&&e.set(t.serverUno,t.serverName||String(t.serverUno));return[...e.entries()].sort((e,t)=>e[0]-t[0])},[le]),Te=(0,v.useMemo)(()=>cu(le,c.configs),[le,c.configs]),Ee=()=>{if(!le.length)return;let e=lu(le,c.configs,{forceAll:!0});l(t=>({...t,configs:e})),P(le,e)};return(0,R.jsxs)(`div`,{className:`panel price-alarm-page`,children:[(0,R.jsxs)(`header`,{className:`panel-head pa-panel-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`kicker`,children:t(`paKicker`)}),(0,R.jsxs)(`h2`,{children:[t(`paTitle`),de>0&&(0,R.jsx)(`span`,{className:`pa-alarm-badge pa-alarm-badge-inline`,title:t(`paActiveAlarms`),children:de})]}),(0,R.jsx)(`p`,{className:`muted pa-sub desktop-copy`,children:t(`paSub`)}),(0,R.jsx)(`p`,{className:`muted pa-sub mobile-copy`,children:t(`paSubShort`)})]}),(0,R.jsx)(`div`,{className:`lang-switch pa-lang-switch`,role:`group`,"aria-label":t(`paLangSwitch`),children:Object.keys(i).map(t=>(0,R.jsx)(`button`,{type:`button`,className:e===t?`active`:``,onClick:()=>r(t),children:i[t]},t))})]}),c.staleAlarm&&!c.staleAlarmDismissed&&(0,R.jsxs)(`div`,{className:`pa-banner pa-banner-stale`,role:`alert`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`strong`,{children:t(`paStaleTitle`)}),(0,R.jsx)(`p`,{className:`muted`,children:t(`paStaleBody`)})]}),(0,R.jsxs)(`div`,{className:`pa-banner-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:u,onClick:()=>void M(),children:t(`paPullRetry`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>l(e=>({...e,staleAlarmDismissed:!0})),children:t(`paDismiss`)})]})]}),(0,R.jsx)(`div`,{className:`subnav-scroll`,"data-scroll-hint":`1`,children:(0,R.jsxs)(`div`,{className:`subnav`,role:`tablist`,"aria-label":t(`paTabAria`),children:[(0,R.jsxs)(Cn,{to:`/price-alarm`,end:!0,children:[t(`paTabMonitor`),de>0?` (${de})`:``]}),(0,R.jsx)(Cn,{to:`/price-alarm/ingest`,children:t(`paTabIngest`)}),(0,R.jsxs)(Cn,{to:`/price-alarm/sources`,children:[t(`paTabSources`),Te.unmatchedCount>0?` (${Te.unmatchedCount})`:``]}),(0,R.jsx)(Cn,{to:`/price-alarm/logs`,children:t(`paTabLogs`)})]})}),f&&(0,R.jsxs)(`div`,{className:`pa-error-panel`,role:`alert`,children:[(0,R.jsxs)(`div`,{className:`pa-error-panel-head`,children:[(0,R.jsx)(`strong`,{children:t(`paCrawlErrorLog`)}),(0,R.jsx)(`button`,{type:`button`,className:`text-link`,onClick:()=>p(null),children:t(`paDismiss`)})]}),(0,R.jsx)(`pre`,{className:`pa-error-log`,children:f})]}),s===`monitor`&&(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`div`,{className:`pa-monitor-strip cardish`,children:[(0,R.jsxs)(`div`,{className:`pa-monitor-strip-main`,children:[(0,R.jsx)(`span`,{className:`muted`,children:t(`paMonitorStrip`)}),c.lastScanSummary?(0,R.jsxs)(`span`,{className:`pa-meta`,children:[new Date(c.lastScanSummary.scannedAt).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}),` `,`SGT · `,c.lastScanSummary.symbolCount,` `,t(`paSymbols`),(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-noprice`,children:[` `,`· `,t(`paScanNoPrice`),` `,c.lastScanSummary.noPriceCount]}),(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-stale`,children:[` `,`· `,t(`paScanNotUpdated`),` `,c.lastScanSummary.notUpdatedCount]}),(0,R.jsxs)(`span`,{className:`pa-chip-inline ${c.lastScanSummary.unhealthyServerCount>0?`pa-chip-health is-bad`:`pa-chip-health is-ok`}`,children:[` `,`· `,c.lastScanSummary.healthyServerCount,`/`,c.lastScanSummary.serverCount,` srv`]})]}):(0,R.jsx)(`span`,{className:`muted`,children:t(`paEmpty`)})]}),(0,R.jsxs)(`div`,{className:`pa-row-actions`,children:[(0,R.jsx)(Cn,{to:`/price-alarm/ingest`,className:`archive-btn primary-archive`,children:t(`paMonitorGoIngest`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:u,onClick:()=>void he(),children:t(u?`paPulling`:`paPull`)})]})]}),(0,R.jsxs)(`section`,{className:`pa-filters`,children:[(0,R.jsx)(`input`,{className:`pa-search`,value:y,onChange:e=>b(e.target.value),placeholder:t(`paSearchPh`)}),(0,R.jsxs)(`select`,{className:`ao-select pa-class-select`,value:x,onChange:e=>S(e.target.value),children:[(0,R.jsx)(`option`,{value:`all`,children:t(`paFilterAll`)}),(0,R.jsx)(`option`,{value:`forex`,children:wl(`forex`,a?`zh`:`en`)}),(0,R.jsx)(`option`,{value:`crypto`,children:wl(`crypto`,a?`zh`:`en`)}),(0,R.jsx)(`option`,{value:`commodity`,children:wl(`commodity`,a?`zh`:`en`)}),(0,R.jsx)(`option`,{value:`equity`,children:wl(`equity`,a?`zh`:`en`)}),(0,R.jsx)(`option`,{value:`index`,children:wl(`index`,a?`zh`:`en`)}),(0,R.jsx)(`option`,{value:`unmatched`,children:wl(`unmatched`,a?`zh`:`en`)})]}),(0,R.jsxs)(`select`,{className:`ao-select pa-class-select`,value:ae,onChange:e=>oe(e.target.value),children:[(0,R.jsx)(`option`,{value:`all`,children:t(`paFilterAllServers`)}),we.map(([e,t])=>(0,R.jsxs)(`option`,{value:String(e),children:[e,` · `,t]},e))]}),(0,R.jsxs)(`label`,{className:`pa-check`,children:[(0,R.jsx)(`input`,{type:`checkbox`,checked:ee,onChange:e=>k(e.target.checked)}),t(`paAlarmsOnly`)]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!le.length||D,onClick:()=>void P(le,c.configs),children:t(`paRefreshSpreads`)})]}),(0,R.jsx)(`div`,{className:`pa-table-wrap pa-desktop-only`,children:(0,R.jsxs)(`table`,{className:`pa-table`,children:[(0,R.jsx)(`thead`,{children:(0,R.jsxs)(`tr`,{children:[(0,R.jsx)(`th`,{children:t(`paColServer`)}),(0,R.jsx)(`th`,{children:t(`paColSymbol`)}),(0,R.jsx)(`th`,{children:t(`paColBaseSymbol`)}),(0,R.jsx)(`th`,{children:t(`paColClass`)}),(0,R.jsx)(`th`,{children:t(`paColBidAsk`)}),(0,R.jsx)(`th`,{children:t(`paColPriceTime`)}),(0,R.jsx)(`th`,{children:t(`paColSource`)}),(0,R.jsx)(`th`,{children:t(`paColInternal`)}),(0,R.jsx)(`th`,{children:t(`paColVsSource`)}),(0,R.jsx)(`th`,{children:t(`paColThr`)}),(0,R.jsx)(`th`,{children:t(`paColActions`)})]})}),(0,R.jsxs)(`tbody`,{children:[!F.length&&(0,R.jsx)(`tr`,{children:(0,R.jsx)(`td`,{colSpan:11,className:`muted`,children:t(`paEmpty`)})}),F.map(e=>(0,R.jsxs)(`tr`,{className:[e.yellow?`pa-row-yellow`:``,e.over?`pa-row-alarm`:``].filter(Boolean).join(` `),children:[(0,R.jsx)(`td`,{className:`mono`,children:e.r.serverUno==null?`—`:(0,R.jsxs)(R.Fragment,{children:[e.r.serverUno,(0,R.jsxs)(`span`,{className:`pa-kind`,children:[` · `,e.r.serverName||`—`]})]})}),(0,R.jsxs)(`td`,{children:[(0,R.jsx)(`code`,{children:Vu(e.r)}),e.over&&(0,R.jsx)(`span`,{className:`pa-dot`,title:t(`paAlarmActive`)})]}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`code`,{children:Hu(e.r)})}),(0,R.jsx)(`td`,{children:e.ac===`unmatched`?(0,R.jsx)(`span`,{className:`pa-unmatched`,children:wl(e.ac,a?`zh`:`en`)}):wl(e.ac,a?`zh`:`en`)}),(0,R.jsxs)(`td`,{className:`mono`,children:[e.r.bid,` / `,e.r.ask,(0,R.jsxs)(`div`,{className:`pa-kind`,children:[`mid `,Fl(e.L?.apiMid??Ml(e.r.bid,e.r.ask))]})]}),(0,R.jsx)(`td`,{className:`mono`,children:e.r.priceTimeLabel}),(0,R.jsx)(`td`,{children:e.sourceMissing?(0,R.jsx)(`span`,{className:`pa-unmatched`,children:t(`paNoSource`)}):(0,R.jsxs)(`span`,{children:[e.srcName,e.srcKind&&(0,R.jsxs)(`span`,{className:`pa-kind`,children:[` · `,e.srcKind]})]})}),(0,R.jsx)(`td`,{className:`mono`,children:Il(e.L?.internalPct)}),(0,R.jsxs)(`td`,{className:`mono`,title:e.L?.error||e.L?.via||``,children:[e.L?.spreadPct==null?e.L?.error?`—`:`…`:(0,R.jsxs)(R.Fragment,{children:[Il(e.L.spreadPct),(0,R.jsxs)(`div`,{className:`pa-kind`,children:[Fl(e.L.apiMid),` → `,Fl(e.L.mid)]})]}),e.L?.error&&(0,R.jsx)(`span`,{className:`pa-live-err`,children:` *`})]}),(0,R.jsxs)(`td`,{className:`mono`,children:[e.thr.toFixed(2),`%`]}),(0,R.jsx)(`td`,{children:Ce(e)})]},e.key))]})]})}),(0,R.jsxs)(`div`,{className:`pa-card-list pa-mobile-only`,"aria-live":`polite`,children:[!F.length&&(0,R.jsx)(`p`,{className:`muted pa-empty-card`,children:t(`paEmpty`)}),F.map(e=>(0,R.jsxs)(`article`,{className:[`pa-card`,e.yellow?`pa-row-yellow`:``,e.over?`pa-row-alarm`:``].filter(Boolean).join(` `),children:[(0,R.jsxs)(`header`,{className:`pa-card-head`,children:[(0,R.jsxs)(`div`,{className:`pa-card-title`,children:[(0,R.jsx)(`code`,{children:Vu(e.r)}),e.over&&(0,R.jsx)(`span`,{className:`pa-dot`,title:t(`paAlarmActive`)})]}),(0,R.jsxs)(`span`,{className:e.ac===`unmatched`?`pa-unmatched pa-card-class`:`pa-card-class`,children:[e.r.serverUno==null?``:`${e.r.serverUno} · ${e.r.serverName||``}`,` `,wl(e.ac,a?`zh`:`en`)]})]}),(0,R.jsxs)(`dl`,{className:`pa-card-grid`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColBaseSymbol`)}),(0,R.jsx)(`dd`,{children:(0,R.jsx)(`code`,{children:Hu(e.r)})})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColBidAsk`)}),(0,R.jsxs)(`dd`,{className:`mono`,children:[e.r.bid,` / `,e.r.ask,(0,R.jsxs)(`div`,{className:`pa-kind`,children:[`mid `,Fl(e.L?.apiMid??Ml(e.r.bid,e.r.ask))]})]})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColPriceTime`)}),(0,R.jsx)(`dd`,{className:`mono`,children:e.r.priceTimeLabel})]}),(0,R.jsxs)(`div`,{className:`pa-card-span`,children:[(0,R.jsx)(`dt`,{children:t(`paColSource`)}),(0,R.jsx)(`dd`,{children:e.sourceMissing?(0,R.jsx)(`span`,{className:`pa-unmatched`,children:t(`paNoSource`)}):(0,R.jsxs)(R.Fragment,{children:[e.srcName,e.srcKind&&(0,R.jsxs)(`span`,{className:`pa-kind`,children:[` · `,e.srcKind]})]})})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColInternal`)}),(0,R.jsx)(`dd`,{className:`mono`,children:Il(e.L?.internalPct)})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColVsSource`)}),(0,R.jsxs)(`dd`,{className:`mono`,title:e.L?.error||e.L?.via||``,children:[e.L?.spreadPct==null?e.L?.error?`—`:`…`:(0,R.jsxs)(R.Fragment,{children:[Il(e.L.spreadPct),(0,R.jsxs)(`div`,{className:`pa-kind`,children:[Fl(e.L.apiMid),` → `,Fl(e.L.mid)]})]}),e.L?.error&&(0,R.jsx)(`span`,{className:`pa-live-err`,children:` *`})]})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t(`paColThr`)}),(0,R.jsxs)(`dd`,{className:`mono`,children:[e.thr.toFixed(2),`%`]})]})]}),Ce(e,!0)]},e.key))]})]}),s===`ingest`&&(0,R.jsxs)(`section`,{className:`pa-ingest cardish open`,children:[(0,R.jsx)(`div`,{className:`pa-ingest-head`,children:(0,R.jsx)(`h3`,{children:t(`paIngestTitle`)})}),(0,R.jsxs)(`div`,{className:`pa-ingest-body`,children:[(0,R.jsx)(`p`,{className:`muted pa-hint desktop-copy`,children:t(`paIngestHint`)}),(0,R.jsx)(`p`,{className:`muted pa-hint mobile-copy`,children:t(`paIngestHintShort`)}),(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:t(`paApiUrl`)}),(0,R.jsx)(`input`,{value:c.apiUrl,onChange:e=>l(t=>({...t,apiUrl:e.target.value})),placeholder:`http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}`,spellCheck:!1,inputMode:`url`,autoCapitalize:`off`,autoCorrect:`off`})]}),(0,R.jsxs)(`label`,{className:`pa-check pa-crawl-all`,children:[(0,R.jsx)(`input`,{type:`checkbox`,checked:c.crawlAllServers!==!1,onChange:e=>l(t=>({...t,crawlAllServers:e.target.checked}))}),t(`paCrawlAll`),` (`,Oo.length,`)`]}),(0,R.jsxs)(`div`,{className:`pa-row-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:u,onClick:he,children:t(u?`paPulling`:`paPull`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>h(e=>!e),children:t(`paPasteJson`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:ge,children:t(`paLoadSample`)}),(0,R.jsxs)(`label`,{className:`pa-thresh`,children:[(0,R.jsx)(`span`,{children:t(`paGlobalThreshold`)}),(0,R.jsx)(`input`,{type:`number`,min:.01,step:.01,inputMode:`decimal`,value:c.globalThresholdPct,onChange:e=>l(t=>({...t,globalThresholdPct:Math.max(.01,Number(e.target.value)||5)}))}),(0,R.jsx)(`span`,{children:`%`})]})]}),re&&(0,R.jsx)(`p`,{className:`muted pa-meta`,children:re}),m&&(0,R.jsxs)(`div`,{className:`pa-paste`,children:[(0,R.jsx)(`textarea`,{rows:6,value:g,onChange:e=>_(e.target.value),placeholder:`{"header":["sym","bid","ask","priceTime"],"data":[...]}`,spellCheck:!1}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:_e,children:t(`paApplyPaste`)})]}),c.lastScanSummary&&(0,R.jsxs)(`div`,{className:`pa-scan-summary`,role:`status`,"aria-live":`polite`,children:[(0,R.jsxs)(`div`,{className:`pa-scan-chips`,children:[(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-time`,children:[(0,R.jsx)(`em`,{children:t(`paScanAt`)}),(0,R.jsxs)(`strong`,{children:[new Date(c.lastScanSummary.scannedAt).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}),` `,`SGT`]})]}),(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-symbols`,children:[(0,R.jsx)(`em`,{children:t(`paScanSymbols`)}),(0,R.jsx)(`strong`,{children:c.lastScanSummary.symbolCount})]}),(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-noprice${c.lastScanSummary.noPriceCount>0?` is-hot`:``}`,children:[(0,R.jsx)(`em`,{children:t(`paScanNoPrice`)}),(0,R.jsx)(`strong`,{children:c.lastScanSummary.noPriceCount})]}),(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-stale${c.lastScanSummary.notUpdatedCount>0?` is-hot`:``}`,children:[(0,R.jsx)(`em`,{children:t(`paScanNotUpdated`)}),(0,R.jsx)(`strong`,{children:c.lastScanSummary.notUpdatedCount})]}),(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-servers`,children:[(0,R.jsx)(`em`,{children:t(`paScanServers`)}),(0,R.jsxs)(`strong`,{children:[c.lastScanSummary.healthyServerCount,`/`,c.lastScanSummary.serverCount]})]}),(0,R.jsxs)(`span`,{className:`pa-chip pa-chip-health${c.lastScanSummary.unhealthyServerCount>0?` is-bad`:` is-ok`}`,children:[(0,R.jsx)(`em`,{children:t(`paScanHealth`)}),(0,R.jsx)(`strong`,{children:c.lastScanSummary.unhealthyServerCount>0?t(`paScanUnhealthy`).replace(`{n}`,String(c.lastScanSummary.unhealthyServerCount)):t(`paScanHealthy`)})]})]}),c.lastScanSummary.maxPriceTime&&(0,R.jsxs)(`p`,{className:`pa-scan-maxpt muted`,children:[t(`paPriceTimeMax`),` `,(0,R.jsx)(`code`,{children:c.lastScanSummary.maxPriceTime}),D?` · ${t(`paComparing`)}`:``]})]}),(c.lastServerResults?.length??0)>0&&(0,R.jsxs)(`div`,{className:`pa-source-health`,role:`region`,"aria-label":t(`paSourceHealthTitle`),children:[(0,R.jsxs)(`div`,{className:`pa-source-health-head`,children:[(0,R.jsx)(`h4`,{children:t(`paSourceHealthTitle`)}),(0,R.jsx)(`p`,{className:`muted`,children:t(`paSourceHealthSub`)})]}),(0,R.jsx)(`div`,{className:`pa-source-health-wrap`,children:(0,R.jsxs)(`table`,{className:`pa-source-health-table`,children:[(0,R.jsx)(`thead`,{children:(0,R.jsxs)(`tr`,{children:[(0,R.jsx)(`th`,{children:t(`paColServer`)}),(0,R.jsx)(`th`,{children:t(`paSourceHealthStatus`)}),(0,R.jsx)(`th`,{children:t(`paSourcePullAt`)}),(0,R.jsx)(`th`,{children:t(`paSourceUploadAt`)}),(0,R.jsx)(`th`,{children:t(`paScanSymbols`)})]})}),(0,R.jsx)(`tbody`,{children:[...c.lastServerResults||[]].sort((e,t)=>e.serverUno-t.serverUno).map(e=>{let n=ku(e);return(0,R.jsxs)(`tr`,{className:n?`is-bad`:`is-ok`,children:[(0,R.jsx)(`td`,{children:(0,R.jsxs)(`code`,{children:[e.serverUno,` · `,e.serverName]})}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`span`,{className:`pa-chip-inline pa-chip-health ${n?`is-bad`:`is-ok`}`,children:n?e.error||t(`paScanEmptyServer`):t(`paSourceHealthy`)})}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`time`,{dateTime:e.pulledAt?new Date(e.pulledAt).toISOString():void 0,children:N(e.pulledAt)})}),(0,R.jsx)(`td`,{children:(0,R.jsx)(`code`,{title:t(`paSourceUploadHint`),children:e.maxPriceTime||`—`})}),(0,R.jsx)(`td`,{children:e.rowCount})]},e.serverUno)})})]})})]})]})]}),s===`sources`&&(0,R.jsx)(`section`,{className:`pa-sources-tab`,children:le.length>0?(0,R.jsxs)(`div`,{className:`pa-source-coverage`,role:`region`,"aria-label":t(`paCoverageTitle`),children:[(0,R.jsxs)(`div`,{className:`pa-source-coverage-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`h4`,{children:t(`paCoverageTitle`)}),(0,R.jsx)(`p`,{className:`muted`,children:t(`paCoverageSub`)})]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!le.length,onClick:Ee,children:t(`paCoverageRematch`)})]}),(0,R.jsx)(`p`,{className:`pa-coverage-summary muted`,children:t(`paCoverageSummary`).replace(`{matched}`,String(Te.totalSymbols-Te.unmatchedCount)).replace(`{total}`,String(Te.totalSymbols)).replace(`{unmatched}`,String(Te.unmatchedCount))}),(0,R.jsx)(`div`,{className:`pa-coverage-grid`,children:Te.classes.map(e=>{let n=e.defaultSource,r=!!(n?.liveFetch&&n.liveFetch!==`none`);return(0,R.jsxs)(`article`,{className:`pa-coverage-card`,children:[(0,R.jsxs)(`header`,{children:[(0,R.jsx)(`strong`,{children:wl(e.assetClass,a?`zh`:`en`)}),(0,R.jsxs)(`span`,{className:`pa-coverage-count`,children:[e.matchedCount,`/`,e.symbolCount,` · `,e.liveCount,` `,t(`paCoverageLive`)]})]}),(0,R.jsxs)(`p`,{className:`pa-coverage-default`,children:[(0,R.jsx)(`em`,{children:t(`paCoverageDefault`)}),` `,n?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`strong`,{children:a?n.nameZh:n.name}),(0,R.jsx)(`span`,{className:`pa-chip-inline pa-chip-health ${r?`is-ok`:`is-bad`}`,children:t(r?`paCoverageLiveOk`:`paCoverageCatalogOnly`)})]}):`—`]}),e.usedSources.length>0?(0,R.jsx)(`ul`,{className:`pa-coverage-used`,children:e.usedSources.slice(0,4).map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`code`,{children:a?e.nameZh:e.name}),(0,R.jsxs)(`span`,{children:[`×`,e.count]}),e.live&&(0,R.jsx)(`span`,{className:`pa-chip-inline pa-chip-health is-ok`,children:t(`paCoverageLive`)})]},e.id))}):(0,R.jsx)(`p`,{className:`muted pa-coverage-empty`,children:t(`paCoverageNoSymbols`)}),(0,R.jsxs)(`details`,{className:`pa-coverage-catalog`,children:[(0,R.jsx)(`summary`,{children:t(`paCoverageCatalog`).replace(`{n}`,String(e.catalog.length))}),(0,R.jsx)(`ol`,{children:e.catalog.map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsxs)(`span`,{children:[a?e.nameZh:e.name,` `,(0,R.jsxs)(`em`,{className:`muted`,children:[`(`,Zl(e.kind,a),`)`]})]}),e.liveFetch&&e.liveFetch!==`none`?(0,R.jsx)(`span`,{className:`pa-chip-inline pa-chip-health is-ok`,children:t(`paCoverageLive`)}):(0,R.jsx)(`span`,{className:`muted`,children:t(`paCoverageCatalogOnly`)})]},e.id))})]})]},e.assetClass)})}),Te.unmatchedCount>0&&(0,R.jsx)(`p`,{className:`pa-coverage-unmatched`,children:t(`paCoverageUnmatched`).replace(`{n}`,String(Te.unmatchedCount))})]}):(0,R.jsx)(`p`,{className:`muted`,children:t(`paEmpty`)})}),s===`logs`&&(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`section`,{className:`pa-lark cardish`,children:[(0,R.jsx)(`h3`,{children:t(`paLarkTitle`)}),(0,R.jsx)(`p`,{className:`muted pa-hint`,children:t(`paLarkHint`)}),(0,R.jsxs)(`div`,{className:`pa-row-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:A,onClick:()=>void ye(`dry`),children:t(A?`paLarkBusy`:`paLarkDry`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:A,onClick:()=>void ye(`send`),children:t(`paLarkSend`)})]}),ne&&(0,R.jsx)(`pre`,{className:`pa-lark-out`,children:ne})]}),(0,R.jsxs)(`section`,{className:`pa-logs cardish`,children:[(0,R.jsxs)(`div`,{className:`pa-logs-head`,children:[(0,R.jsx)(`h3`,{children:t(`paLogsTitle`)}),(0,R.jsxs)(`div`,{className:`pa-row-actions pa-logs-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>Du({exportedAt:new Date().toISOString(),scanLogs:c.scanLogs||[],spreadLogs:c.spreadLogs||[]},`price-alarm-logs-${new Date().toISOString().slice(0,19).replace(/[:T]/g,`-`)}.json`),children:t(`paLogsExport`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>l(e=>se===`scan`?{...e,scanLogs:[]}:se===`spread`?{...e,spreadLogs:[]}:e),disabled:se===`archive`,children:t(`paLogsClear`)})]})]}),(0,R.jsxs)(`div`,{className:`pa-logs-tabs`,role:`tablist`,children:[(0,R.jsxs)(`button`,{type:`button`,role:`tab`,"aria-selected":se===`scan`,className:`archive-btn${se===`scan`?` primary-archive`:``}`,onClick:()=>ce(`scan`),children:[t(`paLogsScan`),` (`,(c.scanLogs||[]).length,`)`]}),(0,R.jsxs)(`button`,{type:`button`,role:`tab`,"aria-selected":se===`spread`,className:`archive-btn${se===`spread`?` primary-archive`:``}`,onClick:()=>ce(`spread`),children:[t(`paLogsSpread`),` (`,(c.spreadLogs||[]).length,`)`]}),(0,R.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":se===`archive`,className:`archive-btn${se===`archive`?` primary-archive`:``}`,onClick:()=>ce(`archive`),children:t(`paArchiveTitle`)})]}),se===`scan`&&(0,R.jsxs)(`ul`,{className:`pa-log-list`,children:[(c.scanLogs||[]).slice(0,40).map(e=>(0,R.jsxs)(`li`,{className:e.accepted?`pa-log-ok`:`pa-log-bad`,children:[(0,R.jsxs)(`div`,{className:`pa-log-line`,children:[(0,R.jsxs)(`code`,{children:[new Date(e.at).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}),` `,`SGT`]}),(0,R.jsx)(`span`,{className:`pa-log-tag`,children:e.source}),(0,R.jsx)(`span`,{className:e.accepted?`pa-chip-inline pa-chip-health is-ok`:`pa-chip-inline pa-chip-health is-bad`,children:e.accepted?t(`paAccepted`):t(`paRejected`)}),e.reason&&(0,R.jsxs)(`span`,{className:`muted`,children:[`(`,e.reason,`)`]})]}),(0,R.jsxs)(`div`,{className:`pa-log-meta muted`,children:[(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-symbols`,children:[t(`paScanSymbols`),` `,e.summary.symbolCount]}),(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-noprice`,children:[t(`paScanNoPrice`),` `,e.summary.noPriceCount]}),(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-stale`,children:[t(`paScanNotUpdated`),` `,e.summary.notUpdatedCount]}),(0,R.jsxs)(`span`,{className:`pa-chip-inline pa-chip-servers`,children:[e.summary.healthyServerCount,`/`,e.summary.serverCount,` srv`]}),e.summary.unhealthyServerCount>0&&(0,R.jsx)(`span`,{className:`pa-chip-inline pa-chip-health is-bad`,children:t(`paScanUnhealthy`).replace(`{n}`,String(e.summary.unhealthyServerCount))}),`· priceTime `,(0,R.jsx)(`code`,{children:e.summary.maxPriceTime||`—`})]})]},e.id)),!(c.scanLogs||[]).length&&(0,R.jsx)(`li`,{className:`muted`,children:t(`paLogsScanEmpty`)})]}),se===`spread`&&(0,R.jsxs)(`ul`,{className:`pa-log-list`,children:[(c.spreadLogs||[]).slice(0,60).map(e=>e.kind===`run`?(0,R.jsxs)(`li`,{className:`pa-log-run`,children:[(0,R.jsxs)(`code`,{children:[new Date(e.at).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}),` `,`SGT`]}),` · `,t(`paLogsSpreadRun`),`: `,e.checked??0,` `,t(`paSymbols`),` · `,t(`paLogsBreaches`),` `,(0,R.jsx)(`strong`,{className:e.breachCount?`pa-chip-inline pa-chip-noprice`:``,children:e.breachCount??0}),` · thr `,(0,R.jsxs)(`code`,{children:[(e.thresholdPct??c.globalThresholdPct).toFixed(2),`%`]})]},e.id):(0,R.jsxs)(`li`,{className:`pa-log-breach`,children:[(0,R.jsxs)(`div`,{className:`pa-log-line`,children:[(0,R.jsxs)(`code`,{children:[new Date(e.at).toLocaleString(a?`zh-HK`:`en-SG`,{timeZone:`Asia/Singapore`,hour12:!1}),` `,`SGT`]}),(0,R.jsx)(`span`,{className:`pa-log-tag`,children:e.trigger}),(0,R.jsxs)(`code`,{children:[e.serverUno==null?``:`${e.serverUno} · ${e.serverName||``} · `,e.symbol]})]}),(0,R.jsxs)(`div`,{className:`pa-log-meta muted`,children:[e.bid,`/`,e.ask,` · int `,Il(e.internalSpreadPct),` · vs`,` `,Il(e.vsSourceSpreadPct),` · thr`,` `,(e.thresholdPct??0).toFixed(2),`%`,e.sourceId?` · src ${e.sourceId}`:``,e.note?` · ${e.note}`:``]})]},e.id)),!(c.spreadLogs||[]).length&&(0,R.jsx)(`li`,{className:`muted`,children:t(`paLogsSpreadEmpty`)})]}),se===`archive`&&(0,R.jsxs)(`ul`,{className:`pa-archive-list`,children:[c.archive.slice(0,12).map(e=>(0,R.jsxs)(`li`,{children:[(0,R.jsx)(`code`,{children:new Date(e.fetchedAt).toLocaleString()}),` · `,e.accepted?t(`paAccepted`):t(`paRejected`),e.reason?` (${e.reason})`:``,` · `,e.rows.length,` sym · priceTime `,(0,R.jsx)(`code`,{children:e.maxPriceTime})]},e.id)),!c.archive.length&&(0,R.jsx)(`li`,{className:`muted`,children:t(`paArchiveEmpty`)})]})]})]}),C&&be&&(0,R.jsx)(`div`,{className:`pa-modal-backdrop`,role:`presentation`,onClick:()=>w(null),children:(0,R.jsxs)(`div`,{className:`pa-modal`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`pa-review-title`,onClick:e=>e.stopPropagation(),children:[(0,R.jsxs)(`header`,{children:[(0,R.jsxs)(`h3`,{id:`pa-review-title`,children:[t(`paReviewTitle`),`:`,` `,(0,R.jsx)(`code`,{children:Se?`${Se.serverUno} · ${be.serverName||``} · ${Se.symbol}`:C})]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn pa-modal-close`,onClick:()=>w(null),children:`✕`})]}),(0,R.jsxs)(`p`,{children:[(0,R.jsxs)(`strong`,{children:[t(`paColClass`),`:`]}),` `,wl(be.assetClass,a?`zh`:`en`),be.assetClass===`unmatched`&&(0,R.jsxs)(`span`,{className:`pa-unmatched`,children:[` — `,t(`paNoGuess`)]})]}),(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:t(`paPerSymbolThreshold`)}),(0,R.jsx)(`input`,{type:`number`,step:.01,min:.01,inputMode:`decimal`,placeholder:`${c.globalThresholdPct}`,value:be.thresholdPct??``,onChange:e=>{let t=e.target.value;ve(C,{thresholdPct:t===``?null:Math.max(.01,Number(t)||.01)})}})]}),(0,R.jsxs)(`label`,{className:`ao-field`,children:[(0,R.jsx)(`span`,{children:t(`paNotes`)}),(0,R.jsx)(`textarea`,{rows:2,value:be.notes,onChange:e=>ve(C,{notes:e.target.value})})]}),(0,R.jsx)(`h4`,{children:t(`paSourceCatalog`)}),be.assetClass===`unmatched`?(0,R.jsx)(`p`,{className:`muted`,children:t(`paNoSourceCatalog`)}):(0,R.jsxs)(`ul`,{className:`pa-source-list`,children:[(0,R.jsx)(`li`,{children:(0,R.jsxs)(`label`,{children:[(0,R.jsx)(`input`,{type:`radio`,name:`src-${C}`,checked:!be.sourceId,onChange:()=>ve(C,{sourceId:null,needsReview:!1})}),(0,R.jsx)(`span`,{children:(0,R.jsx)(`strong`,{children:t(`paNoSource`)})})]})}),xe.map(e=>(0,R.jsx)(`li`,{className:be.sourceId===e.id?`on`:``,children:(0,R.jsxs)(`label`,{children:[(0,R.jsx)(`input`,{type:`radio`,name:`src-${C}`,checked:be.sourceId===e.id,onChange:()=>ve(C,{sourceId:e.id,needsReview:!1,alarmDismissed:!1})}),(0,R.jsxs)(`span`,{children:[(0,R.jsxs)(`strong`,{children:[`#`,e.popularity,` `,a?e.nameZh:e.name]}),(0,R.jsxs)(`span`,{className:`pa-kind`,children:[` · `,Zl(e.kind,a)]}),(0,R.jsx)(`br`,{}),(0,R.jsx)(`span`,{className:`muted`,children:a?e.introZh:e.introEn}),(0,R.jsx)(`br`,{}),(0,R.jsxs)(`span`,{className:`pa-src-meta`,children:[`API: `,e.publicApi||t(`paSrcNoPublicApi`),(0,R.jsx)(`br`,{}),t(`paSrcHours`),`: `,e.sessionHours,(0,R.jsx)(`br`,{}),t(`paSrcClosed`),`: `,e.closedWhen,(0,R.jsx)(`br`,{}),t(`paSrcWeekend`),`: `,e.weekendHoliday,(0,R.jsx)(`br`,{}),t(`paSrcFees`),`: `,e.feeTier,(0,R.jsx)(`br`,{}),t(`paSrcFreq`),`: `,e.quoteFrequency]})]})]})},e.id))]}),(0,R.jsxs)(`div`,{className:`pa-row-actions pa-modal-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>{let e=Se?.symbol||C,t=_l(e)||e,n=Cl(t);ve(C,{assetClass:n,sourceId:Yl(t,n),needsReview:!1})},children:t(`paResetSuggest`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,onClick:()=>{ve(C,{needsReview:!1}),w(null),P(le,{...c.configs,[C]:{...be,needsReview:!1}})},children:t(`paSaveReview`)})]})]})})]})}var Ku=`https://lp-scanner.vercel.app`;function qu(e){return e===`en`?`en`:`zh-CN`}function Ju(){let{t:e,lang:t}=z(),n=(0,v.useMemo)(()=>{let e=new URL(Ku);return e.searchParams.set(`embed`,`1`),e.searchParams.set(`locale`,qu(t)),e.toString()},[t]);return(0,R.jsxs)(`div`,{className:`panel lp-quality-page`,children:[(0,R.jsxs)(`header`,{className:`panel-head lp-quality-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`kicker`,children:e(`lpQualityKicker`)}),(0,R.jsx)(`h2`,{children:e(`lpQualityTitle`)}),(0,R.jsx)(`p`,{className:`muted lp-quality-sub`,children:e(`lpQualitySub`)})]}),(0,R.jsx)(`a`,{className:`archive-btn`,href:Ku,target:`_blank`,rel:`noreferrer`,children:e(`lpQualityOpenExternal`)})]}),(0,R.jsx)(`div`,{className:`lp-quality-frame-wrap`,children:(0,R.jsx)(`iframe`,{className:`lp-quality-frame`,title:e(`lpQualityTitle`),src:n,loading:`eager`,referrerPolicy:`no-referrer-when-downgrade`,allow:`clipboard-write`},n)})]})}var Yu=[{monitor_id:`M2-FEED-003`,name:`Stale Quote Symbols`,domain_code:`PRICING`,product:`CFD Metals`,last_value:8,threshold_warn:5,threshold_breach:12,unit:`symbols`,status:`WARN`},{monitor_id:`M2-HEDGE-007`,name:`Hedge Coverage Ratio`,domain_code:`HEDGING`,product:`CFD Metals`,last_value:78,threshold_warn:85,threshold_breach:70,unit:`%`,status:`WARN`},{monitor_id:`M2-LP-022`,name:`LP Reject Rate (oneZero)`,domain_code:`LIQUIDITY`,product:`CFD Metals`,last_value:7.8,threshold_warn:3,threshold_breach:6,unit:`%`,status:`BREACH`},{monitor_id:`M2-XAU-247`,name:`XAUUSD247 Net Exposure`,domain_code:`EXPOSURE`,product:`CFD Metals`,last_value:11800,threshold_warn:1e4,threshold_breach:15e3,unit:`lots`,status:`WARN`},{monitor_id:`M2-MRG-014`,name:`Margin Utilisation Peak`,domain_code:`MARGIN`,product:`CFD FX`,last_value:62,threshold_warn:70,threshold_breach:85,unit:`%`,status:`OK`},{monitor_id:`M2-EQ-011`,name:`Equity Index Slippage p95`,domain_code:`EXECUTION`,product:`CFD Equities`,last_value:1.4,threshold_warn:2,threshold_breach:4,unit:`bps`,status:`OK`},{monitor_id:`M2-CRYPTO-009`,name:`Crypto Mark–Index Gap`,domain_code:`PRICING`,product:`Crypto Perp`,last_value:18,threshold_warn:25,threshold_breach:40,unit:`bps`,status:`OK`}];function Xu(e){let t=e>>>0;return()=>{t+=1831565813;let e=Math.imul(t^t>>>15,1|t);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function Zu(e){return e.length?e.reduce((e,t)=>e+t,0)/e.length:0}function Qu(e){if(e.length<2)return 0;let t=Zu(e);return Math.sqrt(e.reduce((e,n)=>e+(n-t)**2,0)/(e.length-1))}function q(e,t){if(!e.length)return 0;let n=[...e].sort((e,t)=>e-t);return n[Math.min(n.length-1,Math.max(0,Math.floor((n.length-1)*t)))]}function J(e){return`${e}-${Math.random().toString(16).slice(2,10).toUpperCase()}`}function Y(e){return e.toUpperCase().replace(/[^A-Z0-9]+/g,`-`).replace(/^-|-$/g,``).slice(0,28)}function X(e){return`M2-DISC-${Y(e.method).slice(0,8)}-${Y(e.proposed_indicator).slice(0,14)}`}function Z(e){return`SKILL-DISC-${Y(e.method).slice(0,8)}-${Y(e.proposed_indicator).slice(0,14)}`}function $u(e=Yu,t=20261208){let n=Xu(t),r=Date.now(),i=[];for(let t=0;t<48;t++){let a={t:r-(47-t)*5*60*1e3};for(let r of e){let e=r.last_value,i=(Math.sin(t/3+r.monitor_id.length)+n()-.4)*Math.max(.5,Math.abs(e)*.04),o=t>=40&&(r.monitor_id.includes(`LP`)||r.monitor_id.includes(`HEDGE`)||r.monitor_id.includes(`MRG`)||r.monitor_id.includes(`FEED`))?Math.abs(e)*.22+(r.threshold_warn??1)*.15:0;a[r.monitor_id]=Math.round((e+i+o)*1e3)/1e3}i.push(a)}return{rows:e,points:i}}function ed(e=Yu,t=20261208){let{rows:n,points:r}=$u(e,t);if(!n.length||r.length<10)return[];let i=[],a=Math.floor(r.length*.6),o=r.slice(-8),s=r.slice(0,a);{let e=null;for(let t of n){let n=r.map(e=>e[t.monitor_id]??0),i=n.slice(0,a),o=Zu(i),s=Math.max(Qu(i),1e-6),c=Math.max(...n.slice(-6).map(e=>Math.abs((e-o)/s)));(!e||c>e.score)&&(e={score:c,monitor_id:t.monitor_id,name:t.name,domain:t.domain_code,product:t.product.includes(`Crypto`)?`CRYPTO`:`CFD`})}e&&e.score>=2.2&&i.push({method:`isolation_forest`,scenario:`Joint anomaly: ${e.name} z=${e.score.toFixed(2)} vs historical baseline (unknown combination / distribution shift).`,proposed_indicator:`${e.name} multivariate anomaly score`,proposed_dimension:e.domain,score:e.score,severity:e.score>=3.5?`BREACH`:`WARN`,product:e.product,evidence:{anchor_monitor:e.monitor_id,z_score:e.score,method_note:`Simplified isolation / extreme z proxy on simulated Monitor 2.0 series`},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}{let e=n.find(e=>e.monitor_id.includes(`LP`)||e.name.toLowerCase().includes(`reject`));if(e){let t=r.map(t=>t[e.monitor_id]??0),n=Zu(t.slice(0,Math.min(24,a))),s=Math.max(Qu(t.slice(0,Math.min(24,a))),1e-6),c=0,l=0;for(let e of t){let t=(e-n)/s;c=Math.max(0,c+t-.5),l=Math.max(l,c)}l>=3&&i.push({method:`cusum`,scenario:`Sustained regime shift on ${e.name} (CUSUM peak ${l.toFixed(2)}).`,proposed_indicator:`${e.name} CUSUM regime score`,proposed_dimension:e.domain_code,score:l,severity:l>=6?`BREACH`:`WARN`,product:e.product.includes(`Crypto`)?`CRYPTO`:`CFD`,evidence:{anchor_monitor:e.monitor_id,cusum_peak:l,baseline_mean:n},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}}{let e=n.find(e=>e.monitor_id.includes(`LP`)||e.monitor_id.includes(`FEED`)),t=n.find(e=>e.monitor_id.includes(`HEDGE`)||e.monitor_id.includes(`EQ`));if(e&&t){let n=r.map(t=>t[e.monitor_id]??0),s=r.map(e=>e[t.monitor_id]??0),c=Math.hypot((e=>(e-Zu(n.slice(0,a)))/Math.max(Qu(n.slice(0,a)),1e-6))(n[n.length-1]),(e=>(e-Zu(s.slice(0,a)))/Math.max(Qu(s.slice(0,a)),1e-6))(s[s.length-1]));c>=2.5&&i.push({method:`mahalanobis`,scenario:`Jointly unusual state: ${e.name} × ${t.name} distance ${c.toFixed(2)}.`,proposed_indicator:`${e.name} × ${t.name} joint distance`,proposed_dimension:e.domain_code,score:c,severity:c>=4?`BREACH`:`WARN`,product:`CFD`,evidence:{monitors:[e.monitor_id,t.monitor_id],joint_distance:c},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}}{let e=0,t=n[0];for(let i of n){let n=r[r.length-1][i.monitor_id]??0,a=Math.max(Math.abs(i.threshold_warn??1),1e-6),o=Math.abs(n)/a;o>e&&(e=o,t=i)}e>=1.15&&i.push({method:`lof`,scenario:`Peer-relative local outlier: ${t.name} at ${e.toFixed(2)}× warn threshold.`,proposed_indicator:`${t.name} local outlier ratio`,proposed_dimension:t.domain_code,score:e,severity:e>=1.6?`BREACH`:`WARN`,product:t.product.includes(`Crypto`)?`CRYPTO`:`CFD`,evidence:{anchor_monitor:t.monitor_id,warn_ratio:e},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}{let e=new Map;for(let t of n){let n=`${t.product}|${t.domain_code}`,i=r.map(e=>e[t.monitor_id]??0),o=Zu(i.slice(-6)),s=Zu(i.slice(0,a)),c=s===0?o:(o-s)/Math.max(Math.abs(s),1e-6),l=e.get(n)||[];l.push(c),e.set(n,l)}let t=``,s=0;for(let[n,r]of e){let e=Zu(r);e>s&&(s=e,t=n)}if(t&&s>=.18){let[e,n]=t.split(`|`);i.push({method:`subgroup`,scenario:`Hidden slice lift in ${e} / ${n} (relative +${(s*100).toFixed(0)}%).`,proposed_indicator:`${n} slice stress index`,proposed_dimension:n,score:s,severity:s>=.35?`BREACH`:`WARN`,product:e.includes(`Crypto`)?`CRYPTO`:`CFD`,evidence:{slice:t,relative_lift:s},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}}{let e=n.find(e=>e.monitor_id.includes(`LP`)||e.monitor_id.includes(`FEED`)),t=n.find(e=>e.monitor_id.includes(`HEDGE`)||e.monitor_id.includes(`MRG`));if(e&&t){let n=r.map(t=>t[e.monitor_id]??0),c=r.map(e=>e[t.monitor_id]??0),l=q(n.slice(0,a),.9),u=q(c.slice(0,a).map((e,t,n)=>t?e-n[t-1]:0),.9),d=0,f=0;for(let e=1;e<n.length-3;e++)n[e]>l&&(f++,c[e+2]-c[e]>u&&d++);let p=f?d/f:0;p>=.35&&f>=2&&i.push({method:`sequence`,scenario:`Lead-lag: elevated ${e.name} precedes ${t.name} rise (P=${p.toFixed(2)}, n=${f}).`,proposed_indicator:`${e.name}→${t.name} precursor rate`,proposed_dimension:t.domain_code,score:p,severity:p>=.55?`BREACH`:`WARN`,product:`CFD`,evidence:{lead:e.monitor_id,lag:t.monitor_id,conditional_rate:p,support:f},window_start:new Date(s[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}}{let e=n.filter(e=>[`LP`,`HEDGE`,`FEED`,`MRG`,`EQ`,`CRYPTO`].some(t=>e.monitor_id.includes(t))).slice(0,5);if(e.length>=3){let t=(e,t)=>{let n=Zu(e),r=Zu(t),i=0,a=0,o=0;for(let s=0;s<e.length;s++){let c=e[s]-n,l=t[s]-r;i+=c*l,a+=c*c,o+=l*l}return i/Math.max(Math.sqrt(a*o),1e-9)},n=0,a=``;for(let i=0;i<e.length;i++)for(let o=i+1;o<e.length;o++){let c=e[i].monitor_id,l=e[o].monitor_id,u=s.map(e=>e[c]??0),d=s.map(e=>e[l]??0),f=r.slice(-16).map(e=>e[c]??0),p=r.slice(-16).map(e=>e[l]??0),m=Math.abs(t(f,p)-t(u,d));m>n&&(n=m,a=`${c}↔${l}`)}n>=.35&&i.push({method:`corr_network`,scenario:`Correlation network shift ${n.toFixed(2)} on ${a}.`,proposed_indicator:`Cross-indicator dependency shift (${a})`,proposed_dimension:`MODEL_AI`,score:n,severity:n>=.55?`BREACH`:`WARN`,product:`CFD`,evidence:{pair:a,corr_shift:n},window_start:new Date(o[0].t).toISOString(),window_end:new Date(o[o.length-1].t).toISOString()})}}return i}function td(e){let t=ed(e.monitors??Yu,e.seed??Date.now()%1e6),n=J(`DSC`),r=new Date().toISOString(),i=new Map,a=new Map;for(let e of t)i.set(e.method,(i.get(e.method)??0)+1),a.set(e.method,Math.max(a.get(e.method)??0,e.score));let o=new Set((e.existing??[]).filter(e=>e.status!==`DISMISSED`).map(e=>`${e.method}::${e.proposed_indicator}`)),s=[];for(let e of t){let t=`${e.method}::${e.proposed_indicator}`;if(o.has(t))continue;let i=a.get(e.method)||e.score||1;s.push({candidate_id:J(`CND`),scan_id:n,method:e.method,scenario:e.scenario,proposed_indicator:e.proposed_indicator,proposed_dimension:e.proposed_dimension,proposed_monitor_id:X(e),proposed_skill_code:Z(e),score:e.score,relative_score:e.score/Math.max(i,1e-9),severity:e.severity,product:e.product,evidence:e.evidence,status:`PENDING_RO`,review_note:null,reviewed_by:null,reviewed_at:null,skill_code:null,monitor_id:null,window_start:e.window_start,window_end:e.window_end,created_at:r})}return{scan:{scan_id:n,started_at:r,finished_at:new Date().toISOString(),status:`DONE`,trigger_mode:e.trigger??`PARALLEL`,actor:e.actor??`desk-sim`,candidates_new:s.length,methods:[...i.keys()]},candidates:s,created:s.length}}function nd(e){return{assessment:`Simulated review of ${e.method}: score ${e.score.toFixed(3)} (${e.severity}). Evidence suggests a distribution / regime shift that is not covered by a named known risk rule yet.`,possible_root_causes:[`Upstream LP / feed degradation not captured by single-threshold monitors`,`Correlated stress across hedge and pricing that only appears jointly`,`Demo injection spike in late window (expected for simulated data)`],proposed_risk_scenario:e.scenario,proposed_indicator_formula:`${e.proposed_indicator} = f(${JSON.stringify(e.evidence).slice(0,120)}…)`,proposed_dimensions:[e.proposed_dimension,e.product],recommended_validation_steps:[`Replay last 48×5m simulated window against production-like thresholds`,`Confirm maker≠checker before promoting to Monitor 2.0`,`Shadow-run 24h; require RO sign-off that this is a true new risk`],limitations:[`This desk run uses simulated Monitor 2.0 series only (no live SQLite).`,`MOCK analyse never calls an LLM; treat as structured drafting aid.`],priority:e.severity===`BREACH`?`P1`:`P2`,confidence:e.relative_score>=.8?`medium-high`:`medium`,analysis_source:`MOCK`}}function rd(e,t,n){let r=new Date().toISOString(),i=n.note?.trim()||null;return t===`DISMISS`?{...e,status:`DISMISSED`,review_note:i,reviewed_by:n.reviewer,reviewed_at:r}:t===`ASK_MORE_INFO`?{...e,status:`ASK_MORE_INFO`,review_note:i,reviewed_by:n.reviewer,reviewed_at:r}:t===`APPROVE_FOR_VALIDATION`?{...e,status:`APPROVED_FOR_VALIDATION`,review_note:i,reviewed_by:n.reviewer,reviewed_at:r}:{...e,status:`IN_MONITORING`,review_note:i??`Promoted to simulated monitoring (maker≠checker desk demo).`,reviewed_by:n.reviewer,reviewed_at:r,skill_code:e.proposed_skill_code,monitor_id:e.proposed_monitor_id}}var id={isolation_forest:{en:`Isolation Forest`,zh:`孤立森林`},cusum:{en:`CUSUM regime`,zh:`CUSUM 体制`},mahalanobis:{en:`Joint distance`,zh:`联合距离`},lof:{en:`Local outlier`,zh:`局部离群`},subgroup:{en:`Subgroup slice`,zh:`子群切片`},sequence:{en:`Lead-lag sequence`,zh:`领先—滞后`},corr_network:{en:`Corr. network`,zh:`相关网络`}},ad=`cfd-desk-risk-discovery-v1`;function od(){return{version:1,monitors:Yu,candidates:[],scans:[],audits:[]}}function sd(){try{let e=localStorage.getItem(ad);if(!e)return ld();let t=JSON.parse(e);return!t||t.version!==1?ld():{...t,monitors:t.monitors?.length?t.monitors:Yu,candidates:t.candidates??[],scans:t.scans??[],audits:t.audits??[]}}catch{return ld()}}function cd(e){localStorage.setItem(ad,JSON.stringify(e))}function ld(){let e=od(),{scan:t,candidates:n}=td({monitors:e.monitors,actor:`seed`,trigger:`SEED`,seed:20261208,existing:[]}),r={...e,scans:[t],candidates:n,audits:[{at:t.started_at,actor:`seed`,action:`RUN_DISCOVERY`,detail:`seed scan ${t.scan_id} → ${n.length} candidates`}]};return cd(r),r}function ud(){return localStorage.removeItem(ad),ld()}var dd=`https://hxyan2020.github.io/PRD/crmp-admin/admin/discovery/`,fd=`https://hxyan2020.github.io/PRD/risk-discovery/`,pd=`https://hxyan2020.github.io/PRD/risk-discovery/risk_discovery.ipynb`,md=`https://colab.research.google.com/drive/1xIEKvbEDWn88zIySa60X3j88M_stKlnP?usp=sharing`,hd=[{code:`PENDING_RO`,en:`Pending RO`,zh:`待 RO`},{code:`ASK_MORE_INFO`,en:`Ask more`,zh:`需更多信息`},{code:`APPROVED_FOR_VALIDATION`,en:`Validation`,zh:`验证中`},{code:`IN_MONITORING`,en:`Monitoring`,zh:`监控中`},{code:`DISMISSED`,en:`Dismissed`,zh:`已驳回`},{code:`ALL`,en:`All`,zh:`全部`}];function gd(e){return e?new Date(e).toLocaleString(`en-SG`,{timeZone:`Asia/Singapore`}):`—`}function _d(){let{t:e,lang:t}=z(),n=Kn(t),{user:r}=Wn(),[i,a]=(0,v.useState)(()=>sd()),[o,s]=(0,v.useState)(`PENDING_RO`),[c,l]=(0,v.useState)(()=>sd().candidates.find(e=>e.status===`PENDING_RO`)?.candidate_id??sd().candidates[0]?.candidate_id??null),[u,d]=(0,v.useState)(r?.name||`DEMO_RISK_OWNER`),[f,p]=(0,v.useState)(``),[m,h]=(0,v.useState)(null),[g,_]=(0,v.useState)(null),[y,b]=(0,v.useState)(null),x=e=>{cd(e),a(e)},S=(0,v.useMemo)(()=>{let e=i.candidates;return o===`ALL`?e:e.filter(e=>e.status===o)},[i.candidates,o]),C=i.candidates.find(e=>e.candidate_id===c)??S[0]??null,w=(0,v.useMemo)(()=>({pending:i.candidates.filter(e=>e.status===`PENDING_RO`).length,candidates:i.candidates.length,monitoring:i.candidates.filter(e=>e.status===`IN_MONITORING`).length,latest:i.scans[0]??null}),[i]);async function T(){h(`scan`),_(null),b(null);try{await new Promise(e=>setTimeout(e,280));let{scan:e,candidates:t,created:r}=td({monitors:i.monitors,actor:u||`desk-sim`,trigger:`MANUAL`,seed:Date.now()%1e6,existing:i.candidates}),a={...i,scans:[e,...i.scans].slice(0,40),candidates:[...t,...i.candidates],audits:[{at:e.started_at,actor:e.actor,action:`RUN_DISCOVERY`,detail:`${e.scan_id} → +${r} (methods: ${e.methods.join(`, `)||`—`})`},...i.audits].slice(0,80)};x(a);let o=t[0]??a.candidates.find(e=>e.status===`PENDING_RO`);o&&l(o.candidate_id),s(`PENDING_RO`),_(n?`扫描完成：新增 ${r} 个候选 · ${e.scan_id}`:`Scan done: +${r} candidates · ${e.scan_id}`)}finally{h(null)}}async function E(){if(C){h(`analyse`),_(null);try{await new Promise(e=>setTimeout(e,220));let e=nd(C);b(e);let t={...i,audits:[{at:new Date().toISOString(),actor:u||`desk-sim`,action:`ANALYSE_MOCK`,candidate_id:C.candidate_id,detail:`priority ${e.priority} · ${e.confidence}`},...i.audits].slice(0,80)};x(t),_(n?`MOCK 分析完成（未调用 LLM）`:`MOCK analyse complete (no LLM call)`)}finally{h(null)}}}async function D(e){if(C){h(`review`),_(null);try{await new Promise(e=>setTimeout(e,180));let t=rd(C,e,{reviewer:u,note:f}),r={...i,candidates:i.candidates.map(e=>e.candidate_id===t.candidate_id?t:e),audits:[{at:t.reviewed_at||new Date().toISOString(),actor:u,action:e,candidate_id:t.candidate_id,detail:f||t.status},...i.audits].slice(0,80)};x(r),l(t.candidate_id),p(``),_(n?`已记录：${t.status}`:`Recorded: ${t.status}`)}finally{h(null)}}}function O(){let e=ud();a(e),b(null),p(``),_(n?`已重置模拟数据并重新播种扫描`:`Reset simulated data and re-seeded scan`),l(e.candidates.find(e=>e.status===`PENDING_RO`)?.candidate_id??e.candidates[0]?.candidate_id??null),s(`PENDING_RO`)}return(0,R.jsxs)(`div`,{className:`panel risk-discovery-page risk-discovery-native`,"data-testid":`risk-discovery-page`,children:[(0,R.jsxs)(`header`,{className:`panel-head risk-discovery-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`kicker`,children:e(`riskDiscoveryKicker`)}),(0,R.jsx)(`h2`,{children:e(`riskDiscoveryTitle`)}),(0,R.jsx)(`p`,{className:`muted risk-discovery-sub`,children:e(`riskDiscoverySub`)}),(0,R.jsx)(`p`,{className:`muted risk-discovery-sim-badge`,"data-testid":`risk-discovery-sim-badge`,children:e(`riskDiscoverySimBadge`)})]}),(0,R.jsxs)(`div`,{className:`risk-discovery-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:O,"data-testid":`rd-reset`,children:e(`riskDiscoveryReset`)}),(0,R.jsx)(`a`,{className:`archive-btn`,href:fd,target:`_blank`,rel:`noreferrer`,children:e(`riskDiscoveryNotebookHtml`)}),(0,R.jsx)(`a`,{className:`archive-btn`,href:pd,target:`_blank`,rel:`noreferrer`,children:e(`riskDiscoveryNotebookIpynb`)}),(0,R.jsx)(`a`,{className:`archive-btn`,href:md,target:`_blank`,rel:`noreferrer`,children:e(`riskDiscoveryNotebookColab`)}),(0,R.jsx)(`a`,{className:`archive-btn`,href:dd,target:`_blank`,rel:`noreferrer`,children:e(`riskDiscoveryOpenExternal`)})]})]}),(0,R.jsxs)(`ol`,{className:`rd-pipeline`,"data-testid":`rd-pipeline`,children:[(0,R.jsx)(`li`,{children:e(`riskDiscoveryStep1`)}),(0,R.jsx)(`li`,{children:e(`riskDiscoveryStep2`)}),(0,R.jsx)(`li`,{children:e(`riskDiscoveryStep3`)}),(0,R.jsx)(`li`,{children:e(`riskDiscoveryStep4`)})]}),(0,R.jsxs)(`div`,{className:`rd-stats`,"data-testid":`rd-stats`,children:[(0,R.jsxs)(`div`,{className:`rd-stat`,children:[(0,R.jsx)(`span`,{className:`rd-stat-label`,children:e(`riskDiscoveryPending`)}),(0,R.jsx)(`strong`,{"data-testid":`rd-stat-pending`,children:w.pending})]}),(0,R.jsxs)(`div`,{className:`rd-stat`,children:[(0,R.jsx)(`span`,{className:`rd-stat-label`,children:e(`riskDiscoveryCandidates`)}),(0,R.jsx)(`strong`,{"data-testid":`rd-stat-candidates`,children:w.candidates})]}),(0,R.jsxs)(`div`,{className:`rd-stat`,children:[(0,R.jsx)(`span`,{className:`rd-stat-label`,children:e(`riskDiscoveryMonitoring`)}),(0,R.jsx)(`strong`,{"data-testid":`rd-stat-monitoring`,children:w.monitoring})]}),(0,R.jsxs)(`div`,{className:`rd-stat`,children:[(0,R.jsx)(`span`,{className:`rd-stat-label`,children:e(`riskDiscoveryLatestScan`)}),(0,R.jsx)(`strong`,{"data-testid":`rd-stat-latest`,children:w.latest?.candidates_new??0}),(0,R.jsx)(`span`,{className:`rd-stat-hint`,children:w.latest?.scan_id??`—`})]})]}),(0,R.jsxs)(`section`,{className:`rd-monitors cardish`,"data-testid":`rd-monitors`,children:[(0,R.jsx)(`h3`,{children:e(`riskDiscoveryMonitorsTitle`)}),(0,R.jsx)(`p`,{className:`muted`,children:e(`riskDiscoveryMonitorsSub`)}),(0,R.jsx)(`div`,{className:`rd-monitor-grid`,children:i.monitors.map(e=>(0,R.jsxs)(`div`,{className:`rd-monitor rd-sev-${e.status.toLowerCase()}`,children:[(0,R.jsx)(`div`,{className:`rd-monitor-id`,children:e.monitor_id}),(0,R.jsx)(`div`,{className:`rd-monitor-name`,children:e.name}),(0,R.jsxs)(`div`,{className:`rd-monitor-val`,children:[e.last_value,` `,e.unit]}),(0,R.jsx)(`span`,{className:`rd-pill rd-pill-${e.status.toLowerCase()}`,children:e.status})]},e.monitor_id))})]}),(0,R.jsxs)(`section`,{className:`rd-controls cardish`,"data-testid":`rd-controls`,children:[(0,R.jsxs)(`div`,{className:`rd-controls-row`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:m===`scan`,onClick:()=>void T(),"data-testid":`rd-scan`,children:e(m===`scan`?`riskDiscoveryScanning`:`riskDiscoveryScan`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!C||!!m,onClick:()=>void E(),"data-testid":`rd-analyse`,children:e(m===`analyse`?`riskDiscoveryAnalysing`:`riskDiscoveryAnalyse`)})]}),(0,R.jsxs)(`label`,{className:`rd-field`,children:[(0,R.jsx)(`span`,{children:e(`riskDiscoveryCandidate`)}),(0,R.jsx)(`select`,{value:C?.candidate_id??``,onChange:e=>{l(e.target.value),b(null)},"data-testid":`rd-candidate-select`,children:(o===`ALL`?i.candidates:S).map(e=>(0,R.jsxs)(`option`,{value:e.candidate_id,children:[e.method,` · `,e.scenario.slice(0,72),` · `,e.candidate_id]},e.candidate_id))})]}),(0,R.jsxs)(`div`,{className:`rd-fields-grid`,children:[(0,R.jsxs)(`label`,{className:`rd-field`,children:[(0,R.jsx)(`span`,{children:e(`riskDiscoveryReviewer`)}),(0,R.jsx)(`input`,{value:u,onChange:e=>d(e.target.value),"data-testid":`rd-reviewer`})]}),(0,R.jsxs)(`label`,{className:`rd-field rd-field-wide`,children:[(0,R.jsx)(`span`,{children:e(`riskDiscoveryNote`)}),(0,R.jsx)(`textarea`,{rows:2,value:f,onChange:e=>p(e.target.value),"data-testid":`rd-note`})]})]}),(0,R.jsxs)(`div`,{className:`rd-review-actions`,children:[(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!C||!!m,onClick:()=>void D(`APPROVE_FOR_VALIDATION`),"data-testid":`rd-approve-validation`,children:e(`riskDiscoveryApproveValidation`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!C||!!m,onClick:()=>void D(`ASK_MORE_INFO`),"data-testid":`rd-ask-more`,children:e(`riskDiscoveryAskMore`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,disabled:!C||!!m,onClick:()=>void D(`DISMISS`),"data-testid":`rd-dismiss`,children:e(`riskDiscoveryDismiss`)}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn primary-archive`,disabled:!C||!!m,onClick:()=>void D(`APPROVE_FOR_MONITORING`),"data-testid":`rd-approve-monitoring`,children:e(`riskDiscoveryApproveMonitoring`)})]}),g?(0,R.jsx)(`p`,{className:`rd-msg`,"data-testid":`rd-msg`,children:g}):null,(0,R.jsx)(`p`,{className:`muted rd-hint`,children:e(`riskDiscoveryReviewHint`)})]}),(0,R.jsx)(`div`,{className:`rd-filters`,role:`tablist`,children:hd.map(e=>(0,R.jsx)(`button`,{type:`button`,role:`tab`,className:o===e.code?`active`:``,onClick:()=>s(e.code),"data-testid":`rd-filter-${e.code}`,children:n?e.zh:e.en},e.code))}),y?(0,R.jsxs)(`section`,{className:`rd-suggestion cardish`,"data-testid":`rd-suggestion`,children:[(0,R.jsx)(`h3`,{children:e(`riskDiscoverySuggestionTitle`)}),(0,R.jsxs)(`p`,{children:[(0,R.jsx)(`strong`,{children:e(`riskDiscoveryAssessment`)}),` `,y.assessment]}),(0,R.jsxs)(`p`,{children:[(0,R.jsx)(`strong`,{children:e(`riskDiscoveryPriority`)}),` `,y.priority,` ·`,` `,y.confidence,` · `,y.analysis_source]}),(0,R.jsx)(`ul`,{children:y.possible_root_causes.map(e=>(0,R.jsx)(`li`,{children:e},e))}),(0,R.jsx)(`p`,{children:(0,R.jsx)(`strong`,{children:e(`riskDiscoveryValidation`)})}),(0,R.jsx)(`ol`,{children:y.recommended_validation_steps.map(e=>(0,R.jsx)(`li`,{children:e},e))})]}):null,C?(0,R.jsx)(vd,{c:C,zh:n}):null,(0,R.jsxs)(`section`,{className:`rd-queue cardish`,"data-testid":`rd-queue`,children:[(0,R.jsx)(`h3`,{children:e(`riskDiscoveryQueueTitle`)}),S.length===0?(0,R.jsx)(`p`,{className:`muted`,children:e(`riskDiscoveryQueueEmpty`)}):(0,R.jsx)(`ul`,{className:`rd-queue-list`,children:S.map(e=>(0,R.jsx)(`li`,{children:(0,R.jsxs)(`button`,{type:`button`,className:e.candidate_id===C?.candidate_id?`active`:``,onClick:()=>{l(e.candidate_id),b(null)},children:[(0,R.jsx)(`span`,{className:`rd-queue-method`,children:n?id[e.method].zh:id[e.method].en}),(0,R.jsx)(`span`,{className:`rd-pill rd-pill-${e.severity.toLowerCase()}`,children:e.severity}),(0,R.jsx)(`span`,{className:`rd-queue-status`,children:e.status}),(0,R.jsx)(`span`,{className:`rd-queue-scenario`,children:e.scenario})]})},e.candidate_id))})]}),(0,R.jsxs)(`section`,{className:`rd-audit cardish`,"data-testid":`rd-audit`,children:[(0,R.jsx)(`h3`,{children:e(`riskDiscoveryAuditTitle`)}),i.audits.length===0?(0,R.jsx)(`p`,{className:`muted`,children:`—`}):(0,R.jsx)(`ul`,{className:`rd-audit-list`,children:i.audits.slice(0,12).map((e,t)=>(0,R.jsxs)(`li`,{children:[(0,R.jsxs)(`span`,{className:`rd-audit-at`,children:[gd(e.at),` SGT`]}),(0,R.jsx)(`span`,{className:`rd-audit-actor`,children:e.actor}),(0,R.jsx)(`span`,{className:`rd-audit-action`,children:e.action}),e.candidate_id?(0,R.jsx)(`span`,{className:`rd-audit-id`,children:e.candidate_id}):null,e.detail?(0,R.jsx)(`span`,{className:`muted`,children:e.detail}):null]},`${e.at}-${t}`))})]})]})}function vd({c:e,zh:t}){return(0,R.jsxs)(`section`,{className:`rd-detail cardish`,"data-testid":`rd-detail`,children:[(0,R.jsxs)(`div`,{className:`rd-detail-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`div`,{className:`rd-detail-id`,children:e.candidate_id}),(0,R.jsx)(`h3`,{children:e.proposed_indicator}),(0,R.jsx)(`p`,{className:`muted`,children:e.scenario})]}),(0,R.jsx)(`span`,{className:`rd-pill`,children:e.status})]}),(0,R.jsxs)(`dl`,{className:`rd-detail-grid`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`方法`:`Method`}),(0,R.jsx)(`dd`,{children:t?id[e.method].zh:id[e.method].en})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`维度`:`Dimension`}),(0,R.jsx)(`dd`,{children:e.proposed_dimension})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`严重度`:`Severity`}),(0,R.jsx)(`dd`,{children:e.severity})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`提案指标`:`Proposed monitor`}),(0,R.jsx)(`dd`,{className:`mono`,children:e.proposed_monitor_id})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`提案技能`:`Proposed skill`}),(0,R.jsx)(`dd`,{className:`mono`,children:e.proposed_skill_code})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`分数`:`Score`}),(0,R.jsxs)(`dd`,{children:[e.score.toFixed(3),` · rel `,(e.relative_score*100).toFixed(0),`%`]})]}),(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`窗口`:`Window`}),(0,R.jsxs)(`dd`,{children:[gd(e.window_start),` → `,gd(e.window_end),` SGT`]})]}),e.reviewed_by?(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`dt`,{children:t?`复核人`:`Reviewed by`}),(0,R.jsxs)(`dd`,{children:[e.reviewed_by,` · `,gd(e.reviewed_at),` SGT`]})]}):null]}),e.skill_code||e.monitor_id?(0,R.jsxs)(`p`,{className:`rd-promoted`,"data-testid":`rd-promoted`,children:[t?`已晋升高拟监控：`:`Promoted into simulated monitoring: `,(0,R.jsx)(`span`,{className:`mono`,children:e.skill_code}),` · `,(0,R.jsx)(`span`,{className:`mono`,children:e.monitor_id})]}):null,(0,R.jsx)(`pre`,{className:`rd-evidence`,children:JSON.stringify(e.evidence,null,2)})]})}var yd=[{to:`/investigate`,full:`navInvestigate`,short:`navInvestigateShort`},{to:`/alert-optimize`,full:`navAlertOptimize`,short:`navAlertOptimizeShort`},{to:`/price-alarm`,full:`navPriceAlarm`,short:`navPriceAlarmShort`},{to:`/lp-quality`,full:`navLpQuality`,short:`navLpQualityShort`},{to:`/risk-discovery`,full:`navRiskDiscovery`,short:`navRiskDiscoveryShort`},{to:`/market`,full:`navMarket`,short:`navMarketShort`},{to:`/skills`,full:`navSkills`,short:`navSkillsShort`},{to:`/knowledge`,full:`navKnowledge`,short:`navKnowledgeShort`},{to:`/reports`,full:`navReports`,short:`navReportsShort`},{to:`/lark`,full:`navLark`,short:`navLarkShort`}],bd=yd.filter(e=>e.to===`/investigate`||e.to===`/alert-optimize`||e.to===`/price-alarm`||e.to===`/lp-quality`||e.to===`/risk-discovery`||e.to===`/market`||e.to===`/reports`||e.to===`/lark`);function xd(){let{t:e,lang:t,setLang:n,langLabel:r}=z(),{user:i,logout:a}=Wn(),o=Qr(t),[s,c]=(0,v.useState)(!1);if((0,v.useEffect)(()=>{if(!s)return;let e=e=>{e.key===`Escape`&&c(!1)};return document.addEventListener(`keydown`,e),document.body.style.overflow=`hidden`,()=>{document.removeEventListener(`keydown`,e),document.body.style.overflow=``}},[s]),!i)return(0,R.jsx)(rr,{});let l=(t,n,r)=>t.map(t=>(0,R.jsxs)(Cn,{to:t.to,className:`nav-item`,onClick:()=>r?.(),children:[(0,R.jsx)(`span`,{className:`nav-full`,children:e(t.full)}),(0,R.jsx)(`span`,{className:`nav-short`,children:e(t.short)})]},`${n}${t.to}`)),u=(0,R.jsx)(`div`,{className:`lang-switch`,role:`group`,"aria-label":e(`menuLanguage`),children:Object.keys(r).map(e=>(0,R.jsx)(`button`,{type:`button`,className:t===e?`active`:``,onClick:()=>n(e),children:r[e]},e))});return(0,R.jsxs)(`div`,{className:`app-shell`,children:[(0,R.jsxs)(`header`,{className:`hero topbar`,children:[(0,R.jsxs)(`div`,{className:`topbar-row`,children:[(0,R.jsxs)(`div`,{className:`hero-brand-block`,children:[(0,R.jsx)(`p`,{className:`brand`,children:e(`brand`)}),(0,R.jsx)(`h1`,{className:`product-title desktop-copy`,children:e(`title`)})]}),(0,R.jsxs)(`div`,{className:`hero-actions desktop-only-flex`,children:[u,(0,R.jsxs)(`div`,{className:`user-chip`,children:[(0,R.jsxs)(`span`,{className:`user-chip-name`,children:[i.name,` · `,i.email,` ·`,` `,i.role===`admin`?e(`roleAdmin`):i.role===`analyst`?e(`roleAnalyst`):e(`roleOps`)]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:a,children:e(`authLogout`)})]})]}),(0,R.jsx)(`button`,{type:`button`,className:`hamburger mobile-only-flex`,"aria-label":e(s?`menuClose`:`menuOpen`),"aria-expanded":s,"aria-controls":`app-menu-drawer`,onClick:()=>c(e=>!e),children:(0,R.jsxs)(`span`,{className:`hamburger-lines${s?` open`:``}`,"aria-hidden":!0,children:[(0,R.jsx)(`i`,{}),(0,R.jsx)(`i`,{}),(0,R.jsx)(`i`,{})]})})]}),(0,R.jsx)(`p`,{className:`hero-sub desktop-copy`,children:e(`subtitle`)})]}),s?(0,R.jsx)(`div`,{className:`menu-backdrop mobile-only-flex`,onClick:()=>c(!1),"aria-hidden":!0}):null,(0,R.jsxs)(`aside`,{id:`app-menu-drawer`,className:`menu-drawer mobile-only-flex${s?` open`:``}`,"aria-hidden":!s,children:[(0,R.jsxs)(`div`,{className:`menu-drawer-head`,children:[(0,R.jsxs)(`div`,{children:[(0,R.jsx)(`p`,{className:`brand menu-brand`,children:e(`brand`)}),(0,R.jsx)(`p`,{className:`menu-title`,children:e(`title`)})]}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn`,onClick:()=>c(!1),children:e(`menuClose`)})]}),(0,R.jsxs)(`section`,{className:`menu-section`,children:[(0,R.jsx)(`h3`,{children:e(`menuAccount`)}),(0,R.jsx)(`p`,{className:`menu-user-name`,children:i.name}),(0,R.jsx)(`p`,{className:`menu-user-email`,children:i.email}),(0,R.jsx)(`button`,{type:`button`,className:`archive-btn menu-logout`,onClick:()=>{c(!1),a()},children:e(`authLogout`)})]}),(0,R.jsxs)(`section`,{className:`menu-section`,children:[(0,R.jsx)(`h3`,{children:e(`menuLanguage`)}),u]}),(0,R.jsxs)(`section`,{className:`menu-section menu-nav-section`,children:[(0,R.jsx)(`h3`,{children:e(`menuNav`)}),(0,R.jsx)(`nav`,{className:`menu-nav`,"aria-label":`Menu navigation`,children:l(yd,`menu`,()=>c(!1))})]}),(0,R.jsxs)(`section`,{className:`menu-section`,children:[(0,R.jsx)(`h3`,{children:e(`menuAbout`)}),(0,R.jsx)(`p`,{className:`menu-about`,children:e(`subtitle`)})]})]}),(0,R.jsx)(`nav`,{className:`nav main-nav desktop-nav`,"aria-label":`Primary`,children:l(yd,`d`)}),(0,R.jsx)(`main`,{className:`app-main`,children:(0,R.jsxs)(Lt,{children:[(0,R.jsx)(I,{path:`/market/*`,element:(0,R.jsx)(To,{mon:o})}),(0,R.jsx)(I,{path:`/skills`,element:(0,R.jsx)(Ps,{})}),(0,R.jsx)(I,{path:`/knowledge`,element:(0,R.jsx)(Rs,{})}),(0,R.jsx)(I,{path:`/investigate`,element:(0,R.jsx)(Qs,{})}),(0,R.jsx)(I,{path:`/alert-optimize`,element:(0,R.jsx)(ul,{})}),(0,R.jsx)(I,{path:`/price-alarm/*`,element:(0,R.jsx)(Gu,{})}),(0,R.jsx)(I,{path:`/lp-quality`,element:(0,R.jsx)(Ju,{})}),(0,R.jsx)(I,{path:`/risk-discovery`,element:(0,R.jsx)(_d,{})}),(0,R.jsx)(I,{path:`/reports`,element:(0,R.jsx)(fc,{})}),(0,R.jsx)(I,{path:`/stats`,element:(0,R.jsx)(Ft,{to:`/reports`,replace:!0})}),(0,R.jsx)(I,{path:`/alerts`,element:(0,R.jsx)(Ft,{to:`/reports`,replace:!0})}),(0,R.jsx)(I,{path:`/lark`,element:(0,R.jsx)(hc,{})}),(0,R.jsx)(I,{path:`/`,element:(0,R.jsx)(Ft,{to:`/investigate`,replace:!0})}),(0,R.jsx)(I,{path:`/health`,element:(0,R.jsx)(Ft,{to:`/market/health`,replace:!0})}),(0,R.jsx)(I,{path:`/rules`,element:(0,R.jsx)(Ft,{to:`/market/rules`,replace:!0})}),(0,R.jsx)(I,{path:`/archive`,element:(0,R.jsx)(Ft,{to:`/market/archive`,replace:!0})}),(0,R.jsx)(I,{path:`/briefings`,element:(0,R.jsx)(Ft,{to:`/market`,replace:!0})}),(0,R.jsx)(I,{path:`/copilot`,element:(0,R.jsx)(Ft,{to:`/investigate`,replace:!0})}),(0,R.jsx)(I,{path:`*`,element:(0,R.jsx)(Ft,{to:`/investigate`,replace:!0})})]})}),(0,R.jsx)(`nav`,{className:`nav bottom-nav mobile-only-flex`,"aria-label":`Primary mobile`,children:l(bd,`m`)}),(0,R.jsx)(`p`,{className:`footer-note desktop-copy`,children:e(`footer`)}),(0,R.jsx)(`p`,{className:`footer-note mobile-copy`,children:e(`footerShort`)})]})}(0,Nn.createRoot)(document.getElementById(`root`)).render((0,R.jsx)(v.StrictMode,{children:(0,R.jsx)(nr,{children:(0,R.jsx)(Un,{children:(0,R.jsx)(xn,{children:(0,R.jsx)(xd,{})})})})}));