import bcrypt from 'bcrypt';
import { SALTS } from 'constants/shared';

export async function generateHasedPassword(password) {
  const hasedPassword = await bcrypt.hash(password, SALTS);
  return hasedPassword;
}

export async function validatePassword(password, hasedPassword) {
  const result = await bcrypt.compare(password, hasedPassword);
  return result;
}
