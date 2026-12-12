export const getDirtyValues = (dirtyFields, values) => {
  if (dirtyFields === true) {
    return values;
  }

  if (!dirtyFields || !values) {
    return {};
  }

  return Object.entries(dirtyFields).reduce((result, [key, dirty]) => {
    if (dirty === true) {
      result[key] = values[key];
    } else if (dirty && typeof dirty === "object") {
      const nestedValues = getDirtyValues(dirty, values[key]);

      if (Object.keys(nestedValues).length > 0) {
        result[key] = nestedValues;
      }
    }

    return result;
  }, {});
};
