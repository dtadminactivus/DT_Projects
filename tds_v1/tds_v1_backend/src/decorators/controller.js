import { HttpResponse } from 'libs/http';
import { safeJsonParse } from 'libs/encoding';
import HttpError from 'libs/errors';

export function ControllerMethod() {
  return target => {
    const original = target.descriptor.value;
    target.descriptor.value = async function (ctx, next, ...args) {
      const response = await original.apply(this, [ctx, ...args]);
      if (response instanceof HttpResponse) {
        ctx.body = { data: {}, message: response.message, status: 0 };
        ctx.status = response.status || 200;
        Object.entries(response.headers || {}).forEach(([key, value]) => {
          ctx.set(key, value);
        });
      }
      else {
        ctx.body = { data: response };
        ctx.body.message = 'Success';
        ctx.body.status = 1;
        ctx.status = 200;
      }
      return next();
    };
    return target;
  };
}

/**
 * @param schema
 */
export function ValidatePostRequest(schema) {
  return target => {
    const original = target.descriptor.value;
    target.descriptor.value = async function (ctx, ...args) {
      const { body } = ctx.request;
      try {
        await schema.validate(body);
        return original.apply(this, [ctx, ...args]);
      }
      catch (e) {
        if (e.name !== 'ValidationError') {
          throw e;
        }
        throw new HttpError(e.errors, 400);
      }
    };
    return target;
  };
}

/**
 * @param schema
 */
export function ListApiMethod({
  defaultSize = 10,
  defaultPage = 0,
  defaultFilters = undefined,
  defaultSorts = undefined,
} = {}) {
  return target => {
    const original = target.descriptor.value;
    target.descriptor.value = async function (ctx, ...args) {
      const {
        request: {
          query: {
            page = defaultPage, size = defaultSize, filters, sorts,
          },
        },
      } = ctx;
      const pageNumber = Number.isNaN(Number(page)) ? 0 : Number(page);
      const pageSize = Number.isNaN(Number(size)) ? 10 : Number(size);
      ctx.state = {
        ...ctx.state,
        offset  : pageNumber * pageSize,
        limit   : pageSize,
        filters : safeJsonParse(filters) ?? defaultFilters,
        sorts   : safeJsonParse(sorts, undefined) ?? defaultSorts,
      };
      return original.apply(this, [ctx, ...args]);
    };
    return target;
  };
}
