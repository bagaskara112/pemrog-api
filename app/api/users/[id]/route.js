// export async function GET(request, {params}) {

//     const {id} = await params;
//     return Response.json({
//         info: `Anda Mengakses ID: ${id}`
//     });
// }

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

// Schema Zod untuk validasi body (PUT)
const userSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    email: z.string().email("Format email tidak valid"),
    password: z.string().min(1, "Password wajib diisi")
});

// //GET
// export async function GET(request, { params }) {
//     const resolvedParams = await params;
//     const id = parseInt(resolvedParams.id);

//     const user = await prisma.user.findUnique({
//         where: {
//             id: id
//         }
//     });
//     return NextResponse.json(user, { status: 200 });
// }

////PUT
// export async function PUT(request, { params }) {
//     const resolvedParams = await params;
//     const id = parseInt(resolvedParams.id);
//     const data = await request.json();
//     const updateUser = await prisma.user.update({
//         where: {
//             id: id
//         },
//         data: {
//             name: data.name,
//             email: data.email,
//             password: data.password
//         }
//     });
//     return NextResponse.json({
//         Message: "User Berhasil Diubah",
//         Data: updateUser
//     }, {
//         status: 200
//     });
// }

//DELETE
// export async function DELETE(request, { params }) {
//     const resolvedParams = await params;
//     const id = parseInt(resolvedParams.id);
//     const deleteUser = await prisma.user.delete({
//         where: {
//             id: id
//         }
//     });
//     return NextResponse.json({
//         Message: "User Berhasil Dihapus",
//         Data: deleteUser
//     }, {
//         status: 200
//     });
// }


//?================= dg try catch & zod =============

//GET
export async function GET(request, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id);

        if (isNaN(id)) {
            return NextResponse.json({ message: "ID harus berupa angka" }, { status: 400 });
        }
        const user = await prisma.user.findUnique({
            where: { id: id }
        });
        if (!user) {
            return NextResponse.json(
                { message: "User tidak ditemukan" },
                { status: 404 }
            );
        }
        return NextResponse.json(user, { status: 200 });
    } catch (error) {
        console.error("Error:", error);
        return NextResponse.json(
            { message: "Terjadi kesalahan" },
            { status: 500 });
    }
}


// PUT
export async function PUT(request, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id);
        if (isNaN(id)) {
            return NextResponse.json({ message: "ID harus berupa angka" }, { status: 400 });
        }
        // parse body (bisa melempar SyntaxError kalau bukan JSON)
        const data = await request.json();
        // validasi Zod
        const parsed = userSchema.safeParse(data);
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
        }
        const validData = parsed.data;
        // optional: cek apakah user ada dulu (agar update tidak fail)
        const exists = await prisma.user.findUnique({ where: { id: id } });
        if (!exists) {
            return NextResponse.json({ message: "User tidak ditemukan" }, { status: 404 });
        }
        const updateUser = await prisma.user.update({
            where: { id: id },
            data: {
                name: validData.name,
                email: validData.email,
                password: validData.password
            }
        });
        return NextResponse.json({
            Message: "User Berhasil Diubah",
            Data: updateUser
        }, { status: 200 });
    } catch (err) {
        console.error("PUT Error:", err);
        if (err instanceof SyntaxError) {
            return NextResponse.json({ error: "Invalid JSON pada body request" }, { status: 400 });
        }
        return NextResponse.json({ message: "Terjadi kesalahan saat mengubah user" }, { status: 500 });
    }
}

// DELETE
export async function DELETE(request, { params }) {
    try {
        const resolvedParams = await params;
        const id = parseInt(resolvedParams.id);
        if (isNaN(id)) {
            return NextResponse.json({ message: "ID harus berupa angka" }, { status: 400 });
        }
        // cek dulu apakah user ada
        const exists = await prisma.user.findUnique({ where: { id: id } });
        if (!exists) {
            return NextResponse.json({ message: "User tidak ditemukan" }, { status: 404 });
        }
        const deleteUser = await prisma.user.delete({
            where: { id: id }
        });
        return NextResponse.json({
            Message: "User Berhasil Dihapus",
            Data: deleteUser
        }, { status: 200 });
    } catch (error) {
        console.error("DELETE Error:", error);
        return NextResponse.json({ message: "Terjadi kesalahan saat menghapus user" }, { status: 500 });
    }
}