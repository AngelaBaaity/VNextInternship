/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
var pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad;
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./DealHealthPanel/DealHealthPanel.tsx"
/*!*********************************************!*\
  !*** ./DealHealthPanel/DealHealthPanel.tsx ***!
  \*********************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   DealHealthPanel: () => (/* binding */ DealHealthPanel)\n/* harmony export */ });\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ \"react\");\n/* harmony import */ var _dealHealth__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./dealHealth */ \"./DealHealthPanel/dealHealth.ts\");\nfunction _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }\nfunction _nonIterableRest() { throw new TypeError(\"Invalid attempt to destructure non-iterable instance.\\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.\"); }\nfunction _unsupportedIterableToArray(r, a) { if (r) { if (\"string\" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return \"Object\" === t && r.constructor && (t = r.constructor.name), \"Map\" === t || \"Set\" === t ? Array.from(r) : \"Arguments\" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }\nfunction _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }\nfunction _iterableToArrayLimit(r, t) { var e = null == r ? null : \"undefined\" != typeof Symbol && r[Symbol.iterator] || r[\"@@iterator\"]; if (Array.isArray(r) && (null == e || e === (\"undefined\" != typeof Symbol && [][Symbol.iterator]) || e === [][\"@@iterator\"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }\n;\n\nfunction getStatusClass(status) {\n  switch (status) {\n    case \"Healthy\":\n      return \"healthy\";\n    case \"At Risk\":\n      return \"at-risk\";\n    case \"Closed\":\n      return \"closed\";\n    default:\n      return \"unavailable\";\n  }\n}\nfunction getStatusIcon(status) {\n  switch (status) {\n    case \"Healthy\":\n      return \"✓\";\n    case \"At Risk\":\n      return \"⚠\";\n    case \"Closed\":\n      return \"■\";\n    default:\n      return \"?\";\n  }\n}\nvar DealHealthPanel = props => {\n  var _a, _b;\n  var _React$useState = react__WEBPACK_IMPORTED_MODULE_0__.useState(() => new Date()),\n    _React$useState2 = _slicedToArray(_React$useState, 2),\n    now = _React$useState2[0],\n    setNow = _React$useState2[1];\n  // Recalculate time-sensitive risks once per minute.\n  react__WEBPACK_IMPORTED_MODULE_0__.useEffect(() => {\n    var timer = window.setInterval(() => {\n      setNow(new Date());\n    }, 60000);\n    // Release the timer when React unmounts.\n    return () => {\n      window.clearInterval(timer);\n    };\n  }, []);\n  var result = (0,_dealHealth__WEBPACK_IMPORTED_MODULE_1__.evaluateDealHealth)(props, now);\n  var statusClass = getStatusClass(result.status);\n  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"section\", {\n    className: \"dh-panel dh-\".concat(statusClass),\n    \"aria-label\": \"Opportunity deal health\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-header\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"h2\", {\n    className: \"dh-title\"\n  }, \"Deal Health\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"p\", {\n    className: \"dh-subtitle\"\n  }, \"Stage: \", (0,_dealHealth__WEBPACK_IMPORTED_MODULE_1__.getStageName)(props.stage))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-status dh-status-\".concat(statusClass),\n    role: \"status\",\n    \"aria-live\": \"polite\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", {\n    \"aria-hidden\": \"true\"\n  }, getStatusIcon(result.status)), result.status)), result.status === \"Healthy\" && (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-message\"\n  }, \"No active risk conditions detected. This Opportunity is on track.\")), result.status === \"Closed\" && (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-message\"\n  }, \"This Opportunity is closed. No active risk assessment is required.\")), result.status === \"Data unavailable\" && (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-missing\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"strong\", null, \"Deal health cannot be fully determined.\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"p\", null, \"Missing or invalid information:\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"ul\", null, result.missingFields.map(field => (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"li\", {\n    key: field\n  }, field)))))), result.reasons.length > 0 && (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-risks\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"h3\", {\n    className: \"dh-section-title\"\n  }, \"Risk conditions (\", result.reasons.length, \")\"), result.reasons.map(reason => (/*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-risk-item\",\n    key: reason.id\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", {\n    className: \"dh-risk-icon\",\n    \"aria-hidden\": \"true\"\n  }, \"\\u26A0\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", null, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"strong\", null, reason.title), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"p\", null, reason.description))))))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-details\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-detail\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", null, \"Last Progress On (UTC)\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"strong\", null, (0,_dealHealth__WEBPACK_IMPORTED_MODULE_1__.formatDate)(props.lastProgressOn))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-detail\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", null, \"Expected Close Date\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"strong\", null, (0,_dealHealth__WEBPACK_IMPORTED_MODULE_1__.formatDate)(props.expectedCloseDate))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-detail\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", null, \"Next Follow-up Date\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"strong\", null, (0,_dealHealth__WEBPACK_IMPORTED_MODULE_1__.formatDate)(props.nextFollowupDate)))), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-next-step\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"h3\", {\n    className: \"dh-section-title\"\n  }, \"Next Step\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"p\", null, (_b = (_a = props.nextStep) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : \"Unavailable\")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"div\", {\n    className: \"dh-footer\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", null, \"Read-only assessment\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(\"span\", null, \"Evaluated: \", now.toISOString().slice(0, 16).replace(\"T\", \" \"), \" UTC\")));\n};\n\n//# sourceURL=webpack://pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad/./DealHealthPanel/DealHealthPanel.tsx?\n}");

/***/ },

