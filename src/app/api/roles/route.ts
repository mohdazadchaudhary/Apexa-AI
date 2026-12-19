import { config } from "@/lib/config";

export async function GET() {
  return Response.json(config.roles.map(({ id, title }) => ({ id, title })));
}
