import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { seedHouseCategories } from "@/lib/family/seed";
import { cleanHouseName, makeHouseCode, normalizeCode } from "@/lib/family/names";

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/house")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { action?: string; houseName?: string; code?: string } = {};
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return reply(400, { message: "Thiếu thông tin nhóm." });
        }
        try {
          const sql = await getSql();
          if (body.action === "lookup") {
            const code = normalizeCode(body.code ?? "");
            if (!code) return reply(400, { message: "Mã nhóm gồm 4 đến 8 chữ hoặc số." });
            const rows = await sql<{ name: string; code: string }>`
              select name, code from houses where code = ${code}
            `;
            if (!rows[0]) return reply(404, { message: "Không có nhóm với mã này." });
            return reply(200, { code: rows[0].code, name: rows[0].name });
          }
          if (body.action === "create") {
            const houseName = cleanHouseName(body.houseName ?? "");
            if (!houseName) return reply(400, { message: "Tên nhóm từ 2 đến 40 ký tự." });
            let code = "";
            for (let attempt = 0; attempt < 6; attempt += 1) {
              const next = makeHouseCode();
              const clash = await sql<{ id: number | string }>`select id from houses where code = ${next}`;
              if (!clash[0]) {
                code = next;
                break;
              }
            }
            if (!code) return reply(500, { message: "Chưa tạo được mã nhóm. Thử lại." });
            const inserted = await sql<{ id: number | string }>`
              insert into houses (name, code) values (${houseName}, ${code}) returning id
            `;
            await seedHouseCategories(sql, Number(inserted[0]?.id));
            return reply(200, { code, name: houseName });
          }
          return reply(400, { message: "Không rõ yêu cầu." });
        } catch {
          return reply(500, { message: "Không mở được nhóm lúc này." });
        }
      },
    },
  },
});
