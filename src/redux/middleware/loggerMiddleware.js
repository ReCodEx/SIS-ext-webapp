const middleware = (noDOM, verbose, fullException) => store => next => action => {
  /* eslint no-console: ["error", { allow: ["log", "error", "debug"] }] */
  const actionType = action.type;
  const logger = noDOM ? console.log : console.debug; // older nodejs do not have console.debug()
  if (verbose) {
    logger('Starting ' + actionType);
    logger(action);
  } else if (noDOM) {
    logger(actionType);
  }

  try {
    const res = next(action);

    if (verbose) {
      logger('State After Action ' + actionType);
      logger(store.getState().groups);
      logger('--------------------');
    }

    return res;
  } catch (e) {
    console.log('Exception thrown when processing action ' + actionType);
    if (fullException) console.error(e);
    throw e;
  }
};

export default middleware;