/***/ "./DealHealthPanel/dealHealth.ts"
/*!***************************************!*\
  !*** ./DealHealthPanel/dealHealth.ts ***!
  \***************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   evaluateDealHealth: () => (/* binding */ evaluateDealHealth),\n/* harmony export */   formatDate: () => (/* binding */ formatDate),\n/* harmony export */   getStageName: () => (/* binding */ getStageName),\n/* harmony export */   isValidDate: () => (/* binding */ isValidDate)\n/* harmony export */ });\nvar DAY_MS = 24 * 60 * 60 * 1000;\nvar STALE_DAYS = 14;\nfunction isValidDate(value) {\n  return value instanceof Date && !Number.isNaN(value.getTime());\n}\nfunction getStageName(stage) {\n  switch (stage) {\n    case 100000000:\n      return \"Qualify\";\n    case 100000001:\n      return \"Develop\";\n    case 100000002:\n      return \"Propose\";\n    case 100000003:\n      return \"Close\";\n    default:\n      return \"Unavailable\";\n  }\n}\nfunction formatDate(value) {\n  if (!isValidDate(value)) {\n    return \"Unavailable\";\n  }\n  return value.toLocaleDateString(\"en-GB\", {\n    day: \"numeric\",\n    month: \"short\",\n    year: \"numeric\",\n    timeZone: \"UTC\"\n  });\n}\nfunction utcDateOnly(value) {\n  return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());\n}\nfunction evaluateDealHealth(inputs) {\n  var now = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : new Date();\n  var _a;\n  var reasons = [];\n  var missingFields = [];\n  // Closed Opportunities have no active risks.\n  if (inputs.stateCode === 1) {\n    return {\n      status: \"Closed\",\n      reasons: [],\n      missingFields: []\n    };\n  } else if (inputs.stateCode !== 0) {\n    missingFields.push(\"Opportunity State\");\n  }\n  if (!isValidDate(inputs.lastProgressOn)) {\n    missingFields.push(\"Last Progress On\");\n  }\n  if (!isValidDate(inputs.expectedCloseDate)) {\n    missingFields.push(\"Expected Close Date\");\n  }\n  if (!isValidDate(inputs.nextFollowupDate)) {\n    missingFields.push(\"Next Follow-up Date\");\n  }\n  if (getStageName(inputs.stage) === \"Unavailable\") {\n    missingFields.push(\"Stage\");\n  }\n  if (!((_a = inputs.nextStep) === null || _a === void 0 ? void 0 : _a.trim())) {\n    missingFields.push(\"Next Step\");\n  }\n  var today = utcDateOnly(now);\n  // Risk 1: Expected Close Date is overdue.\n  if (isValidDate(inputs.expectedCloseDate)) {\n    var closeDate = utcDateOnly(inputs.expectedCloseDate);\n    if (closeDate < today) {\n      var overdueDays = (today - closeDate) / DAY_MS;\n      reasons.push({\n        id: \"overdue-close\",\n        title: \"Expected close date overdue\",\n        description: \"\".concat(String(overdueDays), \" day(s) overdue.\")\n      });\n    }\n  }\n  // Risk 2: More than 14 days without progress.\n  if (isValidDate(inputs.lastProgressOn)) {\n    var elapsed = now.getTime() - inputs.lastProgressOn.getTime();\n    if (elapsed > STALE_DAYS * DAY_MS) {\n      var elapsedDays = Math.floor(elapsed / DAY_MS);\n      reasons.push({\n        id: \"stale-progress\",\n        title: \"Stale business progress\",\n        description: \"\".concat(String(elapsedDays), \" day(s) since last progress.\")\n      });\n    }\n  }\n  // Risk 3: Next Follow-up Date is overdue.\n  if (isValidDate(inputs.nextFollowupDate)) {\n    var followupDate = utcDateOnly(inputs.nextFollowupDate);\n    if (followupDate < today) {\n      var _overdueDays = (today - followupDate) / DAY_MS;\n      reasons.push({\n        id: \"overdue-followup\",\n        title: \"Next follow-up overdue\",\n        description: \"\".concat(String(_overdueDays), \" day(s) overdue.\")\n      });\n    }\n  }\n  // Missing data must never be treated as Healthy.\n  if (missingFields.length > 0) {\n    return {\n      status: \"Data unavailable\",\n      reasons,\n      missingFields\n    };\n  }\n  return {\n    status: reasons.length > 0 ? \"At Risk\" : \"Healthy\",\n    reasons,\n    missingFields: []\n  };\n}\n\n//# sourceURL=webpack://pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad/./DealHealthPanel/dealHealth.ts?\n}");

/***/ },

