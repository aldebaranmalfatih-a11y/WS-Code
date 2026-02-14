// ...existing code...
/**
 * createEnum(def)
 * - def: array of keys (['A','B']) or object mapping ({A:1,B:2})
 * Returns a plain object mapping keys -> values (values default to key for arrays).
 */
function createEnum(def) {
  if (Array.isArray(def)) {
    return def.reduce((acc, k) => {
      if (typeof k !== 'string' && typeof k !== 'number') throw new TypeError('Enum keys must be string|number');
      acc[k] = k;
      return acc;
    }, {});
  }
  if (def && typeof def === 'object') {
    return Object.keys(def).reduce((acc, k) => {
      acc[k] = def[k];
      return acc;
    }, {});
  }
  throw new TypeError('createEnum expects an array or an object');
}

/**
 * addReverseLookup(enumObj)
 * - Adds a non-enumerable __byValue map and convenience methods:
 *   - getKey(value) -> key or undefined
 *   - hasKey(keyOrValue) -> boolean
 * Returns the same enumObj (mutated).
 */
function addReverseLookup(enumObj) {
  if (!enumObj || typeof enumObj !== 'object') throw new TypeError('addReverseLookup expects an object');
  const byValue = {};
  Object.keys(enumObj).forEach((k) => {
    byValue[enumObj[k]] = k;
  });
  Object.defineProperty(enumObj, '__byValue', {
    value: byValue,
    writable: false,
    enumerable: false,
    configurable: false,
  });
  if (!enumObj.getKey) {
    Object.defineProperty(enumObj, 'getKey', {
      value(value) { return this.__byValue[value]; },
      writable: false,
      enumerable: false,
      configurable: false,
    });
  }
  if (!enumObj.hasKey) {
    Object.defineProperty(enumObj, 'hasKey', {
      value(value) {
        return Object.prototype.hasOwnProperty.call(this, value) ||
               Object.prototype.hasOwnProperty.call(this.__byValue, value);
      },
      writable: false,
      enumerable: false,
      configurable: false,
    });
  }
  return enumObj;
}

/**
 * finalizeEnum(enumObj)
 * - Freezes the enum and its reverse map to make it immutable.
 * Returns the frozen enumObj.
 */
function finalizeEnum(enumObj) {
  if (enumObj && typeof enumObj === 'object' && enumObj.__byValue) {
    Object.freeze(enumObj.__byValue);
  }
  return Object.freeze(enumObj);
}

module.exports = {
  createEnum,
  addReverseLookup,
  finalizeEnum,
};

// Example usage:
// const { createEnum, addReverseLookup, finalizeEnum } = require('./util/Enums');
// const Status = finalizeEnum(addReverseLookup(createEnum({ OK: 200, NOT_FOUND: 404 })));
// Status.OK           // -> 200
// Status.getKey(200)  // -> 'OK'
// Status.hasKey(404)  // -> true
// ...existing code...