import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const userSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    email: z.string().email("Format email tidak valid"),
    password: z.string().min(1, "Password wajib diisi")
});

// GET /api/users
export async function GET() {
    try {
        const users = await prisma.user.findMany();
        return NextResponse.json(users);
    } catch (err) {
        console.error("GET Error:", err);
        return NextResponse.json(
            { error: "Gagal mengambil data users" },
            { status: 500 }
        );
    }
}

// POST /api/users
export async function POST(request) {
    try {
        // parsing body — bisa melempar jika body bukan JSON
        const data = await request.json();

        // Validasi Zod
        const parsed = userSchema.safeParse(data);
        if (!parsed.success) {
            // gunakan format() agar struktur error jelas dan selalu muncul
            return NextResponse.json(
                { error: parsed.error.format() },
                { status: 400 }
            );
        }

        const validData = parsed.data;

        // optional: cek apakah email sudah ada (prevent duplicate)
        // const exists = await prisma.user.findUnique({ where: { email: validData.email } });
        // if (exists) return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });

        const userBaru = await prisma.user.create({
            data: {
                name: validData.name,
                email: validData.email,
                password: validData.password
            }
        });

        return NextResponse.json(userBaru, { status: 201 });
    } catch (err) {
        console.error("POST Error:", err);

        // jika error berasal dari JSON parsing, tangani khusus
        if (err instanceof SyntaxError) {
            return NextResponse.json(
                { error: "Invalid JSON pada body request" },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: "Terjadi error saat menambah user" },
            { status: 500 }
        );
    }
}
