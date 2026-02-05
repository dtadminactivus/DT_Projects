export default function Validate(schema) {
  return async (ctx, next) => {
    try {
      await schema.validate({
        body   : ctx.request.body,
        query  : ctx.request.query,
        params : ctx.request.params ?? ctx.params,
      }, {
        abortEarly: false,
      });
      return next();
    }
    catch (err) {
      ctx.status = 400;
      ctx.body = { type: err.name, message: err.errors?.[0] ?? err.message, status: 0 };
    }
  };
}

