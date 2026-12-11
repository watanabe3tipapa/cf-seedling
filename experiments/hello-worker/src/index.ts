interface Env {
  WORLD: string;
}

export default {
  fetch(_request: Request, env: Env): Response {
    return new Response(`Hello ${env.WORLD}!`);
  },
} satisfies ExportedHandler<Env>;
