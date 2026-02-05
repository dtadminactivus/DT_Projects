import { PROJECT_STATUS } from 'constants/project';
import { USERS } from 'constants/users';
import Project from 'mongoModels/projects';
import mongoose from 'mongoose';

const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const processFlowStatusSchema = new Schema({
  assignedBy: {
    type     : String,
    required : true,
    enum     : Object.values(USERS),
  },
  assignedTo: {
    type     : String,
    required : true,
    enum     : Object.values(USERS),
  },
  status: {
    type     : String,
    required : true,
    enum     : Object.values(PROJECT_STATUS),
  },
}, {
  timestamps : true,
  minimize   : true,
});

processFlowStatusSchema.plugin(mongooseDelete, { overrideMethods: true, deletedAt: true });

const processFlowLogSchema = new Schema({
  comment: {
    type    : String,
    default : '',
  },
  status: {
    type     : String,
    required : true,
    enum     : Object.values(PROJECT_STATUS).filter(status => status !== PROJECT_STATUS.pending),
  },
  loggedBy: {
    type     : String,
    required : true,
    enum     : Object.values(USERS),
  },
  loggedTo: {
    type     : String,
    required : true,
    enum     : Object.values(USERS),
  },
}, {
  timestamps : true,
  minimize   : true,
});

processFlowLogSchema.plugin(mongooseDelete, { overrideMethods: true, deletedAt: true });

const projectStatusSchema = new Schema({
  projectId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
    ref      : Project,
  },
  processFlowStatus: {
    type     : [processFlowStatusSchema],
    required : true,
  },
  processLogs: {
    type    : [processFlowLogSchema],
    default : [],
  },
}, {
  timestamps : true,
  minimize   : true,
});

projectStatusSchema.plugin(mongooseDelete, { overrideMethods: true, deletedAt: true });

export { projectStatusSchema, processFlowStatusSchema };
