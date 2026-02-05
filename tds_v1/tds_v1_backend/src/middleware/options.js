/* eslint-disable indent */
export default function Options() {
    return async (ctx, next) => {
        if (ctx.request.method === 'OPTIONS') {
            ctx.status = 200;
            ctx.body = 'ok';
            return;
        }
        await next();
    };
}
