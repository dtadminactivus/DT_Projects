export default function Cors() {
  return async (ctx, next) => {
    ctx.vary('Origin');
    ctx.set('Access-Control-Allow-Origin', '*');
    ctx.set('Access-Control-Allow-Methods', ctx.get('Access-Control-Request-Method'));
    ctx.set('Access-Control-Allow-Headers', ctx.get('Access-Control-Request-Headers'));
    await next();
  };
}
