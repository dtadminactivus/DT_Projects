import {  userSchema } from './schemas';

const { model } = require('libs/mongo');

const User = model('users', userSchema);

export default User;
