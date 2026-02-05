import _ from 'lodash';

/**
 * Applies the function on each value of object
 * @param {Object} obj Object
 * @param {Object} funcMap Map of keys and its functions
 * @return {Object}
 */
export function applyObjectHandlers(obj, funcMap) {
  return objectMap(obj, (val, key) => (funcMap[key] ? funcMap[key](val) : val));
}

/**
 * Performs map on all keys of object
 * @param {Object} obj
 * @param {Function} cb callback which accepts value, key, original object, changed object
 * @return {Object}
 */
export function objectMap(obj, cb) {
  return _.keys(obj)
    .reduce((acc, key) => {
      acc[key] = cb(obj[key], key, obj, acc);
      return acc;
    }, {});
}

/**
 * Function to change the keys of object using keymap
 * @param {Object} obj object
 * @param {Object} keyMap hash map of keys
 * @param {Boolean} retainNotFoundKeys
 *                  if true it will retail original key if it is not found in keymap
 *                  else it will omit that entry
 * @return {Object}
 */
export function mapToOtherKeys(obj, keyMap, retainNotFoundKeys = true) {
  return _.keys(obj)
    .reduce((acc, key) => {
      if (retainNotFoundKeys) {
        acc[keyMap[key] || key] = obj[key];
      }
      else {
        if (keyMap[key]) {
          acc[keyMap[key]] = obj[key];
        }
      }
      return acc;
    }, {});
}

/**
 * Filter the computed object with key array and returns only which has values
 * @param {Object} obj computed object
 * @param {Array} arr array of keys
 * @return {Object}
 */
export function filterObjectByArray(obj, arr) {
  const data = _.entries(obj)
    .map(([rowId, item]) => [rowId, _.pick(item, arr)])
    .filter(([_id, val]) => _.keys(val).length > 0);
  return _.fromPairs(data);
}

/**
 * Executes the list of steps with given data
 * @param {...Function} steps structure is cb1, cb2, cb3
 * @return {Function}
 * @example
 * ```
 *  const data = pipeline(
 *      partialRight((i,j,k) => i*j*k, 1, 2),
 *      (i) => i / 2,
 *  )(3)
 *   Output = ( 3 * 1 * 2 ) / 2
 * ```
 */
export const pipeline = (...steps) => data => steps.reduce((acc, cb) => cb(acc), data);

/**
 * @alias pipeline : same as pipeline but async in nature
 * @param {...Function} steps structure is cb1, cb2, cb3
 * @param {...[]} steps structure is cb1, cb2, cb3
 * @return {Function}
 */
export const asyncPipeline = (...steps) => data => steps.reduce(
  async (acc, cb) => cb(await acc),
  data,
);

/**
 * To convert an array of objects to hash of objects using key
 * @param {Array<Object>} array
 * @param {String} path
 * @return {Object}
 */
export const arrayToHash = (array, path) => array.reduce((acc, val) => {
  acc[_.get(val, path)] = val;
  return acc;
}, {});

/**
 * @param {Function} func
 * @param {*} thisArg
 * @param {...*} args
 * @return {Function}
 */
export function partialRight(func, thisArg, ...args) {
  return (...newArgs) => func.apply(thisArg, newArgs.concat(args));
}
