/* eslint-disable no-useless-escape */
// eslint-disable-next-line security/detect-unsafe-regex
const emailRe = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[\d]{1,3}\.[\d]{1,3}\.[\d]{1,3}\.[\d]{1,3}\])|(([a-zA-Z\-\d]+\.)+[a-zA-Z]{2,}))$/;
// eslint-disable-next-line security/detect-unsafe-regex
const urlRe = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;

export function isEmail(email) {
  if (!email) return false;
  return emailRe.test(email.toLowerCase());
}

export function isUrl(url) {
  if (!url) return false;
  return urlRe.test(url);
}

export function isOnlyNumber(number) {
  return /^[0-9]+$/.test(number);
}

export function isAlphanumeric(data) {
  return /^[a-zA-Z0-9]*$/.test(data);
}

export function validateUserContent(content) {
  const validator = {
    hasError : false,
    message  : 'Success',
  };
  if (!content) {
    return validator;
  }
  if (typeof content !== 'string') {
    return validator;
  }
  if (content.includes('chat.whatsapp.com')) {
    validator.hasError = true;
    validator.message = 'Text Contains Forbidden Data. Remove Link From Text';
  }

  return validator;
}
