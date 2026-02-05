/* eslint-disable security/detect-unsafe-regex */
/* eslint-disable no-useless-escape */
// eslint-disable-next-line security/detect-unsafe-regex
export const EMAIL_REGEX = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
export const URL_REGEX = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
export const IMAGE_REGEX = /\.(jpg|jpeg|png)$/i;
export const ISNUMBER_REGEX = /^[\d]+$/;
export const CHECK_TIME_REGEX = /^[0-9][0-9]:[0-5][0-9]:[0-5][0-9]$/i;
export const GST_NO_REGEX = /^([0][1-9]|[1-2][0-9]|[3][0-7])([a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}[1-9a-zA-Z]{1}[zZ]{1}[0-9a-zA-Z]{1})+$/;
export const LAND_LINE_REGEX = /[0-9]\d{2,4}-\d{6,8}$/;
export const LATITUDE_REGEX = /-?([0-9]|[1-8][0-9])(\.\d{1,6})?|90(\.0{1,6})?/;
export const LONGITUDE_REGEX = /-?((0|[1-9][0-9]?|1[0-7][0-9])(\.\d{1,6})?|180(\.0{1,6})?)/;
export const IFSC_CODE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PAN_CARD_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const PASS_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#$@!%&*?])[A-Za-z\d#$@!%&*?]{12,30}$/;
export const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const PRICE_REGEX = /^\d+(\.\d{1,2})?$/;
export const CONTACT_NUMBER_REGEX = /^[6-9]\d{9}$/;