/***/ "./DealHealthPanel/index.ts"
/*!**********************************!*\
  !*** ./DealHealthPanel/index.ts ***!
  \**********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   DealHealthPanel: () => (/* binding */ DealHealthPanel)\n/* harmony export */ });\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ \"react\");\n/* harmony import */ var _DealHealthPanel__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./DealHealthPanel */ \"./DealHealthPanel/DealHealthPanel.tsx\");\n\n\nclass DealHealthPanel {\n  //   NEW: Convert Status Reason into State Code\n  deriveStateCode(statuscode) {\n    console.log(\"[DealHealthPanel] statuscode:\", statuscode, \"type:\", typeof statuscode);\n    if (typeof statuscode !== \"number\") {\n      return null;\n    }\n    switch (statuscode) {\n      case 127440003:\n        // Open\n        return 0;\n      case 127440001:\n        return 1;\n      // Won\n      case 127440002:\n        // Lost\n        return 1;\n      default:\n        return 1;\n    }\n  }\n  init(context, _notifyOutputChanged, _state) {\n    context.mode.trackContainerResize(true);\n  }\n  updateView(context) {\n    return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createElement(_DealHealthPanel__WEBPACK_IMPORTED_MODULE_1__.DealHealthPanel, {\n      lastProgressOn: context.parameters.lastProgressOn.raw,\n      expectedCloseDate: context.parameters.expectedCloseDate.raw,\n      nextFollowupDate: context.parameters.nextFollowupDate.raw,\n      stage: context.parameters.stage.raw,\n      stateCode: this.deriveStateCode(context.parameters.statuscode.raw),\n      nextStep: context.parameters.nextStep.raw\n    });\n  }\n  getOutputs() {\n    return {};\n  }\n  destroy() {\n    // React handles timer cleanup.\n  }\n}\n\n//# sourceURL=webpack://pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad/./DealHealthPanel/index.ts?\n}");

/***/ },

/***/ "react"
/*!***************************!*\
  !*** external "Reactv16" ***!
  \***************************/
(module) {

module.exports = Reactv16;

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	const __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		const cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		const module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			const e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	// define getter/value functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop));
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = (exports) => {
/******/ 		Object.defineProperties(exports, { [Symbol.toStringTag]: { value: 'Module' }, __esModule: { value: true } });
/******/ 	};
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	let __webpack_exports__ = __webpack_require__("./DealHealthPanel/index.ts");
/******/ 	pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad = __webpack_exports__;
/******/ 	
/******/ })()
;
if (window.ComponentFramework && window.ComponentFramework.registerControl) {
	ComponentFramework.registerControl('VNEXT.CRM.Controls.DealHealthPanel', pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad.DealHealthPanel);
} else {
	var VNEXT = VNEXT || {};
	VNEXT.CRM = VNEXT.CRM || {};
	VNEXT.CRM.Controls = VNEXT.CRM.Controls || {};
	VNEXT.CRM.Controls.DealHealthPanel = pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad.DealHealthPanel;
	pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad = undefined;
}