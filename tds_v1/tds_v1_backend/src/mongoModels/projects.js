import {  projectSchema } from './schemas';

const { model } = require('libs/mongo');

const Project = model('projects', projectSchema);

export default Project;
